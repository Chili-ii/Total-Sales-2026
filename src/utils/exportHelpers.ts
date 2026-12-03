import { InvoiceRecord } from '../data/siamfeedData';

export function formatBaht(value: number): string {
  return `฿${Math.round(value).toLocaleString('th-TH')}`;
}

export function downloadCsvFile(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escapeCell = (cell: string | number) => {
    const str = String(cell ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvContent = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
  const bom = '\uFEFF';
  const blob = new Blob([bom + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadJsonBackup(filename: string, payload: unknown): void {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function buildInvoicesCsvRows(invoices: InvoiceRecord[]) {
  const headers = [
    'เลขที่บิล (INV.)',
    'ชื่อร้านค้า / ลูกค้า',
    'เลขประจำตัวผู้เสียภาษี',
    'สายรถ',
    'พนักงานขาย',
    'เกรดลูกค้า',
    'เครดิต (วัน)',
    'วันที่ออกบิล',
    'วันครบกำหนด',
    'ยอดรวม (บาท)',
    'ชำระแล้ว (บาท)',
    'ยอดค้างคงเหลือ (บาท)',
    'สถานะ',
    'เลขที่ใบเสร็จ',
  ];

  const statusMap: Record<InvoiceRecord['status'], string> = {
    overdue: 'เกินกำหนด',
    due_soon: 'ใกล้ครบกำหนด',
    paid: 'ชำระแล้ว',
  };

  const rows = invoices.map((inv) => [
    inv.invNumber,
    inv.customerName,
    inv.taxId,
    inv.route,
    inv.salesRep,
    `เกรด ${inv.grade}`,
    inv.creditDays,
    inv.issueDate,
    inv.dueDate,
    inv.totalAmount,
    inv.paidAmount,
    Math.max(0, inv.totalAmount - inv.paidAmount),
    statusMap[inv.status],
    inv.receiptNo ?? '-',
  ]);

  return { headers, rows };
}
