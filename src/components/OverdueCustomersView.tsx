import { useMemo, useState } from 'react';
import {
  CustomerGrade,
  InvoiceRecord,
  InvoiceStatus,
  ROUTE_OPTIONS,
  SALES_OPTIONS,
} from '../data/siamfeedData';
import { buildInvoicesCsvRows, downloadCsvFile, formatBaht } from '../utils/exportHelpers';

export interface ImportedSourceMeta {
  fileName: string;
  sheetName: string;
  importedAt: string;
}

interface OverdueCustomersViewProps {
  invoices: InvoiceRecord[];
  importedSource: ImportedSourceMeta | null;
  initialGradeFilter?: CustomerGrade | 'all';
  initialSalesFilter?: string;
  onOpenPayment: (invoice: InvoiceRecord) => void;
  onOpenReceipt: (invoice: InvoiceRecord) => void;
  onOpenNewInvoice: () => void;
  onOpenImportModal: () => void;
  onResetSampleData: () => void;
  onShowToast: (message: string) => void;
}

export function OverdueCustomersView({
  invoices,
  importedSource,
  initialGradeFilter = 'all',
  initialSalesFilter = 'all',
  onOpenPayment,
  onOpenReceipt,
  onOpenNewInvoice,
  onOpenImportModal,
  onResetSampleData,
  onShowToast,
}: OverdueCustomersViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | InvoiceStatus>('all');
  const [gradeFilter, setGradeFilter] = useState<'all' | CustomerGrade>(initialGradeFilter);
  const [routeFilter, setRouteFilter] = useState('all');
  const [salesFilter, setSalesFilter] = useState(initialSalesFilter);

  const dynamicRouteOptions = useMemo(() => {
    const map = new Map<string, string>();
    ROUTE_OPTIONS.forEach((opt) => map.set(opt.value, opt.label));
    invoices.forEach((inv) => {
      if (inv.route && !map.has(inv.route)) {
        map.set(inv.route, `สายรถ ${inv.route}`);
      }
    });
    return Array.from(map.entries()).map(([value, label]) => ({ value, label }));
  }, [invoices]);

  const dynamicSalesOptions = useMemo(() => {
    const map = new Map<string, string>();
    SALES_OPTIONS.forEach((opt) => map.set(opt.value, opt.label));
    invoices.forEach((inv) => {
      if (inv.salesRep && !map.has(inv.salesRep)) {
        map.set(inv.salesRep, inv.salesRep);
      }
    });
    return Array.from(map.entries()).map(([value, label]) => ({ value, label }));
  }, [invoices]);

  const summaryStats = useMemo(() => {
    let overdueCount = 0;
    let dueSoonCount = 0;
    let paidCount = 0;
    let totalOutstanding = 0;

    invoices.forEach((inv) => {
      const rem = Math.max(0, inv.totalAmount - inv.paidAmount);
      totalOutstanding += rem;
      if (inv.status === 'overdue') overdueCount += 1;
      else if (inv.status === 'due_soon') dueSoonCount += 1;
      else paidCount += 1;
    });

    return { overdueCount, dueSoonCount, paidCount, totalOutstanding };
  }, [invoices]);

  const filteredInvoices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (statusFilter !== 'all' && inv.status !== statusFilter) return false;
      if (gradeFilter !== 'all' && inv.grade !== gradeFilter) return false;
      if (routeFilter !== 'all' && inv.route !== routeFilter) return false;
      if (salesFilter !== 'all' && inv.salesRep !== salesFilter) return false;
      if (q) {
        const hay = `${inv.invNumber} ${inv.customerName} ${inv.route} ${inv.salesRep} ${inv.taxId}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [invoices, searchQuery, statusFilter, gradeFilter, routeFilter, salesFilter]);

  const handleExportInvoicesCsv = () => {
    const { headers, rows } = buildInvoicesCsvRows(filteredInvoices);
    downloadCsvFile('siamfeed_invoices_2026.csv', headers, rows);
    onShowToast(`ส่งออกรายการบิล INV. จำนวน ${filteredInvoices.length} รายการเป็นไฟล์ CSV เรียบร้อยแล้ว`);
  };

  const resetAllFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setGradeFilter('all');
    setRouteFilter('all');
    setSalesFilter('all');
  };

  const getStatusBadge = (status: InvoiceStatus) => {
    if (status === 'overdue') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container font-label text-label-sm whitespace-nowrap">
          เกินกำหนด
        </span>
      );
    }
    if (status === 'due_soon') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm whitespace-nowrap">
          ใกล้ครบกำหนด
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm whitespace-nowrap">
        ชำระแล้ว
      </span>
    );
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Reference Source Banner */}
      <section
        className={`rounded-lg border p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md ${
          importedSource
            ? 'bg-secondary-container/35 border-secondary-container'
            : 'bg-tertiary-container/45 border-tertiary-container'
        }`}
      >
        <div className="flex items-start gap-3">
          <span
            className={`material-symbols-outlined text-title-lg mt-0.5 shrink-0 ${
              importedSource ? 'text-secondary' : 'text-tertiary'
            }`}
            aria-hidden="true"
          >
            {importedSource ? 'verified' : 'upload_file'}
          </span>
          <div>
            {importedSource ? (
              <>
                <p className="font-headline text-title-md text-on-surface">
                  กำลังแสดงเลขที่ INV. อ้างอิงจากไฟล์: {importedSource.fileName} (ชีต {importedSource.sheetName})
                </p>
                <p className="font-body text-body-md text-on-surface-variant">
                  นำเข้าเมื่อ {importedSource.importedAt} · จำนวน {invoices.length.toLocaleString('th-TH')} รายการ
                </p>
              </>
            ) : (
              <>
                <p className="font-headline text-title-md text-on-surface">
                  กำลังแสดงข้อมูลตัวอย่าง — ยังไม่ได้นำเข้าไฟล์ &ldquo;บันทึกยอดโอน2026&rdquo;
                </p>
                <p className="font-body text-body-md text-on-surface-variant">
                  นำเข้าไฟล์ Excel (.xlsx / .xls) หรือ CSV จากไฟล์ &ldquo;บันทึกยอดโอน2026&rdquo; เพื่อแสดงเลขที่ INV. จริงทั้งหมดทันที
                </p>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {importedSource && (
            <button
              type="button"
              onClick={onResetSampleData}
              className="px-gutter-md py-gutter-xs rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:text-on-surface font-label text-label-md whitespace-nowrap"
            >
              รีเซ็ตข้อมูลเริ่มต้น
            </button>
          )}
          <button
            type="button"
            onClick={onOpenImportModal}
            className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-sm rounded-full bg-primary text-on-primary hover:opacity-90 font-label text-label-md whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">upload_file</span>
            {importedSource ? 'อัปเดตไฟล์ บันทึกยอดโอน2026' : 'นำเข้าไฟล์ บันทึกยอดโอน2026 (.xlsx / .csv)'}
          </button>
        </div>
      </section>

      {/* Top Summary Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md">
        <article className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-md shadow-sm flex items-center justify-between gap-3">
          <div>
            <p className="font-label text-label-md text-on-surface-variant">บิลเกินกำหนด (ต้องทวงถาม)</p>
            <p className="font-headline text-headline-md text-error tabular-nums">{summaryStats.overdueCount} บิล</p>
          </div>
          <span className="w-10 h-10 rounded-full bg-error-container text-on-error-container inline-flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">warning</span>
          </span>
        </article>

        <article className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-md shadow-sm flex items-center justify-between gap-3">
          <div>
            <p className="font-label text-label-md text-on-surface-variant">ใกล้ครบกำหนด (1–10 วัน)</p>
            <p className="font-headline text-headline-md text-tertiary tabular-nums">{summaryStats.dueSoonCount} บิล</p>
          </div>
          <span className="w-10 h-10 rounded-full bg-tertiary-container text-on-tertiary-container inline-flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">schedule</span>
          </span>
        </article>

        <article className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-md shadow-sm flex items-center justify-between gap-3">
          <div>
            <p className="font-label text-label-md text-on-surface-variant">ยอดค้างคงเหลือในทะเบียน</p>
            <p className="font-headline text-headline-md text-on-surface tabular-nums">
              {formatBaht(summaryStats.totalOutstanding)}
            </p>
          </div>
          <span className="w-10 h-10 rounded-full bg-primary-container text-on-primary-container inline-flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">account_balance_wallet</span>
          </span>
        </article>

        <article className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-md shadow-sm flex items-center justify-between gap-3">
          <div>
            <p className="font-label text-label-md text-on-surface-variant">บิลปิดยอด &amp; ออกใบเสร็จแล้ว</p>
            <p className="font-headline text-headline-md text-secondary tabular-nums">{summaryStats.paidCount} บิล</p>
          </div>
          <span className="w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container inline-flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">task_alt</span>
          </span>
        </article>
      </section>

      {/* Filter & Actions Bar */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div role="tablist" aria-label="กรองตามสถานะบิล" className="inline-flex flex-wrap items-center gap-gutter-xs p-gutter-xs rounded-full bg-surface-container border border-outline-variant">
            {(
              [
                { id: 'all', label: `ทั้งหมด (${invoices.length})` },
                { id: 'overdue', label: `เกินกำหนด (${summaryStats.overdueCount})` },
                { id: 'due_soon', label: `ใกล้ครบกำหนด (${summaryStats.dueSoonCount})` },
                { id: 'paid', label: `ชำระแล้ว (${summaryStats.paidCount})` },
              ] as const
            ).map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-md whitespace-nowrap transition-colors duration-state-change ${
                    active
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'text-on-surface-variant hover:bg-surface-container-high'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={onOpenImportModal}
              className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-sm rounded-full bg-tertiary-container text-on-tertiary-container hover:opacity-90 font-label text-label-md whitespace-nowrap transition-opacity"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">upload_file</span>
              นำเข้า Excel / CSV
            </button>
            <button
              type="button"
              onClick={handleExportInvoicesCsv}
              className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-sm rounded-full bg-secondary-container text-on-secondary-container hover:opacity-90 font-label text-label-md whitespace-nowrap transition-opacity"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">download</span>
              ส่งออกรายการ INV. (CSV)
            </button>
            <button
              type="button"
              onClick={onOpenNewInvoice}
              className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-sm rounded-full bg-primary text-on-primary hover:opacity-90 font-label text-label-md whitespace-nowrap transition-opacity"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">add_circle</span>
              บันทึกบิลขาย / INV. ใหม่
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md pt-gutter-sm border-t border-outline-variant">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant">ค้นหาเลขที่ INV. / ชื่อร้านค้า</span>
            <div className="relative">
              <span className="material-symbols-outlined text-title-md text-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true">
                search
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="เช่น INV-2026-11042 หรือ เจ๊พร"
                className="w-full rounded-lg border border-outline-variant bg-surface-container-low pl-9 pr-3 py-2 text-on-surface font-body text-body-md focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant">เกรดลูกหนี้</span>
            <select
              value={gradeFilter}
              onChange={(e) => setGradeFilter(e.target.value as 'all' | CustomerGrade)}
              className="rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-on-surface font-body text-body-md focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="all">ทุกเกรด (A / B / C)</option>
              <option value="C">เกรด C: เกินกำหนด / เสี่ยง</option>
              <option value="B">เกรด B: เครดิตปานกลาง</option>
              <option value="A">เกรด A: เครดิตดี</option>
            </select>
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant">สายรถ (เขตการขาย)</span>
            <select
              value={routeFilter}
              onChange={(e) => setRouteFilter(e.target.value)}
              className="rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-on-surface font-body text-body-md focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {dynamicRouteOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant">พนักงานขาย</span>
            <select
              value={salesFilter}
              onChange={(e) => setSalesFilter(e.target.value)}
              className="rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-on-surface font-body text-body-md focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {dynamicSalesOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {/* Invoices Table */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-headline text-title-lg text-on-surface">
              ทะเบียนลูกหนี้และสถานะบิล INV. ({filteredInvoices.length} รายการ)
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              กด &ldquo;รับชำระเงิน&rdquo; เพื่ออัปเดตยอดค้างและสร้างเลขที่ใบเสร็จอัตโนมัติ หรือกด &ldquo;ใบเสร็จ / ดูบิล&rdquo; เพื่อพิมพ์เอกสาร
            </p>
          </div>
        </div>

        {filteredInvoices.length === 0 ? (
          <div className="py-12 px-4 text-center rounded-lg border border-dashed border-outline-variant bg-surface-container-low flex flex-col items-center gap-3">
            <span className="material-symbols-outlined text-4xl text-outline" aria-hidden="true">
              receipt_long
            </span>
            <p className="font-headline text-title-md text-on-surface">ไม่พบรายการบิล INV. ตามเงื่อนไขที่เลือก</p>
            <p className="font-body text-body-md text-on-surface-variant">
              ลองล้างตัวกรองหรือค้นหาด้วยเลขที่บิลและชื่อร้านค้าอื่น
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="px-gutter-md py-gutter-sm rounded-full bg-primary text-on-primary font-label text-label-md hover:opacity-90"
            >
              ล้างตัวกรองทั้งหมด
            </button>
          </div>
        ) : (
          <div className="w-full overflow-x-auto rounded-lg border border-outline-variant">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container-low border-b border-outline-variant">
                <tr>
                  <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant whitespace-nowrap">
                    เลขที่ INV.
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant">
                    ชื่อร้านค้า / ลูกค้า
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant whitespace-nowrap">
                    สายรถ · เซลล์
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant whitespace-nowrap">
                    ครบกำหนด (เครดิต)
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant text-right whitespace-nowrap">
                    ยอดรวม (฿)
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant text-right whitespace-nowrap">
                    คงเหลือค้าง (฿)
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant whitespace-nowrap">
                    สถานะ · เกรด
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant text-right whitespace-nowrap">
                    จัดการ
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {filteredInvoices.map((inv) => {
                  const remaining = Math.max(0, inv.totalAmount - inv.paidAmount);
                  return (
                    <tr key={inv.id} className="hover:bg-surface-container-low transition-colors duration-state-change">
                      <td className="px-gutter-md py-gutter-sm font-mono text-mono-md text-primary whitespace-nowrap tabular-nums">
                        {inv.invNumber}
                      </td>
                      <td className="px-gutter-md py-gutter-sm">
                        <p className="font-body text-body-md text-on-surface font-medium">{inv.customerName}</p>
                        <p className="font-label text-label-sm text-on-surface-variant tabular-nums">
                          เลขผู้เสียภาษี {inv.taxId}
                          {inv.note ? ` · ${inv.note}` : ''}
                        </p>
                      </td>
                      <td className="px-gutter-md py-gutter-sm whitespace-nowrap">
                        <p className="font-body text-body-md text-on-surface">สาย {inv.route}</p>
                        <p className="font-label text-label-sm text-on-surface-variant">เซลล์: {inv.salesRep}</p>
                      </td>
                      <td className="px-gutter-md py-gutter-sm whitespace-nowrap">
                        <p className="font-mono text-mono-md text-on-surface tabular-nums">{inv.dueDate}</p>
                        <p className="font-label text-label-sm text-on-surface-variant tabular-nums">
                          เครดิต {inv.creditDays} วัน
                        </p>
                      </td>
                      <td className="px-gutter-md py-gutter-sm font-body text-body-md text-on-surface text-right tabular-nums whitespace-nowrap">
                        {formatBaht(inv.totalAmount)}
                      </td>
                      <td className={`px-gutter-md py-gutter-sm font-headline text-title-md text-right tabular-nums whitespace-nowrap ${
                        remaining > 0 ? 'text-error' : 'text-secondary'
                      }`}>
                        {formatBaht(remaining)}
                      </td>
                      <td className="px-gutter-md py-gutter-sm whitespace-nowrap">
                        <div className="flex flex-col items-start gap-1">
                          {getStatusBadge(inv.status)}
                          <span className="font-label text-label-sm text-on-surface-variant">
                            ลูกค้าเกรด {inv.grade}
                          </span>
                        </div>
                      </td>
                      <td className="px-gutter-md py-gutter-sm text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {remaining > 0 && (
                            <button
                              type="button"
                              onClick={() => onOpenPayment(inv)}
                              className="px-3 py-1.5 rounded-full bg-secondary text-on-secondary hover:opacity-90 font-label text-label-sm whitespace-nowrap transition-opacity"
                            >
                              รับชำระเงิน
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onOpenReceipt(inv)}
                            className="px-3 py-1.5 rounded-full bg-surface-container-high text-on-surface hover:bg-primary-container hover:text-on-primary-container font-label text-label-sm whitespace-nowrap transition-colors"
                          >
                            {inv.receiptNo ? 'พิมพ์ใบเสร็จ' : 'ดูบิล INV.'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
