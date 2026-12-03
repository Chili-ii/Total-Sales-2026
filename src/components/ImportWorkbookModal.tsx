import { useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import { InvoiceRecord } from '../data/siamfeedData';
import { formatBaht } from '../utils/exportHelpers';
import {
  buildSheetPreview,
  ColumnMapping,
  convertRowsToInvoices,
  ParsedSheetPreview,
  readWorkbookFromBuffer,
} from '../utils/workbookImporter';

interface ImportWorkbookModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportSuccess: (invoices: InvoiceRecord[], fileName: string, sheetName: string) => void;
}

const MAPPING_FIELDS: { key: keyof ColumnMapping; label: string; required?: boolean }[] = [
  { key: 'invNumber', label: 'เลขที่บิล (INV.)', required: true },
  { key: 'customerName', label: 'ชื่อลูกค้า / ร้านค้า' },
  { key: 'totalAmount', label: 'ยอดบิล / ยอดรวม (฿)' },
  { key: 'paidAmount', label: 'ยอดโอน / ชำระแล้ว (฿)' },
  { key: 'outstandingAmount', label: 'ยอดค้างคงเหลือ (฿)' },
  { key: 'route', label: 'สายรถ' },
  { key: 'salesRep', label: 'พนักงานขาย (เซลล์)' },
  { key: 'issueDate', label: 'วันที่บิล' },
  { key: 'transferDate', label: 'วันที่โอน' },
  { key: 'dueDate', label: 'วันครบกำหนด' },
  { key: 'note', label: 'หมายเหตุ' },
];

export function ImportWorkbookModal({
  isOpen,
  onClose,
  onImportSuccess,
}: ImportWorkbookModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [workbook, setWorkbook] = useState<XLSX.WorkBook | null>(null);
  const [sheetNames, setSheetNames] = useState<string[]>([]);
  const [preview, setPreview] = useState<ParsedSheetPreview | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);

    try {
      const buffer = await file.arrayBuffer();
      const wb = readWorkbookFromBuffer(buffer);
      if (!wb.SheetNames.length) {
        setErrorMsg('ไม่พบชีตข้อมูลในไฟล์ที่เลือก');
        return;
      }
      const firstSheet = wb.SheetNames[0];
      const nextPreview = buildSheetPreview(wb, firstSheet);

      setFileName(file.name);
      setWorkbook(wb);
      setSheetNames(wb.SheetNames);
      setPreview(nextPreview);
    } catch {
      setErrorMsg('ไม่สามารถอ่านไฟล์ได้ กรุณาตรวจสอบว่าเป็นไฟล์ .xlsx, .xls หรือ .csv ที่ถูกต้อง');
    }
  };

  const handleSheetSelect = (sheetName: string) => {
    if (!workbook) return;
    setPreview(buildSheetPreview(workbook, sheetName));
  };

  const handleHeaderRowChange = (rowIdx: number) => {
    if (!workbook || !preview) return;
    setPreview(buildSheetPreview(workbook, preview.sheetName, rowIdx));
  };

  const handleMappingChange = (field: keyof ColumnMapping, colName: string) => {
    if (!preview) return;
    setPreview({
      ...preview,
      mapping: {
        ...preview.mapping,
        [field]: colName,
      },
    });
  };

  const convertedPreview = preview
    ? convertRowsToInvoices(preview.dataRows, preview.mapping)
    : [];

  const handleConfirmImport = () => {
    if (!preview || convertedPreview.length === 0) {
      setErrorMsg('ไม่พบแถวข้อมูลที่มีเลขที่ INV. หรือชื่อลูกค้า กรุณาตรวจสอบแถวหัวตารางและการจับคู่คอลัมน์');
      return;
    }
    onImportSuccess(convertedPreview, fileName, preview.sheetName);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-inverse-surface/40 flex items-center justify-center p-gutter-md overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="importWorkbookTitle"
    >
      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl max-w-4xl w-full p-gutter-xl shadow-lg flex flex-col gap-gutter-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-4 border-b border-outline-variant pb-3">
          <div>
            <h3 id="importWorkbookTitle" className="font-headline text-title-lg text-on-surface">
              นำเข้าไฟล์อ้างอิง &ldquo;บันทึกยอดโอน2026&rdquo; (.xlsx / .csv)
            </h3>
            <p className="font-body text-body-md text-on-surface-variant">
              อัปโหลดไฟล์ Excel หรือ CSV จากเครื่องเพื่อใช้เลขที่ INV. ยอดโอน และยอดค้างจริงของบริษัท
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="w-9 h-9 rounded-full bg-surface-container text-on-surface-variant hover:bg-surface-container-high inline-flex items-center justify-center shrink-0"
          >
            <span className="material-symbols-outlined text-title-md">close</span>
          </button>
        </div>

        {/* File Picker */}
        <div className="p-gutter-md rounded-lg border border-dashed border-primary bg-surface-container-low flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-full bg-primary-container text-on-primary-container inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">upload_file</span>
            </span>
            <div>
              <p className="font-body text-title-md text-on-surface">
                {fileName || 'ยังไม่ได้เลือกไฟล์ (รองรับ .xlsx, .xls, .csv)'}
              </p>
              <p className="font-label text-label-sm text-on-surface-variant">
                ข้อมูลถูกประมวลผลภายในเบราว์เซอร์ของคุณเท่านั้น
              </p>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-gutter-md py-gutter-sm rounded-full bg-primary text-on-primary hover:opacity-90 font-label text-label-md whitespace-nowrap"
          >
            {fileName ? 'เปลี่ยนไฟล์ใหม่' : 'เลือกไฟล์ บันทึกยอดโอน2026'}
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-lg bg-error-container text-on-error-container font-body text-body-md">
            {errorMsg}
          </div>
        )}

        {preview && (
          <>
            {/* Sheet & Header Row Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface-variant">
                  เลือกชีต (Sheet) ในไฟล์
                </span>
                <select
                  value={preview.sheetName}
                  onChange={(e) => handleSheetSelect(e.target.value)}
                  className="rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-on-surface font-body text-body-md focus:border-primary focus:outline-none"
                >
                  {sheetNames.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface-variant">
                  แถวที่เป็นหัวตาราง (Header Row)
                </span>
                <select
                  value={preview.headerRowIndex}
                  onChange={(e) => handleHeaderRowChange(Number(e.target.value))}
                  className="rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-on-surface font-body text-body-md focus:border-primary focus:outline-none"
                >
                  {preview.rawRows.slice(0, 10).map((r, idx) => (
                    <option key={idx} value={idx}>
                      แถวที่ {idx + 1}: {(r ?? []).filter(Boolean).slice(0, 4).join(' | ').slice(0, 50)}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Column Mapping */}
            <div className="p-gutter-md rounded-lg border border-outline-variant bg-surface-container-low flex flex-col gap-3">
              <p className="font-headline text-title-md text-on-surface">
                จับคู่คอลัมน์จากไฟล์ ({preview.headers.length} คอลัมน์ · พบ {convertedPreview.length} รายการ)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {MAPPING_FIELDS.map((field) => (
                  <label key={field.key} className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-on-surface-variant">
                      {field.label}
                      {field.required ? ' *' : ''}
                    </span>
                    <select
                      value={preview.mapping[field.key]}
                      onChange={(e) => handleMappingChange(field.key, e.target.value)}
                      className="rounded-lg border border-outline-variant bg-surface-container-lowest px-2.5 py-1.5 text-on-surface font-body text-body-md focus:border-primary focus:outline-none"
                    >
                      <option value="">-- ไม่ระบุ --</option>
                      {preview.headers.map((h) => (
                        <option key={h} value={h}>
                          {h}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
            </div>

            {/* Live Preview Table */}
            <div className="flex flex-col gap-2">
              <p className="font-label text-label-md text-on-surface-variant">
                ตัวอย่างข้อมูล 5 แถวแรกที่จะนำเข้า
              </p>
              <div className="w-full overflow-x-auto rounded-lg border border-outline-variant">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-surface-container-low border-b border-outline-variant">
                    <tr>
                      <th className="px-3 py-2 font-label text-label-sm text-on-surface-variant">เลขที่ INV.</th>
                      <th className="px-3 py-2 font-label text-label-sm text-on-surface-variant">ลูกค้า</th>
                      <th className="px-3 py-2 font-label text-label-sm text-on-surface-variant">สายรถ · เซลล์</th>
                      <th className="px-3 py-2 font-label text-label-sm text-on-surface-variant text-right">ยอดบิล</th>
                      <th className="px-3 py-2 font-label text-label-sm text-on-surface-variant text-right">ยอดโอนแล้ว</th>
                      <th className="px-3 py-2 font-label text-label-sm text-on-surface-variant text-right">ค้างชำระ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant text-body-md">
                    {convertedPreview.slice(0, 5).map((item) => (
                      <tr key={item.id}>
                        <td className="px-3 py-2 font-mono text-mono-md text-primary whitespace-nowrap">
                          {item.invNumber}
                        </td>
                        <td className="px-3 py-2 text-on-surface">{item.customerName}</td>
                        <td className="px-3 py-2 text-on-surface-variant whitespace-nowrap">
                          {item.route} · {item.salesRep}
                        </td>
                        <td className="px-3 py-2 text-right font-mono tabular-nums">
                          {formatBaht(item.totalAmount)}
                        </td>
                        <td className="px-3 py-2 text-right font-mono text-secondary tabular-nums">
                          {formatBaht(item.paidAmount)}
                        </td>
                        <td className="px-3 py-2 text-right font-mono text-error tabular-nums">
                          {formatBaht(Math.max(0, item.totalAmount - item.paidAmount))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-outline-variant">
          <button
            type="button"
            onClick={onClose}
            className="px-gutter-md py-gutter-sm rounded-full bg-surface-container text-on-surface-variant hover:bg-surface-container-high font-label text-label-md"
          >
            ยกเลิก
          </button>
          <button
            type="button"
            disabled={!preview || convertedPreview.length === 0}
            onClick={handleConfirmImport}
            className="px-gutter-lg py-gutter-sm rounded-full bg-secondary text-on-secondary hover:opacity-90 disabled:opacity-40 font-label text-label-md"
          >
            นำเข้าเลขที่ INV. ทั้งหมด ({convertedPreview.length} รายการ)
          </button>
        </div>
      </div>
    </div>
  );
}
