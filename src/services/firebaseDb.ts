import {
  doc,
  getDoc,
  setDoc,
  collection,
  getDocs,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
  Timestamp,
  writeBatch,
  disableNetwork,
  enableNetwork,
  DocumentSnapshot
} from 'firebase/firestore';
import { firestore, auth } from '../lib/firebase';
import {
  Machine,
  ScheduleItem,
  PMPlan,
  RepairLog,
  ImprovementProject,
  SetupLog,
  SparePart,
  StockTransaction,
  TechnicianLeave,
  CD5Project,
  SystemSettings,
  Employee,
  UserAccount,
  WorkRequest,
  WorkOrder
} from '../types';
import { KnowledgeItem } from '../types/knowledge';
import { LevelingFootItem } from '../types/levelingFoot';
import { IAssureItem } from '../types/iAssure';

export interface AppDatabaseState {
  machines: Machine[];
  technicians: string[];
  employees: Employee[];
  users?: UserAccount[];
  pmPlans: PMPlan[];
  schedules: ScheduleItem[];
  repairs: RepairLog[];
  improvements: ImprovementProject[];
  setupLogs: SetupLog[];
  leaves: TechnicianLeave[];
  spareParts: SparePart[];
  stockTransactions?: StockTransaction[];
  cd5Projects: CD5Project[];
  workRequests?: WorkRequest[];
  workOrders?: WorkOrder[];
  knowledgeItems?: KnowledgeItem[];
  levelingFootItems?: LevelingFootItem[];
  iAssureItems?: IAssureItem[];
  settings: SystemSettings;
}

export type FirebaseSyncStatus = 'connected' | 'syncing' | 'offline' | 'error' | 'quota-exceeded';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid,
      email: auth?.currentUser?.email,
      emailVerified: auth?.currentUser?.emailVerified,
      isAnonymous: auth?.currentUser?.isAnonymous,
      tenantId: auth?.currentUser?.tenantId,
      providerInfo: auth?.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Meta document to track live mutations across instances
const META_SYNC_DOC = 'meta/sync';

// Unique client/tab identifier to prevent self-triggered sync loops
export const CLIENT_ID = 'client_' + Math.random().toString(36).substring(2, 9) + '_' + Date.now();

export const FIREBASE_CONSOLE_QUOTA_URL =
  "https://console.firebase.google.com/project/bold-watch-k98sv/firestore/databases/ai-studio-pmtpmplant2-5b0cd9a2-449e-4575-92a6-f4dd212d5492/data?openUpgradeDialog=true";

export const FIREBASE_PRICING_URL =
  "https://firebase.google.com/pricing#cloud-firestore";

export function isQuotaExceededError(error: unknown): boolean {
  if (!error) return false;
  const msg = (error instanceof Error ? error.message : String(error)).toLowerCase();
  const code = (error as any)?.code;
  return (
    code === 'resource-exhausted' ||
    code === 8 ||
    msg.includes('resource-exhausted') ||
    msg.includes('resource_exhausted') ||
    msg.includes('quota limit exceeded') ||
    msg.includes('quota metric') ||
    msg.includes('free daily write units') ||
    msg.includes('free daily read units') ||
    msg.includes('quota exceeded') ||
    msg.includes('maximum backoff delay') ||
    msg.includes('exceeded your current quota') ||
    msg.includes('rate-limit')
  );
}

const LEGACY_QUOTA_STORAGE_KEY = 'firestore_quota_exceeded_date';
const QUOTA_STORAGE_KEY = 'firestore_write_quota_exceeded_v2';
const HASHES_STORAGE_KEY = 'maint_firestore_hashes_v2';

// Memory and persistent state for real Firestore quota limits
// Note: Read quota (50k units/day) and Write quota (40k units/day) are independent.
// Never disable Firestore network on write quota so reads still recover all Cloud data!
let _isWriteQuotaExceeded = false;
let _isReadQuotaExceeded = false;

// Clear legacy false-positive quota key (which previously locked out Cloud on 10s timeouts)
try {
  localStorage.removeItem(LEGACY_QUOTA_STORAGE_KEY);
  sessionStorage.removeItem(LEGACY_QUOTA_STORAGE_KEY);
} catch {
  // Ignore storage errors
}

// Check if real write quota was previously exceeded today
try {
  const today = new Date().toISOString().slice(0, 10);
  const savedQuotaDate =
    localStorage.getItem(QUOTA_STORAGE_KEY) ||
    sessionStorage.getItem(QUOTA_STORAGE_KEY);

  if (savedQuotaDate) {
    if (savedQuotaDate === today) {
      _isWriteQuotaExceeded = true;
      console.info('Cloud Firestore writes paused due to daily free write quota limit (reads remain enabled).');
    } else {
      localStorage.removeItem(QUOTA_STORAGE_KEY);
      sessionStorage.removeItem(QUOTA_STORAGE_KEY);
      _isWriteQuotaExceeded = false;
    }
  }
} catch {
  // Ignore storage errors
}

export function isCloudQuotaExceeded(): boolean {
  return _isWriteQuotaExceeded;
}

export function isCloudReadQuotaExceeded(): boolean {
  return _isReadQuotaExceeded;
}

export async function markCloudQuotaExceeded(scope: 'write' | 'read' | 'both' = 'write'): Promise<void> {
  if (scope === 'write' || scope === 'both') {
    _isWriteQuotaExceeded = true;
    const today = new Date().toISOString().slice(0, 10);
    try {
      localStorage.setItem(QUOTA_STORAGE_KEY, today);
      sessionStorage.setItem(QUOTA_STORAGE_KEY, today);
    } catch {}
  }
  if (scope === 'read' || scope === 'both') {
    _isReadQuotaExceeded = true;
  }
  console.info(`Cloud Firestore ${scope} quota limit reached. Local Server mirror remains active.`);
}

if (typeof window !== 'undefined') {
  window.addEventListener('firestore-quota-exceeded', () => {
    markCloudQuotaExceeded('write').catch(() => {});
  });
}

export async function resetCloudQuotaStatus(): Promise<boolean> {
  try {
    localStorage.removeItem(LEGACY_QUOTA_STORAGE_KEY);
    sessionStorage.removeItem(LEGACY_QUOTA_STORAGE_KEY);
    localStorage.removeItem(QUOTA_STORAGE_KEY);
    sessionStorage.removeItem(QUOTA_STORAGE_KEY);
    try {
      await enableNetwork(firestore);
    } catch {
      // Already enabled
    }
    // Ping to verify Cloud Firestore is reachable
    await getDoc(doc(firestore, 'meta', 'sync'));
    _isWriteQuotaExceeded = false;
    _isReadQuotaExceeded = false;
    return true;
  } catch (err) {
    if (isQuotaExceededError(err)) {
      await markCloudQuotaExceeded('both');
      return false;
    }
    _isWriteQuotaExceeded = false;
    _isReadQuotaExceeded = false;
    return true;
  }
}

// Entity-level diff cache to avoid uploading unchanged collections (saves ~99% of write units)
let lastSavedEntityHashes: Record<string, string> = {};
try {
  const stored = localStorage.getItem(HASHES_STORAGE_KEY);
  if (stored) {
    lastSavedEntityHashes = JSON.parse(stored);
  }
} catch {
  lastSavedEntityHashes = {};
}

// Firestore hard document size limit is 1,048,576 bytes (1 MiB) including protobuf/field overhead.
// Thai characters are 3 bytes in UTF-8, so we measure true UTF-8 bytes and chunk safely at 350 KB.
const MAX_DOC_BYTES = 350 * 1024;
const utf8Encoder = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;
const getUtf8Bytes = (str: string): number =>
  utf8Encoder ? utf8Encoder.encode(str).length : str.length * 3;

function buildEntityMap(cleanData: AppDatabaseState): Record<string, any> {
  return {
    machines: { list: cleanData.machines || [] },
    technicians: { list: cleanData.technicians || [] },
    employees: { list: cleanData.employees || [] },
    pmPlans: { list: cleanData.pmPlans || [] },
    schedules: { list: cleanData.schedules || [] },
    improvements: { list: cleanData.improvements || [] },
    setupLogs: { list: cleanData.setupLogs || [] },
    leaves: { list: cleanData.leaves || [] },
    spareParts: { list: cleanData.spareParts || [] },
    stockTransactions: { list: cleanData.stockTransactions || [] },
    cd5Projects: { list: cleanData.cd5Projects || [] },
    users: { list: cleanData.users || [] },
    workRequests: { list: cleanData.workRequests || [] },
    workOrders: { list: cleanData.workOrders || [] },
    repairs: { list: cleanData.repairs || [] },
    levelingFootItems: { list: cleanData.levelingFootItems || [] },
    iAssureItems: { list: cleanData.iAssureItems || [] },
    knowledgeItems: { list: cleanData.knowledgeItems || [] },
    settings: { data: cleanData.settings || {} }
  };
}

function splitIntoChunks(list: any[]): any[][] {
  const chunks: any[][] = [];
  let curChunk: any[] = [];
  let curBytes = 0;

  for (const item of list) {
    const itemBytes = getUtf8Bytes(JSON.stringify(item));
    if (curChunk.length > 0 && curBytes + itemBytes > MAX_DOC_BYTES) {
      chunks.push(curChunk);
      curChunk = [item];
      curBytes = itemBytes;
    } else {
      curChunk.push(item);
      curBytes += itemBytes;
    }
  }
  if (curChunk.length > 0) {
    chunks.push(curChunk);
  }
  return chunks;
}

/**
 * Seeds lastSavedEntityHashes from data freshly loaded from Cloud Firestore so
 * subsequent single-item edits only upload the 1 changed catalog doc (saving ~99% write quota).
 */
function seedEntityHashesFromCloud(data: AppDatabaseState): void {
  const cleanData = sanitizeForFirestore(data);
  const entityMap = buildEntityMap(cleanData);
  const nextHashes: Record<string, string> = {};

  for (const [entityName, entityDoc] of Object.entries(entityMap)) {
    const rawJson = JSON.stringify(entityDoc);
    if (Array.isArray(entityDoc.list) && getUtf8Bytes(rawJson) > MAX_DOC_BYTES) {
      const chunks = splitIntoChunks(entityDoc.list);
      nextHashes[entityName] = JSON.stringify({
        isChunked: true,
        chunkCount: chunks.length,
        totalItems: entityDoc.list.length
      });
      for (let i = 0; i < chunks.length; i++) {
        nextHashes[`${entityName}_chunk_${i}`] = JSON.stringify({ list: chunks[i] });
      }
    } else {
      nextHashes[entityName] = rawJson;
    }
  }

  lastSavedEntityHashes = nextHashes;
  try {
    localStorage.setItem(HASHES_STORAGE_KEY, JSON.stringify(lastSavedEntityHashes));
  } catch {
    // Ignore localStorage quota errors
  }
}

/**
 * Loads an entity from Firestore catalog, supporting chunked documents if data exceeds 1 MiB limit.
 */
async function loadCatalogList<T>(snap: DocumentSnapshot, entityName: string): Promise<T[]> {
  if (!snap.exists()) return [];
  const data = snap.data();
  if (!data) return [];

  if (data.isChunked && typeof data.chunkCount === 'number') {
    const chunkPromises = [];
    for (let i = 0; i < data.chunkCount; i++) {
      chunkPromises.push(getDoc(doc(firestore, 'catalog', `${entityName}_chunk_${i}`)));
    }
    const chunkSnaps = await Promise.all(chunkPromises);
    const combined: T[] = [];
    for (const cSnap of chunkSnaps) {
      if (cSnap.exists() && Array.isArray(cSnap.data()?.list)) {
        combined.push(...cSnap.data()!.list);
      }
    }
    return combined;
  }

  return Array.isArray(data.list) ? (data.list as T[]) : [];
}

/**
 * Loads the complete database from Firebase Cloud Firestore.
 * Returns null if the database has not yet been initialized in Firebase or read quota is exceeded.
 */
export async function loadDatabaseFromFirebase(): Promise<AppDatabaseState | null> {
  if (_isReadQuotaExceeded) {
    return null;
  }

  try {
    // 1. Check if catalog exists or meta sync exists
    const [machSnap, metaSnap] = await Promise.all([
      getDoc(doc(firestore, 'catalog', 'machines')),
      getDoc(doc(firestore, 'meta', 'sync'))
    ]);

    if (machSnap.exists()) {
      // Load individual catalog documents in parallel
      const [
        techSnap,
        empSnap,
        plansSnap,
        schedSnap,
        impSnap,
        setSnap,
        leaveSnap,
        partsSnap,
        cd5Snap,
        settingSnap,
        usersSnap,
        workRequestsSnap,
        workOrdersSnap,
        repairsCatalogSnap,
        levelingFootSnap,
        stockTxSnap,
        iAssureSnap,
        knowledgeSnap
      ] = await Promise.all([
        getDoc(doc(firestore, 'catalog', 'technicians')),
        getDoc(doc(firestore, 'catalog', 'employees')),
        getDoc(doc(firestore, 'catalog', 'pmPlans')),
        getDoc(doc(firestore, 'catalog', 'schedules')),
        getDoc(doc(firestore, 'catalog', 'improvements')),
        getDoc(doc(firestore, 'catalog', 'setupLogs')),
        getDoc(doc(firestore, 'catalog', 'leaves')),
        getDoc(doc(firestore, 'catalog', 'spareParts')),
        getDoc(doc(firestore, 'catalog', 'cd5Projects')),
        getDoc(doc(firestore, 'catalog', 'settings')),
        getDoc(doc(firestore, 'catalog', 'users')),
        getDoc(doc(firestore, 'catalog', 'workRequests')),
        getDoc(doc(firestore, 'catalog', 'workOrders')),
        getDoc(doc(firestore, 'catalog', 'repairs')),
        getDoc(doc(firestore, 'catalog', 'levelingFootItems')),
        getDoc(doc(firestore, 'catalog', 'stockTransactions')),
        getDoc(doc(firestore, 'catalog', 'iAssureItems')),
        getDoc(doc(firestore, 'catalog', 'knowledgeItems'))
      ]);

      let repairs: RepairLog[] = await loadCatalogList<RepairLog>(repairsCatalogSnap, 'repairs');
      if (repairs.length === 0 && !repairsCatalogSnap.exists()) {
        // Fallback to legacy repairs collection if catalog document is not yet initialized
        try {
          const repairsCollectionSnap = await getDocs(collection(firestore, 'repairs'));
          repairsCollectionSnap.forEach((docSnap) => {
            repairs.push(docSnap.data() as RepairLog);
          });
        } catch {
          // Ignore if empty
        }
      }

      const loadedState: AppDatabaseState = {
        machines: await loadCatalogList<Machine>(machSnap, 'machines'),
        technicians: await loadCatalogList<string>(techSnap, 'technicians'),
        employees: await loadCatalogList<Employee>(empSnap, 'employees'),
        pmPlans: await loadCatalogList<PMPlan>(plansSnap, 'pmPlans'),
        schedules: await loadCatalogList<ScheduleItem>(schedSnap, 'schedules'),
        repairs,
        improvements: await loadCatalogList<ImprovementProject>(impSnap, 'improvements'),
        setupLogs: await loadCatalogList<SetupLog>(setSnap, 'setupLogs'),
        leaves: await loadCatalogList<TechnicianLeave>(leaveSnap, 'leaves'),
        spareParts: await loadCatalogList<SparePart>(partsSnap, 'spareParts'),
        stockTransactions: stockTxSnap.exists() ? await loadCatalogList<StockTransaction>(stockTxSnap, 'stockTransactions') : [],
        cd5Projects: await loadCatalogList<CD5Project>(cd5Snap, 'cd5Projects'),
        users: await loadCatalogList<UserAccount>(usersSnap, 'users'),
        workRequests: await loadCatalogList<WorkRequest>(workRequestsSnap, 'workRequests'),
        workOrders: await loadCatalogList<WorkOrder>(workOrdersSnap, 'workOrders'),
        levelingFootItems: levelingFootSnap.exists() ? await loadCatalogList<LevelingFootItem>(levelingFootSnap, 'levelingFootItems') : undefined,
        iAssureItems: iAssureSnap.exists() ? await loadCatalogList<IAssureItem>(iAssureSnap, 'iAssureItems') : undefined,
        knowledgeItems: knowledgeSnap.exists() ? await loadCatalogList<KnowledgeItem>(knowledgeSnap, 'knowledgeItems') : undefined,
        settings: settingSnap.exists() ? (settingSnap.data().data || {}) : {} as SystemSettings,
      };

      // Seed diff hashes immediately so we never re-upload unchanged collections!
      seedEntityHashesFromCloud(loadedState);
      return loadedState;
    }

    // 2. Legacy fallback for single doc if it was small and exists
    const factorySnap = await getDoc(doc(firestore, 'factory', 'main'));
    if (factorySnap.exists()) {
      const data = factorySnap.data() as AppDatabaseState;
      if (data && data.machines && data.machines.length > 0) {
        const legacyState: AppDatabaseState = {
          machines: data.machines || [],
          technicians: data.technicians || [],
          employees: data.employees || [],
          pmPlans: data.pmPlans || [],
          schedules: data.schedules || [],
          repairs: data.repairs || [],
          improvements: data.improvements || [],
          setupLogs: data.setupLogs || [],
          leaves: data.leaves || [],
          spareParts: data.spareParts || [],
          cd5Projects: data.cd5Projects || [],
          users: data.users || [],
          settings: data.settings || {} as SystemSettings,
        };
        seedEntityHashesFromCloud(legacyState);
        return legacyState;
      }
    }

    if (!metaSnap.exists()) {
      return null;
    }

    return null;
  } catch (error) {
    if (isQuotaExceededError(error)) {
      console.warn('Cloud Firestore read quota reached during load. Falling back to local mirror.');
      await markCloudQuotaExceeded('read');
      return null;
    }
    console.error('Error loading data from Cloud Firestore:', error);
    throw error;
  }
}

/**
 * Recursively cleans any object or array so that no field has `undefined` as a value.
 * Firestore strictly rejects documents containing `undefined` values.
 */
export function sanitizeForFirestore<T>(data: T): T {
  if (data === undefined) {
    return null as unknown as T;
  }
  if (data === null || typeof data !== 'object') {
    return data;
  }
  if (Array.isArray(data)) {
    return data
      .filter(item => item !== undefined)
      .map(item => sanitizeForFirestore(item)) as unknown as T;
  }
  const result: Record<string, any> = {};
  for (const [key, value] of Object.entries(data as Record<string, any>)) {
    if (value !== undefined) {
      result[key] = sanitizeForFirestore(value);
    }
  }
  return result as unknown as T;
}

/**
 * Saves datasets to Cloud Firestore partitioned by entity catalog using differential writes.
 * Only entities that actually changed are written, committed in small size-capped batches
 * so large datasets never time out or waste Firestore write units.
 */
export async function saveDatabaseToFirebase(data: AppDatabaseState): Promise<void> {
  if (_isWriteQuotaExceeded) {
    return;
  }

  try {
    // Sanitize all datasets to remove any undefined fields before writing to Firestore
    const cleanData = sanitizeForFirestore(data);
    const entityMap = buildEntityMap(cleanData);

    type PendingOp =
      | { kind: 'set'; key: string; docPayload: any; hash: string; bytes: number }
      | { kind: 'delete'; key: string; bytes: number };

    const pendingOps: PendingOp[] = [];

    for (const [entityName, entityDoc] of Object.entries(entityMap)) {
      const rawJson = JSON.stringify(entityDoc);
      const rawBytes = getUtf8Bytes(rawJson);

      if (Array.isArray(entityDoc.list) && rawBytes > MAX_DOC_BYTES) {
        const chunks = splitIntoChunks(entityDoc.list);

        // Deterministic master index hash (no timestamp!) so unchanged chunked lists never rewrite
        const masterSignature = {
          isChunked: true,
          chunkCount: chunks.length,
          totalItems: entityDoc.list.length
        };
        const masterHash = JSON.stringify(masterSignature);
        if (lastSavedEntityHashes[entityName] !== masterHash) {
          pendingOps.push({
            kind: 'set',
            key: entityName,
            docPayload: { ...masterSignature, updatedAt: new Date().toISOString() },
            hash: masterHash,
            bytes: getUtf8Bytes(masterHash)
          });
        }

        for (let i = 0; i < chunks.length; i++) {
          const chunkKey = `${entityName}_chunk_${i}`;
          const chunkDoc = { list: chunks[i] };
          const chunkHash = JSON.stringify(chunkDoc);
          if (lastSavedEntityHashes[chunkKey] !== chunkHash) {
            pendingOps.push({
              kind: 'set',
              key: chunkKey,
              docPayload: chunkDoc,
              hash: chunkHash,
              bytes: getUtf8Bytes(chunkHash)
            });
          }
        }

        // Clean up any surplus old chunks if chunk count decreased
        let surplusIdx = chunks.length;
        while (lastSavedEntityHashes[`${entityName}_chunk_${surplusIdx}`] !== undefined) {
          pendingOps.push({
            kind: 'delete',
            key: `${entityName}_chunk_${surplusIdx}`,
            bytes: 128
          });
          surplusIdx++;
        }
      } else {
        if (lastSavedEntityHashes[entityName] !== rawJson) {
          pendingOps.push({
            kind: 'set',
            key: entityName,
            docPayload: entityDoc,
            hash: rawJson,
            bytes: rawBytes
          });
        }

        // Clean up any surplus old chunks if entity was previously chunked
        let surplusIdx = 0;
        while (lastSavedEntityHashes[`${entityName}_chunk_${surplusIdx}`] !== undefined) {
          pendingOps.push({
            kind: 'delete',
            key: `${entityName}_chunk_${surplusIdx}`,
            bytes: 128
          });
          surplusIdx++;
        }
      }
    }

    if (pendingOps.length === 0) {
      return;
    }

    // Group pending operations into small batches (max ~380 KB per commit) to prevent timeouts
    const MAX_BATCH_BYTES = 380 * 1024;
    const opBatches: PendingOp[][] = [];
    let currentBatch: PendingOp[] = [];
    let currentBatchBytes = 0;

    for (const op of pendingOps) {
      if (currentBatch.length > 0 && currentBatchBytes + op.bytes > MAX_BATCH_BYTES) {
        opBatches.push(currentBatch);
        currentBatch = [op];
        currentBatchBytes = op.bytes;
      } else {
        currentBatch.push(op);
        currentBatchBytes += op.bytes;
      }
    }
    if (currentBatch.length > 0) {
      opBatches.push(currentBatch);
    }

    for (let bIdx = 0; bIdx < opBatches.length; bIdx++) {
      const ops = opBatches[bIdx];
      const batch = writeBatch(firestore);
      for (const op of ops) {
        const ref = doc(firestore, 'catalog', op.key);
        if (op.kind === 'set') {
          batch.set(ref, op.docPayload);
        } else {
          batch.delete(ref);
        }
      }

      // Update meta/sync on the final batch so other tabs reload once all chunks are committed
      if (bIdx === opBatches.length - 1) {
        batch.set(doc(firestore, 'meta', 'sync'), {
          lastUpdated: serverTimestamp(),
          isoUpdated: new Date().toISOString(),
          updatedBy: CLIENT_ID,
          version: 3
        });
      }

      await Promise.race([
        batch.commit(),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Cloud Firestore commit timed out')), 30000)
        )
      ]);

      // Record committed hashes immediately after each successful batch
      for (const op of ops) {
        if (op.kind === 'set') {
          lastSavedEntityHashes[op.key] = op.hash;
        } else {
          delete lastSavedEntityHashes[op.key];
        }
      }
      try {
        localStorage.setItem(HASHES_STORAGE_KEY, JSON.stringify(lastSavedEntityHashes));
      } catch {
        // Ignore localStorage quota errors
      }
    }
  } catch (error) {
    if (isQuotaExceededError(error)) {
      console.warn('Cloud Firestore write quota reached. Pausing cloud writes while keeping reads & local mirror active.');
      await markCloudQuotaExceeded('write');
      return;
    }
    // Do NOT mark quota exceeded on transient timeouts or offline errors!
    console.warn('Cloud Firestore save warning (will retry on next edit/sync):', error);
    throw error;
  }
}

/**
 * Saves or updates a single repair log directly to Firestore
 */
export async function saveSingleRepairToFirebase(repair: RepairLog): Promise<void> {
  if (_isWriteQuotaExceeded) {
    return;
  }
  try {
    const cleanRepair = sanitizeForFirestore(repair);
    await setDoc(doc(firestore, 'repairs', cleanRepair.id), cleanRepair, { merge: true });
    await setDoc(doc(firestore, 'meta', 'sync'), {
      lastUpdated: serverTimestamp(),
      isoUpdated: new Date().toISOString(),
      updatedEntity: 'repairs'
    }, { merge: true });
  } catch (error) {
    if (isQuotaExceededError(error)) {
      await markCloudQuotaExceeded('write');
      return;
    }
    console.error('Error saving single repair to Firestore:', error);
    throw error;
  }
}

/**
 * Deletes a single repair log from Firestore
 */
export async function deleteSingleRepairFromFirebase(repairId: string): Promise<void> {
  if (_isWriteQuotaExceeded) {
    return;
  }
  try {
    await deleteDoc(doc(firestore, 'repairs', repairId));
    await setDoc(doc(firestore, 'meta', 'sync'), {
      lastUpdated: serverTimestamp(),
      isoUpdated: new Date().toISOString(),
      deletedEntity: 'repairs',
      deletedId: repairId
    }, { merge: true });
  } catch (error) {
    if (isQuotaExceededError(error)) {
      await markCloudQuotaExceeded('write');
      return;
    }
    console.error('Error deleting repair from Firestore:', error);
    throw error;
  }
}

/**
 * Real-time listener: Subscribes to live database updates made by other clients
 */
export function subscribeToFirebaseSync(
  onRemoteUpdate: () => void
): () => void {
  if (_isReadQuotaExceeded) {
    return () => {};
  }

  let isFirst = true;
  let debounceTimer: ReturnType<typeof setTimeout> | null = null;

  try {
    return onSnapshot(doc(firestore, 'meta', 'sync'), (snapshot) => {
      if (isFirst) {
        isFirst = false;
        return;
      }
      if (!snapshot.exists()) return;

      const data = snapshot.data();
      // Ignore events generated by THIS client/tab to eliminate self-triggering feedback loops
      if (data?.updatedBy === CLIENT_ID) {
        return;
      }

      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        onRemoteUpdate();
      }, 600);
    }, (err) => {
      if (isQuotaExceededError(err)) {
        console.warn('Firebase sync listener paused due to quota limit.');
        markCloudQuotaExceeded('read');
      } else {
        console.warn('Firebase sync listener warning:', err);
      }
    });
  } catch (err) {
    if (isQuotaExceededError(err)) {
      markCloudQuotaExceeded('read');
    }
    return () => {};
  }
}
