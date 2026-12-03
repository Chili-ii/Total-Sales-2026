import { useState } from 'react';
import { CloudSnapshot, InvoiceRecord } from '../data/siamfeedData';
import {
  buildInvoicesCsvRows,
  downloadCsvFile,
  downloadJsonBackup,
  formatBaht,
} from '../utils/exportHelpers';

interface ReportsCloudViewProps {
  snapshots: CloudSnapshot[];
  invoices: InvoiceRecord[];
  currentUserEmail: string | null;
  onCreateSnapshot: (note: string) => void;
  onOpenReceipt: (invoice: InvoiceRecord) => void;
  onShowToast: (message: string) => void;
}

export function ReportsCloudView({
  snapshots,
  invoices,
  currentUserEmail,
  onCreateSnapshot,
  onOpenReceipt,
  onShowToast,
}: ReportsCloudViewProps) {
  const [snapshotNote, setSnapshotNote] = useState('');

  const receiptInvoices = invoices.filter((inv) => Boolean(inv.receiptNo) || inv.paidAmount > 0);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const note = snapshotNote.trim() || 'สำรองข้อมูลด้วยตนเองจากแดชบอร์ด Total-Sales-2026';
    onCreateSnapshot(note);
    setSnapshotNote('');
  };

  const handleDownloadSnapshotJson = (snap: CloudSnapshot) => {
    downloadJsonBackup(`${snap.project}_${snap.version}.json`, {
      snapshot: snap,
      exportedAt: new Date().toISOString(),
      invoices,
    });
    onShowToast(`ดาวน์โหลดสำรองไฟล์ Snapshot ${snap.version} (.json) เรียบร้อยแล้ว`);
  };

  const handleDownloadFullCsv = () => {
    const { headers, rows } = buildInvoicesCsvRows(invoices);
    downloadCsvFile('Total-Sales-2026_Full-Ledger.csv', headers, rows);
    onShowToast('ส่งออกรายงานยอดขายและบิลทั้งหมดเป็น Excel / CSV เรียบร้อยแล้ว');
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Cloud Snapshot Creator */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-start justify-between gap-gutter-md">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-headline text-title-lg text-on-surface">
                คลังสำรองข้อมูลคลาวด์ (Total-Sales-2026)
              </h2>
              <span className="px-gutter-sm py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm">
                ซิงค์แล้ว
              </span>
            </div>
            <p className="font-body text-body-md text-on-surface-variant">
              ระบบจัดเก็บ Snapshot แยกเวอร์ชันแบบไม่เขียนทับไฟล์เดิม (Immutable Version History) ป้องกันข้อมูลสูญหาย
            </p>
          </div>

          <button
            type="button"
            onClick={handleDownloadFullCsv}
            className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-sm rounded-full bg-secondary-container text-on-secondary-container hover:opacity-90 font-label text-label-md whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">table_view</span>
            ดาวน์โหลดรายงานรวม Excel / CSV
          </button>
        </div>

        <form
          onSubmit={handleCreate}
          className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-end pt-gutter-sm border-t border-outline-variant"
        >
          <label className="md:col-span-8 flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant">
              หมายเหตุสำหรับ Snapshot เวอร์ชันใหม่ (ผู้บันทึก: {currentUserEmail ?? 'ผู้ดูแลระบบ'})
            </span>
            <input
              type="text"
              value={snapshotNote}
              onChange={(e) => setSnapshotNote(e.target.value)}
              placeholder="เช่น ปิดยอดขายรอบบ่าย สายรถรามอินทรา - ธนบุรี"
              className="rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-on-surface font-body text-body-md focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </label>
          <div className="md:col-span-4">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-gutter-lg py-2.5 rounded-full bg-primary text-on-primary hover:opacity-90 font-label text-label-lg whitespace-nowrap transition-opacity"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">cloud_upload</span>
              สร้าง Snapshot เวอร์ชันใหม่
            </button>
          </div>
        </form>
      </section>

      {/* Versioned Snapshot List */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
        <h2 className="font-headline text-title-lg text-on-surface">
          ประวัติเวอร์ชัน Snapshot แยกไฟล์ ({snapshots.length} เวอร์ชัน)
        </h2>

        <div className="w-full overflow-x-auto rounded-lg border border-outline-variant">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant whitespace-nowrap">
                  เวอร์ชัน Snapshot
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant whitespace-nowrap">
                  วัน-เวลาที่บันทึก
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant">
                  ผู้บันทึก &amp; หมายเหตุ
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant text-right whitespace-nowrap">
                  ยอดขายสะสม
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant text-right whitespace-nowrap">
                  ยอดค้าง ณ เวลานั้น
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant text-right whitespace-nowrap">
                  ไฟล์สำรอง
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {snapshots.map((snap, idx) => (
                <tr key={snap.id} className="hover:bg-surface-container-low transition-colors">
                  <td className="px-gutter-md py-gutter-sm whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-mono-md text-primary tabular-nums">{snap.version}</span>
                      {idx === 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm">
                          ล่าสุด
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-gutter-md py-gutter-sm font-mono text-mono-md text-on-surface-variant whitespace-nowrap tabular-nums">
                    {snap.createdAt}
                  </td>
                  <td className="px-gutter-md py-gutter-sm">
                    <p className="font-body text-body-md text-on-surface">{snap.note}</p>
                    <p className="font-label text-label-sm text-on-surface-variant">
                      โดย {snap.createdBy} · {snap.invoiceCount.toLocaleString('th-TH')} รายการบิล
                    </p>
                  </td>
                  <td className="px-gutter-md py-gutter-sm font-body text-body-md text-on-surface text-right tabular-nums whitespace-nowrap">
                    {formatBaht(snap.totalSales)}
                  </td>
                  <td className="px-gutter-md py-gutter-sm font-body text-body-md text-error text-right tabular-nums whitespace-nowrap">
                    {formatBaht(snap.totalOutstanding)}
                  </td>
                  <td className="px-gutter-md py-gutter-sm text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleDownloadSnapshotJson(snap)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-surface-container-high text-on-surface hover:bg-primary-container hover:text-on-primary-container font-label text-label-sm transition-colors"
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">download</span>
                      JSON
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Issued Receipts Archive */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-headline text-title-lg text-on-surface">
              คลังใบเสร็จรับเงิน &amp; ประวัติการรับชำระ ({receiptInvoices.length} รายการ)
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              เปิดดูและสั่งพิมพ์ใบเสร็จรับเงินสำหรับบิลที่มีการชำระเงินแล้ว
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
          {receiptInvoices.map((inv) => (
            <article
              key={inv.id}
              className="rounded-lg border border-outline-variant bg-surface-container-low p-gutter-md flex flex-col justify-between gap-gutter-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-mono-md text-secondary tabular-nums">
                    {inv.receiptNo ?? `รับชำระบางส่วน (${inv.invNumber})`}
                  </p>
                  <p className="font-body text-title-md text-on-surface mt-0.5">{inv.customerName}</p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm shrink-0">
                  {inv.status === 'paid' ? 'ชำระครบ' : 'ชำระบางส่วน'}
                </span>
              </div>

              <div className="text-label-md text-on-surface-variant flex flex-col gap-0.5">
                <p>อ้างอิงบิล: <span className="font-mono text-on-surface">{inv.invNumber}</span> · สาย {inv.route}</p>
                <p>ยอดรับชำระแล้ว: <span className="font-headline text-secondary tabular-nums">{formatBaht(inv.paidAmount)}</span></p>
              </div>

              <button
                type="button"
                onClick={() => onOpenReceipt(inv)}
                className="w-full inline-flex items-center justify-center gap-1.5 px-gutter-md py-gutter-xs rounded-full bg-surface-container-lowest border border-outline-variant hover:border-primary text-on-surface font-label text-label-md transition-colors"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">print</span>
                เปิดดู / พิมพ์ใบเสร็จ
              </button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
