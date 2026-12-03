import * as XLSX from 'xlsx';
import { CustomerGrade, InvoiceRecord, InvoiceStatus } from '../data/siamfeedData';

export interface ColumnMapping {
  invNumber: string;
  customerName: string;
  totalAmount: string;
  paidAmount: string;
  outstandingAmount: string;
  route: string;
  salesRep: string;
  issueDate: string;
  dueDate: string;
  transferDate: string;
  grade: string;
  creditDays: string;
  note: string;
}

export interface ParsedSheetPreview {
  sheetName: string;
  headers: string[];
  headerRowIndex: number;
  rawRows: unknown[][];
  dataRows: Record<string, string>[];
  mapping: ColumnMapping;
}

const HEADER_KEYWORDS = [
  'inv',
  'เลขที่',
  'เลขบิล',
  'ลูกค้า',
  'ร้าน',
  'ยอด',
  'โอน',
  'ค้าง',
  'วันที่',
  'สาย',
  'เซลล์',
  'เครดิต',
  'เกรด',
  'customer',
  'amount',
  'balance',
  'date',
];

function normalizeCellText(val: unknown): string {
  if (val === null || val === undefined) return '';
  if (val instanceof Date && !Number.isNaN(val.getTime())) {
    const y = val.getFullYear();
    const m = String(val.getMonth() + 1).padStart(2, '0');
    const d = String(val.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  return String(val).trim();
}

export function parseThaiNumber(raw: string | undefined): number {
  if (!raw) return 0;
  const cleaned = raw.replace(/[฿,\sบาท]/g, '').trim();
  if (!cleaned || cleaned === '-') return 0;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : 0;
}

function normalizeDateString(raw: string | undefined): string {
  if (!raw) return new Date().toISOString().slice(0, 10);
  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const year = Number(trimmed.slice(0, 4));
    if (year > 2400) {
      return `${year - 543}${trimmed.slice(4)}`;
    }
    return trimmed;
  }
  const slashMatch = trimmed.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/);
  if (slashMatch) {
    const day = slashMatch[1].padStart(2, '0');
    const month = slashMatch[2].padStart(2, '0');
    let year = Number(slashMatch[3]);
    if (year < 100) year += 2000;
    if (year > 2400) year -= 543;
    return `${year}-${month}-${day}`;
  }
  return trimmed;
}

export function detectHeaderRowIndex(rawRows: unknown[][]): number {
  const limit = Math.min(rawRows.length, 12);
  let bestIdx = 0;
  let bestScore = -1;

  for (let i = 0; i < limit; i++) {
    const row = rawRows[i] ?? [];
    const cells = row.map((c) => normalizeCellText(c).toLowerCase()).filter(Boolean);
    if (cells.length < 2) continue;

    let score = 0;
    for (const cell of cells) {
      for (const kw of HEADER_KEYWORDS) {
        if (cell.includes(kw)) {
          score += 2;
          break;
        }
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }
  return bestIdx;
}

function findMatchingHeader(headers: string[], patterns: string[]): string {
  const lowerHeaders = headers.map((h) => ({ raw: h, lower: h.toLowerCase().replace(/\s+/g, '') }));
  for (const pattern of patterns) {
    const p = pattern.toLowerCase().replace(/\s+/g, '');
    const exact = lowerHeaders.find((h) => h.lower === p);
    if (exact) return exact.raw;
  }
  for (const pattern of patterns) {
    const p = pattern.toLowerCase().replace(/\s+/g, '');
    const partial = lowerHeaders.find((h) => h.lower.includes(p));
    if (partial) return partial.raw;
  }
  return '';
}

export function autoMapColumns(headers: string[]): ColumnMapping {
  return {
    invNumber: findMatchingHeader(headers, [
      'เลขที่inv',
      'เลขinv',
      'inv.',
      'inv',
      'invoice',
      'เลขที่ใบแจ้งหนี้',
      'เลขที่บิล',
      'เลขบิล',
      'เลขที่เอกสาร',
      'docno',
    ]),
    customerName: findMatchingHeader(headers, [
      'ชื่อลูกค้า',
      'ชื่อร้านค้า',
      'ชื่อร้าน',
      'ลูกค้า',
      'ร้านค้า',
      'บริษัท',
      'customer',
      'client',
    ]),
    totalAmount: findMatchingHeader(headers, [
      'ยอดรวม',
      'ยอดบิล',
      'ยอดขาย',
      'จำนวนเงินรวม',
      'จำนวนเงิน',
      'มูลค่า',
      'total',
      'amount',
    ]),
    paidAmount: findMatchingHeader(headers, [
      'ยอดโอน',
      'โอนแล้ว',
      'ยอดชำระ',
      'ชำระแล้ว',
      'ยอดรับชำระ',
      'รับชำระ',
      'paid',
      'transfer',
    ]),
    outstandingAmount: findMatchingHeader(headers, [
      'ยอดค้าง',
      'ค้างชำระ',
      'คงเหลือ',
      'ยอดคงเหลือ',
      'outstanding',
      'balance',
    ]),
    route: findMatchingHeader(headers, ['สายรถ', 'สาย', 'เขต', 'route']),
    salesRep: findMatchingHeader(headers, ['พนักงานขาย', 'เซลล์', 'ผู้ขาย', 'sales']),
    issueDate: findMatchingHeader(headers, ['วันที่บิล', 'วันที่ออกบิล', 'วันที่เอกสาร', 'วันที่', 'date']),
    dueDate: findMatchingHeader(headers, ['วันครบกำหนด', 'ครบกำหนด', 'due']),
    transferDate: findMatchingHeader(headers, ['วันที่โอน', 'วันโอน', 'วันที่รับชำระ', 'transferdate']),
    grade: findMatchingHeader(headers, ['เกรด', 'grade']),
    creditDays: findMatchingHeader(headers, ['เครดิต', 'วันเครดิต', 'credit']),
    note: findMatchingHeader(headers, ['หมายเหตุ', 'บันทึก', 'รายละเอียด', 'note', 'remark']),
  };
}

export function readWorkbookFromBuffer(buffer: ArrayBuffer): XLSX.WorkBook {
  return XLSX.read(buffer, { type: 'array', cellDates: true });
}

export function buildSheetPreview(
  workbook: XLSX.WorkBook,
  sheetName: string,
  overrideHeaderRowIndex?: number,
): ParsedSheetPreview {
  const sheet = workbook.Sheets[sheetName];
  const rawRows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    defval: '',
    blankrows: false,
  });

  const headerRowIndex =
    overrideHeaderRowIndex !== undefined ? overrideHeaderRowIndex : detectHeaderRowIndex(rawRows);
  const rawHeaderRow = rawRows[headerRowIndex] ?? [];

  const seenCount = new Map<string, number>();
  const headers = rawHeaderRow.map((cell, idx) => {
    const base = normalizeCellText(cell) || `คอลัมน์ ${idx + 1}`;
    const prev = seenCount.get(base) ?? 0;
    seenCount.set(base, prev + 1);
    return prev > 0 ? `${base} (${prev + 1})` : base;
  });

  const dataRows: Record<string, string>[] = [];
  for (let r = headerRowIndex + 1; r < rawRows.length; r++) {
    const row = rawRows[r] ?? [];
    const obj: Record<string, string> = {};
    let hasValue = false;
    headers.forEach((h, cIdx) => {
      const text = normalizeCellText(row[cIdx]);
      if (text) hasValue = true;
      obj[h] = text;
    });
    if (hasValue) dataRows.push(obj);
  }

  return {
    sheetName,
    headers,
    headerRowIndex,
    rawRows,
    dataRows,
    mapping: autoMapColumns(headers),
  };
}

export function convertRowsToInvoices(
  rows: Record<string, string>[],
  mapping: ColumnMapping,
): InvoiceRecord[] {
  const today = new Date().toISOString().slice(0, 10);
  const result: InvoiceRecord[] = [];

  rows.forEach((row, index) => {
    const invNumber = mapping.invNumber ? (row[mapping.invNumber] ?? '').trim() : '';
    const customerName = mapping.customerName ? (row[mapping.customerName] ?? '').trim() : '';

    // Skip summary/blank lines that have neither INV number nor customer name
    if (!invNumber && !customerName) return;
    const lowered = `${invNumber} ${customerName}`.toLowerCase();
    if (lowered.includes('รวมทั้งหมด') || lowered === 'รวม' || lowered === 'total') return;

    let totalAmount = mapping.totalAmount ? parseThaiNumber(row[mapping.totalAmount]) : 0;
    let paidAmount = mapping.paidAmount ? parseThaiNumber(row[mapping.paidAmount]) : 0;
    const outAmount = mapping.outstandingAmount
      ? parseThaiNumber(row[mapping.outstandingAmount])
      : 0;

    if (totalAmount === 0 && (paidAmount > 0 || outAmount > 0)) {
      totalAmount = paidAmount + outAmount;
    } else if (mapping.outstandingAmount && !mapping.paidAmount && totalAmount > 0) {
      paidAmount = Math.max(0, totalAmount - outAmount);
    }

    const remaining = Math.max(0, totalAmount - paidAmount);
    const issueDate = mapping.issueDate ? normalizeDateString(row[mapping.issueDate]) : today;
    const dueDate = mapping.dueDate ? normalizeDateString(row[mapping.dueDate]) : issueDate;
    const transferDate = mapping.transferDate
      ? normalizeDateString(row[mapping.transferDate])
      : undefined;

    const rawGrade = mapping.grade ? (row[mapping.grade] ?? '').toUpperCase() : '';
    let grade: CustomerGrade = 'A';
    if (rawGrade.includes('C')) grade = 'C';
    else if (rawGrade.includes('B')) grade = 'B';
    else if (remaining > 0) grade = dueDate < today ? 'C' : 'B';

    let status: InvoiceStatus = 'paid';
    if (remaining > 0) {
      status = dueDate < today ? 'overdue' : 'due_soon';
    }

    const creditDays = mapping.creditDays ? Math.max(0, Math.round(parseThaiNumber(row[mapping.creditDays]))) : 0;
    const route = (mapping.route ? row[mapping.route] : '') || 'ไม่ระบุสายรถ';
    const salesRep = (mapping.salesRep ? row[mapping.salesRep] : '') || 'ทีมขาย';
    const note = mapping.note ? row[mapping.note] : undefined;

    result.push({
      id: `imported-${index}-${Date.now()}`,
      invNumber: invNumber || `INV-ROW-${index + 1}`,
      customerName: customerName || 'ลูกค้าไม่ระบุชื่อ',
      taxId: '-',
      route: route.replace(/^สายรถ\s*/i, '').trim(),
      salesRep: salesRep.trim(),
      creditDays,
      grade,
      issueDate,
      dueDate,
      totalAmount,
      paidAmount,
      status,
      receiptNo: status === 'paid' && paidAmount > 0 ? `RC-${invNumber || index + 1}` : undefined,
      lastPaymentDate: paidAmount > 0 ? transferDate ?? issueDate : undefined,
      note: note || undefined,
    });
  });

  return result;
}
