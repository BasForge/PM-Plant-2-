import { Machine, PMPlan, PMScheduleItem, PMStep } from '../types';
import { CPRAM_PDF_MACHINES } from './cpramMachines';

export const PM_PLAN_2569_STORAGE_KEY = 'pm2569_fqms01102_applied_v2';
export const PM_PLAN_2569_YEAR = 2026;

export interface PM2569MachineMeta {
  orderNo: number;
  machineId: string;
  rank: 'A' | 'B' | 'C';
  owner: 'สุวิทย์' | 'ทนิด';
  cancelled: boolean;
  planWeek: 1 | 2 | 3 | 4 | null;
}

/**
 * Exact 182-machine master schedule extracted from "แผนการบำรุงรักษาเครื่องจักรประจำปี 2569 โรงงาน 2" (F-QMS-011/02 Rev.02)
 * - 159 active machines: Monthly PM (Jan-Dec 2026) in Week 1 (58), Week 2 (16), Week 3 (35), Week 4 (50)
 * - 23 cancelled machines ("ยกเลิกใช้งาน"): skipped from PM plans & marked status = "ยกเลิกใช้"
 */
export const PM_2569_MASTER_TABLE: PM2569MachineMeta[] = [
  // Page 1 (1 - 27)
  { orderNo: 1, machineId: 'RIM01', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 2, machineId: 'RIM02', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 3, machineId: 'TOC01', rank: 'B', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 4, machineId: 'TOC02', rank: 'B', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 5, machineId: 'VAC01', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 2 },
  { orderNo: 6, machineId: 'VAC02', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 2 },
  { orderNo: 7, machineId: 'VAC03', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 2 },
  { orderNo: 8, machineId: 'VAC04', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 2 },
  { orderNo: 9, machineId: 'VAC05', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 4 },
  { orderNo: 10, machineId: 'VAC06', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 4 },
  { orderNo: 11, machineId: 'BCH01', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 4 },
  { orderNo: 12, machineId: 'RPT01', rank: 'B', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 13, machineId: 'RPT02', rank: 'B', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 14, machineId: 'BCF01', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 4 },
  { orderNo: 15, machineId: 'BCF02', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 4 },
  { orderNo: 16, machineId: 'BCF03', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 4 },
  { orderNo: 17, machineId: 'BCF04', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 4 },
  { orderNo: 18, machineId: 'BCF05', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 4 },
  { orderNo: 19, machineId: 'BCF06', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 4 },
  { orderNo: 20, machineId: 'BCF07', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 4 },
  { orderNo: 21, machineId: 'ATS01', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 2 },
  { orderNo: 22, machineId: 'ATS02', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 2 },
  { orderNo: 23, machineId: 'FFS01', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 2 },
  { orderNo: 24, machineId: 'FFS02', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 2 },
  { orderNo: 25, machineId: 'FFS03', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 2 },
  { orderNo: 26, machineId: 'STN01', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 2 },
  { orderNo: 27, machineId: 'STN02', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 2 },

  // Page 2 (28 - 56)
  { orderNo: 28, machineId: 'SRM01', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 3 },
  { orderNo: 29, machineId: 'OFR01', rank: 'A', owner: 'สุวิทย์', cancelled: true, planWeek: null },
  { orderNo: 30, machineId: 'CLM01', rank: 'B', owner: 'สุวิทย์', cancelled: false, planWeek: 3 },
  { orderNo: 31, machineId: 'MBC01', rank: 'C', owner: 'สุวิทย์', cancelled: false, planWeek: 4 },
  { orderNo: 32, machineId: 'MBC02', rank: 'C', owner: 'สุวิทย์', cancelled: false, planWeek: 4 },
  { orderNo: 33, machineId: 'MBC03', rank: 'C', owner: 'สุวิทย์', cancelled: false, planWeek: 4 },
  { orderNo: 34, machineId: 'MBC04', rank: 'C', owner: 'สุวิทย์', cancelled: false, planWeek: 4 },
  { orderNo: 35, machineId: 'MBC05', rank: 'C', owner: 'สุวิทย์', cancelled: false, planWeek: 4 },
  { orderNo: 36, machineId: 'MBC06', rank: 'C', owner: 'สุวิทย์', cancelled: false, planWeek: 4 },
  { orderNo: 37, machineId: 'MBC07', rank: 'C', owner: 'สุวิทย์', cancelled: false, planWeek: 4 },
  { orderNo: 38, machineId: 'MBC08', rank: 'C', owner: 'สุวิทย์', cancelled: false, planWeek: 4 },
  { orderNo: 39, machineId: 'MBC09', rank: 'C', owner: 'สุวิทย์', cancelled: false, planWeek: 4 },
  { orderNo: 40, machineId: 'MBC10', rank: 'C', owner: 'สุวิทย์', cancelled: false, planWeek: 4 },
  { orderNo: 41, machineId: 'BCV01', rank: 'C', owner: 'สุวิทย์', cancelled: false, planWeek: 4 },
  { orderNo: 42, machineId: 'BCV02', rank: 'C', owner: 'สุวิทย์', cancelled: false, planWeek: 4 },
  { orderNo: 43, machineId: 'BCV03', rank: 'C', owner: 'สุวิทย์', cancelled: false, planWeek: 3 },
  { orderNo: 44, machineId: 'BCV04', rank: 'C', owner: 'สุวิทย์', cancelled: false, planWeek: 3 },
  { orderNo: 45, machineId: 'SBC01', rank: 'B', owner: 'สุวิทย์', cancelled: false, planWeek: 4 },
  { orderNo: 46, machineId: 'SBC02', rank: 'B', owner: 'ทนิด', cancelled: false, planWeek: 4 },
  { orderNo: 47, machineId: 'SBC03', rank: 'B', owner: 'ทนิด', cancelled: false, planWeek: 3 },
  { orderNo: 48, machineId: 'SBC04', rank: 'B', owner: 'ทนิด', cancelled: false, planWeek: 3 },
  { orderNo: 49, machineId: 'SBC05', rank: 'B', owner: 'ทนิด', cancelled: false, planWeek: 3 },
  { orderNo: 50, machineId: 'SBC06', rank: 'B', owner: 'ทนิด', cancelled: false, planWeek: 3 },
  { orderNo: 51, machineId: 'SBC07', rank: 'B', owner: 'ทนิด', cancelled: false, planWeek: 2 },
  { orderNo: 52, machineId: 'SBC08', rank: 'C', owner: 'ทนิด', cancelled: false, planWeek: 3 },
  { orderNo: 53, machineId: 'SBC09', rank: 'C', owner: 'ทนิด', cancelled: false, planWeek: 3 },
  { orderNo: 54, machineId: 'SBC10', rank: 'C', owner: 'ทนิด', cancelled: false, planWeek: 3 },
  { orderNo: 55, machineId: 'SBC11', rank: 'C', owner: 'ทนิด', cancelled: false, planWeek: 3 },
  { orderNo: 56, machineId: 'SBC12', rank: 'C', owner: 'ทนิด', cancelled: false, planWeek: 3 },

  // Page 3 (57 - 85)
  { orderNo: 57, machineId: 'SBC13', rank: 'C', owner: 'ทนิด', cancelled: false, planWeek: 3 },
  { orderNo: 58, machineId: 'SBC14', rank: 'C', owner: 'ทนิด', cancelled: false, planWeek: 3 },
  { orderNo: 59, machineId: 'SBC15', rank: 'C', owner: 'ทนิด', cancelled: false, planWeek: 3 },
  { orderNo: 60, machineId: 'SBC16', rank: 'C', owner: 'ทนิด', cancelled: false, planWeek: 3 },
  { orderNo: 61, machineId: 'SBC17', rank: 'C', owner: 'ทนิด', cancelled: false, planWeek: 3 },
  { orderNo: 62, machineId: 'MTD01', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 63, machineId: 'MTD02', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 64, machineId: 'MTD03', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 1 },
  { orderNo: 65, machineId: 'MTD04', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 1 },
  { orderNo: 66, machineId: 'MTD05', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 67, machineId: 'MTD06', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 1 },
  { orderNo: 68, machineId: 'MTD07', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 69, machineId: 'MTD08', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 1 },
  { orderNo: 70, machineId: 'RJT01', rank: 'B', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 71, machineId: 'RJT02', rank: 'B', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 72, machineId: 'RJT03', rank: 'B', owner: 'ทนิด', cancelled: false, planWeek: 1 },
  { orderNo: 73, machineId: 'RJT04', rank: 'B', owner: 'ทนิด', cancelled: false, planWeek: 1 },
  { orderNo: 74, machineId: 'RJT05', rank: 'B', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 75, machineId: 'RJT06', rank: 'B', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 76, machineId: 'RJT07', rank: 'B', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 77, machineId: 'RJT08', rank: 'B', owner: 'ทนิด', cancelled: false, planWeek: 1 },
  { orderNo: 78, machineId: 'XRA01', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 79, machineId: 'XRA02', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 80, machineId: 'XRA03', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 1 },
  { orderNo: 81, machineId: 'XRA04', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 1 },
  { orderNo: 82, machineId: 'XRA05', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 83, machineId: 'XRA06', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 1 },
  { orderNo: 84, machineId: 'XRA07', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 1 },
  { orderNo: 85, machineId: 'XRA08', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 1 },

  // Page 4 (86 - 114)
  { orderNo: 86, machineId: 'INK01', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 87, machineId: 'INK02', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 88, machineId: 'INK03', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 89, machineId: 'INK04', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 90, machineId: 'STK01', rank: 'B', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 91, machineId: 'STK02', rank: 'B', owner: 'สุวิทย์', cancelled: true, planWeek: null },
  { orderNo: 92, machineId: 'STK03', rank: 'B', owner: 'สุวิทย์', cancelled: true, planWeek: null },
  { orderNo: 93, machineId: 'STK04', rank: 'B', owner: 'สุวิทย์', cancelled: true, planWeek: null },
  { orderNo: 94, machineId: 'STK05', rank: 'B', owner: 'สุวิทย์', cancelled: true, planWeek: null },
  { orderNo: 95, machineId: 'STK06', rank: 'B', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 96, machineId: 'STK07', rank: 'B', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 97, machineId: 'TLP01', rank: 'B', owner: 'สุวิทย์', cancelled: true, planWeek: null },
  { orderNo: 98, machineId: 'TLP02', rank: 'B', owner: 'สุวิทย์', cancelled: true, planWeek: null },
  { orderNo: 99, machineId: 'TLP03', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 100, machineId: 'TLP04', rank: 'A', owner: 'สุวิทย์', cancelled: true, planWeek: null },
  { orderNo: 101, machineId: 'TLP05', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 102, machineId: 'TLP06', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 103, machineId: 'TLP07', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 104, machineId: 'TLP08', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 105, machineId: 'TLP09', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 106, machineId: 'TLP10', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 107, machineId: 'TLP11', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 108, machineId: 'TLP12', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 109, machineId: 'TLP13', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 110, machineId: 'TLP14', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 111, machineId: 'TLP15', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 1 },
  { orderNo: 112, machineId: 'SEH01', rank: 'C', owner: 'ทนิด', cancelled: true, planWeek: null },
  { orderNo: 113, machineId: 'UFL01', rank: 'C', owner: 'ทนิด', cancelled: true, planWeek: null },
  { orderNo: 114, machineId: 'UFL02', rank: 'C', owner: 'ทนิด', cancelled: true, planWeek: null },

  // Page 5 (115 - 143)
  { orderNo: 115, machineId: 'MIV01', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 3 },
  { orderNo: 116, machineId: 'MIV02', rank: 'A', owner: 'ทนิด', cancelled: true, planWeek: null },
  { orderNo: 117, machineId: 'MIV03', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 3 },
  { orderNo: 118, machineId: 'STF01', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 2 },
  { orderNo: 119, machineId: 'STF02', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 2 },
  { orderNo: 120, machineId: 'RFD01', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 1 },
  { orderNo: 121, machineId: 'TOC-AS01', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 1 },
  { orderNo: 122, machineId: 'FMC01', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 1 },
  { orderNo: 123, machineId: 'WPM01', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 1 },
  { orderNo: 124, machineId: 'RFD02', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 1 },
  { orderNo: 125, machineId: 'TOC-AS02', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 1 },
  { orderNo: 126, machineId: 'FOM01', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 1 },
  { orderNo: 127, machineId: 'PAC01', rank: 'A', owner: 'ทนิด', cancelled: true, planWeek: null },
  { orderNo: 128, machineId: 'PAC02', rank: 'B', owner: 'ทนิด', cancelled: true, planWeek: null },
  { orderNo: 129, machineId: 'RSW01', rank: 'A', owner: 'ทนิด', cancelled: true, planWeek: null },
  { orderNo: 130, machineId: 'RST01', rank: 'A', owner: 'ทนิด', cancelled: true, planWeek: null },
  { orderNo: 131, machineId: 'CUC01', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 3 },
  { orderNo: 132, machineId: 'FMC02', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 3 },
  { orderNo: 133, machineId: 'RFD03', rank: 'A', owner: 'ทนิด', cancelled: true, planWeek: null },
  { orderNo: 134, machineId: 'TOC-AS03', rank: 'A', owner: 'ทนิด', cancelled: true, planWeek: null },
  { orderNo: 135, machineId: 'TLP-AS01', rank: 'B', owner: 'ทนิด', cancelled: false, planWeek: 1 },
  { orderNo: 136, machineId: 'TLP-AS02', rank: 'B', owner: 'ทนิด', cancelled: true, planWeek: null },
  { orderNo: 137, machineId: 'TLP-AS03', rank: 'B', owner: 'ทนิด', cancelled: false, planWeek: 1 },
  { orderNo: 138, machineId: 'CDU01', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 4 },
  { orderNo: 139, machineId: 'CDU02', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 4 },
  { orderNo: 140, machineId: 'CDU03', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 4 },
  { orderNo: 141, machineId: 'CDU04', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 4 },
  { orderNo: 142, machineId: 'CDU05', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 4 },
  { orderNo: 143, machineId: 'CDU06', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 4 },

  // Page 6 (144 - 172)
  { orderNo: 144, machineId: 'CDU07', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 4 },
  { orderNo: 145, machineId: 'EQW02', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 4 },
  { orderNo: 146, machineId: 'ASW02', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 4 },
  { orderNo: 147, machineId: 'CUF01', rank: 'A', owner: 'สุวิทย์', cancelled: true, planWeek: null },
  { orderNo: 148, machineId: 'LSE01', rank: 'A', owner: 'สุวิทย์', cancelled: true, planWeek: null },
  { orderNo: 149, machineId: 'BAN01', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 3 },
  { orderNo: 150, machineId: 'BAN02', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 3 },
  { orderNo: 151, machineId: 'BAN03', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 3 },
  { orderNo: 152, machineId: 'BAN04', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 3 },
  { orderNo: 153, machineId: 'BAN05', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 3 },
  { orderNo: 154, machineId: 'BAN06', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 3 },
  { orderNo: 155, machineId: 'SBC18', rank: 'C', owner: 'ทนิด', cancelled: false, planWeek: 3 },
  { orderNo: 156, machineId: 'SBC19', rank: 'C', owner: 'ทนิด', cancelled: false, planWeek: 3 },
  { orderNo: 157, machineId: 'ARO02', rank: 'C', owner: 'ทนิด', cancelled: true, planWeek: null },
  { orderNo: 158, machineId: 'SBC20', rank: 'C', owner: 'ทนิด', cancelled: false, planWeek: 3 },
  { orderNo: 159, machineId: 'SBC21', rank: 'C', owner: 'ทนิด', cancelled: false, planWeek: 3 },
  { orderNo: 160, machineId: 'ATS03', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 4 },
  { orderNo: 161, machineId: 'ATS04', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 4 },
  { orderNo: 162, machineId: 'TTB01', rank: 'B', owner: 'สุวิทย์', cancelled: false, planWeek: 4 },
  { orderNo: 163, machineId: 'TTB02', rank: 'B', owner: 'สุวิทย์', cancelled: false, planWeek: 4 },
  { orderNo: 164, machineId: 'TTB03', rank: 'B', owner: 'สุวิทย์', cancelled: false, planWeek: 4 },
  { orderNo: 165, machineId: 'TTB04', rank: 'B', owner: 'สุวิทย์', cancelled: false, planWeek: 4 },
  { orderNo: 166, machineId: 'TTB05', rank: 'B', owner: 'สุวิทย์', cancelled: false, planWeek: 4 },
  { orderNo: 167, machineId: 'FDJ01', rank: 'B', owner: 'สุวิทย์', cancelled: true, planWeek: null },
  { orderNo: 168, machineId: 'FLB01', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 4 },
  { orderNo: 169, machineId: 'WHS01', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 4 },
  { orderNo: 170, machineId: 'ATS05', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 4 },
  { orderNo: 171, machineId: 'MIX01', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 4 },
  { orderNo: 172, machineId: 'ATS06', rank: 'A', owner: 'สุวิทย์', cancelled: false, planWeek: 4 },

  // Page 7 (173 - 182)
  { orderNo: 173, machineId: 'FRS01', rank: 'C', owner: 'ทนิด', cancelled: false, planWeek: 3 },
  { orderNo: 174, machineId: 'FRS02', rank: 'C', owner: 'ทนิด', cancelled: false, planWeek: 2 },
  { orderNo: 175, machineId: 'FRS03', rank: 'C', owner: 'ทนิด', cancelled: false, planWeek: 4 },
  { orderNo: 176, machineId: 'ONG01', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 3 },
  { orderNo: 177, machineId: 'ONR01', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 2 },
  { orderNo: 178, machineId: 'OWD01', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 4 },
  { orderNo: 179, machineId: 'WHR01', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 4 },
  { orderNo: 180, machineId: 'AWR01', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 4 },
  { orderNo: 181, machineId: 'FMB01', rank: 'A', owner: 'ทนิด', cancelled: false, planWeek: 4 },
  { orderNo: 182, machineId: 'DLW01', rank: 'C', owner: 'ทนิด', cancelled: false, planWeek: 3 },
];

const META_BY_ID = new Map<string, PM2569MachineMeta>(
  PM_2569_MASTER_TABLE.map((entry) => [entry.machineId, entry])
);

const META_BY_ORDER = new Map<number, PM2569MachineMeta>(
  PM_2569_MASTER_TABLE.map((entry) => [entry.orderNo, entry])
);

export const CANCELLED_MACHINE_IDS_2569: Set<string> = new Set(
  PM_2569_MASTER_TABLE.filter((m) => m.cancelled).map((m) => m.machineId)
);

/**
 * Applies Rank (A/B/C) and Cancelled status ("ยกเลิกใช้") from the 2569 PM Plan PDF onto the machine registry.
 */
export function applyPm2569ToMachines(machines: Machine[]): Machine[] {
  return machines.map((m) => {
    const meta = META_BY_ID.get(m.id) || (m.orderNo ? META_BY_ORDER.get(m.orderNo) : undefined);
    if (!meta) return m;
    if (meta.cancelled) {
      return {
        ...m,
        ranking: meta.rank,
        status: 'ยกเลิกใช้',
        remark: m.remark && m.remark !== '-' && !m.remark.includes('ยกเลิก')
          ? `${m.remark} | ยกเลิกใช้งาน (แผน PM 2569)`
          : 'ยกเลิกใช้งาน (แผน PM 2569)'
      };
    }
    return {
      ...m,
      ranking: meta.rank,
      status: m.status === 'เสีย/ซ่อม' ? 'เสีย/ซ่อม' : 'ปกติ'
    };
  });
}

function getCategoryAndStepsForMachine(machine: Machine): {
  category: PMPlan['category'];
  steps: PMStep[];
  spareParts: string;
} {
  const id = machine.id.toUpperCase();
  const name = (machine.name || '').toUpperCase();

  // Cooling / Vacuum / Condensing / Freezer
  if (
    id.startsWith('VAC') ||
    id.startsWith('BCF') ||
    id.startsWith('BCH') ||
    id.startsWith('CDU') ||
    id.startsWith('FRS') ||
    name.includes('CHILLER') ||
    name.includes('COOLER') ||
    name.includes('CONDENSING') ||
    name.includes('FRESER')
  ) {
    return {
      category: 'Mechanical',
      spareParts: 'ซีลยางประตู, น้ำมันคอมเพรสเซอร์/แวคคั่ม, ไส้กรองลม',
      steps: [
        { itemNo: 1, title: 'ตรวจเช็คสภาพโครงสร้างภายนอก ซีลยางประตู และรอยรั่วซึม', method: 'ดูด้วยสายตา', standard: 'โครงสร้างสมบูรณ์ ซีลปิดสนิท ไม่รั่วซึม', frequency: '1 เดือน/ครั้ง', stdTime: 10 },
        { itemNo: 2, title: 'ตรวจวัดแรงดันไฟฟ้าและกระแสไฟฟ้ามอเตอร์/คอมเพรสเซอร์', method: 'เครื่องมือวัด', standard: 'แรงดัน 342-418V กระแสอยู่ในเกณฑ์มาตรฐาน', frequency: '1 เดือน/ครั้ง', stdTime: 10 },
        { itemNo: 3, title: 'ขันย้ำขั้วสายไฟในตู้คอนโทรลและตรวจเช็คระบบกราวด์', method: 'เครื่องมือ', standard: 'จุดยึดต่อแน่นหนา ไม่หลวม ไม่เกิดรอยไหม้', frequency: '1 เดือน/ครั้ง', stdTime: 10 },
        { itemNo: 4, title: 'ตรวจเช็คระดับน้ำมันปั๊มสุญญากาศ/แรงดันน้ำยาและล้างแผงคอยล์', method: 'ดูด้วยสายตา/วัดค่า', standard: 'ระดับน้ำมันและแรงดันอยู่ในเกณฑ์ คอยล์สะอาด', frequency: '1 เดือน/ครั้ง', stdTime: 15 },
        { itemNo: 5, title: 'ทดสอบการทำงานเซนเซอร์อุณหภูมิ วาล์วควบคุม และระบบความปลอดภัย', method: 'ทดสอบการทำงาน', standard: 'ควบคุมอุณหภูมิแม่นยำ ปุ่มฉุกเฉินทำงานปกติ', frequency: '1 เดือน/ครั้ง', stdTime: 15 },
      ]
    };
  }

  // Detection / Inspection / Printers / Labeling / Weighing
  if (
    id.startsWith('MTD') ||
    id.startsWith('XRA') ||
    id.startsWith('RJT') ||
    id.startsWith('INK') ||
    id.startsWith('TLP') ||
    id.startsWith('STK') ||
    id.startsWith('FLB') ||
    id.startsWith('OWD') ||
    id.startsWith('WHR')
  ) {
    return {
      category: 'Electrical',
      spareParts: 'เซนเซอร์โฟโต้, ลูกกลิ้งยาง/สายพานเล็ก, น้ำยาทำความสะอาดหัวพิมพ์/เลนส์',
      steps: [
        { itemNo: 1, title: 'ตรวจเช็คสภาพทั่วไป โครงสร้าง ขาฉิ่ง และสายพานลำเลียง', method: 'ดูด้วยสายตา', standard: 'โครงสร้างมั่นคง สายพานไม่ฉีกขาดหรือเดินเอียง', frequency: '1 เดือน/ครั้ง', stdTime: 5 },
        { itemNo: 2, title: 'ทำความสะอาดหัวอ่าน/เลนส์เซนเซอร์/หัวพิมพ์และตรวจเช็คสายสัญญาณ', method: 'ดูด้วยสายตา/ทำความสะอาด', standard: 'ไม่มีคราบสกปรก สัญญาณอ่านค่าแม่นยำ', frequency: '1 เดือน/ครั้ง', stdTime: 10 },
        { itemNo: 3, title: 'ตรวจเช็คระบบไฟฟ้า แรงดันไฟ จุดต่อขั้วสาย และระบบกราวด์', method: 'เครื่องมือวัด', standard: 'แรงดันปกติ ขั้วสายแน่นหนา ไม่หลวม', frequency: '1 เดือน/ครั้ง', stdTime: 5 },
        { itemNo: 4, title: 'ทดสอบระบบ Reject / ชุดนิวเมติกส์ / แรงดันลม และทดสอบ Test Piece', method: 'ทดสอบการทำงาน', standard: 'ตรวจจับและคัดแยกแม่นยำ 100% แรงดันลมคงที่', frequency: '1 เดือน/ครั้ง', stdTime: 10 },
      ]
    };
  }

  // Conveyors & Turn Tables
  if (
    id.startsWith('MBC') ||
    id.startsWith('BCV') ||
    id.startsWith('SBC') ||
    id.startsWith('TOC') ||
    id.startsWith('TTB') ||
    id.startsWith('CUC') ||
    id.startsWith('FMC') ||
    name.includes('CONVEYOR') ||
    name.includes('TURN TABLE')
  ) {
    return {
      category: 'Lubrication',
      spareParts: 'จาระบี Food Grade NSF H1, ลูกปืน/บูชประคอง, ข้อต่อสายพานโมดูลาร์',
      steps: [
        { itemNo: 1, title: 'ตรวจเช็คสภาพโครงสร้างสแตนเลส ขาฉิ่ง และน็อตยึดจุดหมุน', method: 'ดูด้วยสายตา/เครื่องมือ', standard: 'โครงสร้างสมบูรณ์ ขายึดแน่น ไม่คลอน', frequency: '1 เดือน/ครั้ง', stdTime: 5 },
        { itemNo: 2, title: 'ตรวจเช็คสภาพสายพาน โซ่เฟืองขับ และความตึงสายพาน', method: 'ดูด้วยสายตา/มือสัมผัส', standard: 'สายพานไม่แตกร้าว ความตึงเหมาะสม ไม่เยื้องศูนย์', frequency: '1 เดือน/ครั้ง', stdTime: 10 },
        { itemNo: 3, title: 'ตรวจเช็คมอเตอร์เกียร์ เสียงผิดปกติ และอัดจาระบีตลับลูกปืน', method: 'เครื่องมือ/ประสาทสัมผัส', standard: 'มอเตอร์ไม่ร้อนจัด ไม่มีเสียงดัง หล่อลื่นครบจุด', frequency: '1 เดือน/ครั้ง', stdTime: 10 },
        { itemNo: 4, title: 'ตรวจเช็คตู้ควบคุม สวิตช์เปิด-ปิด และปุ่ม Emergency Stop', method: 'เครื่องมือวัด/ทดสอบ', standard: 'ระบบไฟปกติ ขั้วสายแน่น ปุ่มฉุกเฉินตัดการทำงานได้', frequency: '1 เดือน/ครั้ง', stdTime: 5 },
      ]
    };
  }

  // Sealers, FFS, Banding, Shrink Tunnel, Forming, Robots, Mixers, Washers
  return {
    category: 'Pneumatic',
    spareParts: 'ซีลยาง/โอริง, เทปล่อนซีลความร้อน, จาระบี Food Grade NSF H1, ไส้กรองลม',
    steps: [
      { itemNo: 1, title: 'ตรวจเช็คสภาพทั่วไป โครงสร้าง การ์ดนิรภัย และจุดยึดน็อต', method: 'ดูด้วยสายตา/เครื่องมือ', standard: 'โครงสร้างสมบูรณ์ การ์ดนิรภัยครบถ้วน น็อตแน่น', frequency: '1 เดือน/ครั้ง', stdTime: 5 },
      { itemNo: 2, title: 'ตรวจวัดแรงดันไฟฟ้า กระแสไฟมอเตอร์ และขันย้ำขั้วสายในตู้คอนโทรล', method: 'เครื่องมือวัด/เครื่องมือ', standard: 'แรงดัน 342-418V ขั้วต่อแน่นหนา ระบบกราวด์ปกติ', frequency: '1 เดือน/ครั้ง', stdTime: 10 },
      { itemNo: 3, title: 'ตรวจเช็คระบบนิวเมติกส์ ชุดกรองลม โซลินอยด์วาล์ว และกระบอกสูบ', method: 'ดูด้วยสายตา/ทดสอบ', standard: 'ไม่มีลมรั่ว เดรนน้ำทิ้งเรียบร้อย กระบอกสูบทำงานราบรื่น', frequency: '1 เดือน/ครั้ง', stdTime: 10 },
      { itemNo: 4, title: 'ตรวจเช็คชุดขับเคลื่อน มอเตอร์เกียร์ สายพาน/โซ่ และหล่อลื่นจุดหมุน', method: 'ประสาทสัมผัส/เครื่องมือ', standard: 'ไม่มีเสียงหรือแรงสั่นผิดปกติ จุดหมุนหล่อลื่นสมบูรณ์', frequency: '1 เดือน/ครั้ง', stdTime: 10 },
      { itemNo: 5, title: 'ตรวจเช็คชุดทำความร้อน/ใบมีด/เซนเซอร์ และทดสอบเดินเครื่องจริง', method: 'เครื่องมือวัด/ทดสอบ', standard: 'อุณหภูมิ/จังหวะการทำงานได้ตามมาตรฐาน พร้อมผลิต', frequency: '1 เดือน/ครั้ง', stdTime: 10 },
    ]
  };
}

/**
 * Computes a deterministic weekday (Mon-Sat) YYYY-MM-DD inside the exact PDF week bucket of 2026:
 * - W1: days 1-7
 * - W2: days 8-14
 * - W3: days 15-21
 * - W4: days 22-28
 * Guarantees getWeekOfMonth(date) === planWeek while evenly spreading workload across Mon-Sat.
 */
function getDateFor2026MonthWeek(month: number, week: 1 | 2 | 3 | 4, spreadIndex: number): string {
  const startDay = (week - 1) * 7 + 1;
  const endDay = week * 7;
  const weekdays: number[] = [];
  for (let d = startDay; d <= endDay; d++) {
    const dt = new Date(PM_PLAN_2569_YEAR, month - 1, d);
    if (dt.getDay() !== 0) {
      // Skip Sunday so scheduled dates fall on Mon-Sat
      weekdays.push(d);
    }
  }
  const chosenDay = weekdays[spreadIndex % weekdays.length] || startDay;
  return `${PM_PLAN_2569_YEAR}-${String(month).padStart(2, '0')}-${String(chosenDay).padStart(2, '0')}`;
}

export function buildPm2569Plans(machines: Machine[]): PMPlan[] {
  const machineMap = new Map<string, Machine>();
  machines.forEach((m) => machineMap.set(m.id, m));

  const plans: PMPlan[] = [];
  for (const meta of PM_2569_MASTER_TABLE) {
    if (meta.cancelled || !meta.planWeek) continue;
    const machine = machineMap.get(meta.machineId);
    if (!machine) continue;

    const { category, steps, spareParts } = getCategoryAndStepsForMachine(machine);
    const ttm = steps.reduce((sum, s) => sum + (s.stdTime || 0), 0);

    plans.push({
      id: `pm2569-${meta.machineId}`,
      machineId: meta.machineId,
      machineName: machine.name,
      title: `PM ประจำเดือน (สัปดาห์ที่ ${meta.planWeek}) - ${machine.name}`,
      frequency: 'รายเดือน',
      intervalDays: 30,
      category,
      steps,
      spareParts,
      ttm,
      docCode: 'F-QMS-011/12',
      revision: '02',
      effectiveDate: '20-01-2016',
      signTech: meta.owner,
      signLeader: 'นายสุวิทย์ ดำริห์',
      targetMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
      targetWeeks: [meta.planWeek],
      nextDueDate: getDateFor2026MonthWeek(new Date().getMonth() + 1, meta.planWeek, meta.orderNo)
    });
  }
  return plans;
}

export function buildPm2569Schedules(plans: PMPlan[]): PMScheduleItem[] {
  const schedules: PMScheduleItem[] = [];
  // Track per-week index to spread machines evenly Mon-Sat within each week
  const weekRankCounters: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };

  for (const plan of plans) {
    const meta = META_BY_ID.get(plan.machineId);
    const planWeek = (meta?.planWeek || plan.targetWeeks?.[0] || 1) as 1 | 2 | 3 | 4;
    const owner = meta?.owner || plan.signTech || 'สุวิทย์';
    const spreadIdx = weekRankCounters[planWeek]++;
    const months = plan.targetMonths && plan.targetMonths.length > 0
      ? plan.targetMonths
      : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

    for (const month of months) {
      const dateStr = getDateFor2026MonthWeek(month, planWeek, spreadIdx);
      schedules.push({
        id: `sched-pm2569-${plan.machineId}-m${String(month).padStart(2, '0')}`,
        type: 'PM',
        technician: owner,
        technicians: [owner],
        date: dateStr,
        machineId: plan.machineId,
        pmPlanId: plan.id,
        status: 'รอดำเนินการ',
        duration: plan.ttm || 30,
        title: `PM W${planWeek} - ${plan.machineName || plan.machineId}`
      });
    }
  }

  return schedules;
}

export const PRELOADED_MACHINES_2569: Machine[] = applyPm2569ToMachines(CPRAM_PDF_MACHINES);
export const PRELOADED_PM_PLANS_2569: PMPlan[] = buildPm2569Plans(PRELOADED_MACHINES_2569);
export const PRELOADED_SCHEDULES_2569: PMScheduleItem[] = buildPm2569Schedules(PRELOADED_PM_PLANS_2569);
