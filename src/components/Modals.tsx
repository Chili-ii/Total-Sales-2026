import { useEffect, useState } from 'react';
import {
  CustomerGrade,
  InvoiceRecord,
  ROUTE_OPTIONS,
  SALES_OPTIONS,
} from '../data/siamfeedData';
import { formatBaht } from '../utils/exportHelpers';
import { BrandLogo } from './BrandLogo';

/* ---------------- Gmail Auth Modal ---------------- */
interface AuthModalProps {
  isOpen: boolean;
  currentEmail: string | null;
  onClose: () => void;
  onSignIn: (email: string) => void;
  onSignOut: () => void;
}

export function AuthModal({
  isOpen,
  currentEmail,
  onClose,
  onSignIn,
  onSignOut,
}: AuthModalProps) {
  const [emailInput, setEmailInput] = useState(currentEmail ?? 'siamfeed.sales@gmail.com');

  useEffect(() => {
    if (currentEmail) setEmailInput(currentEmail);
  }, [currentEmail]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = emailInput.trim() || 'siamfeed.sales@gmail.com';
    onSignIn(cleaned);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-inverse-surface/40 flex items-center justify-center p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="authModalTitle"
    >
      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl max-w-md w-full p-gutter-xl shadow-lg flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-gutter-sm">
            <BrandLogo
              className="w-10 h-10 rounded-full object-cover border border-primary-container shrink-0"
              alt="โลโก้ ไก่นำโชค"
            />
            <div>
              <h3 id="authModalTitle" className="font-headline text-title-lg text-on-surface">
                เข้าสู่ระบบด้วย Gmail
              </h3>
              <p className="font-label text-label-sm text-on-surface-variant">
                Cloud Project: Total-Sales-2026
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="w-9 h-9 rounded-full bg-surface-container text-on-surface-variant hover:bg-surface-container-high inline-flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-title-md">close</span>
          </button>
        </div>

        <p className="font-body text-body-md text-on-surface-variant">
          เชื่อมต่อบัญชี Gmail เพื่อซิงค์และสำรองข้อมูลแบบเรียลไทม์ไปยัง{' '}
          <span className="font-mono text-mono-md text-primary">Total-Sales-2026</span>
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">
              อีเมล Gmail สำหรับเข้าใช้งาน
            </span>
            <input
              type="email"
              required
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              className="rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-on-surface font-body text-body-md focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </label>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-primary text-on-primary hover:opacity-90 transition-opacity duration-state-change"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">login</span>
            <span className="font-label text-label-lg">ยืนยันเข้าสู่ระบบ Google / Gmail</span>
          </button>

          {currentEmail && (
            <button
              type="button"
              onClick={onSignOut}
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-xs rounded-full bg-surface-container text-error hover:bg-error-container transition-colors font-label text-label-md"
            >
              ออกจากระบบ ({currentEmail})
            </button>
          )}
        </form>
      </div>
    </div>
  );
}

/* ---------------- Record Payment Modal ---------------- */
interface PaymentModalProps {
  invoice: InvoiceRecord | null;
  onClose: () => void;
  onConfirmPayment: (invoiceId: string, payAmount: number, paymentNote: string) => void;
}

export function PaymentModal({ invoice, onClose, onConfirmPayment }: PaymentModalProps) {
  const remaining = invoice ? Math.max(0, invoice.totalAmount - invoice.paidAmount) : 0;
  const [amount, setAmount] = useState(remaining);
  const [note, setNote] = useState('โอนชำระผ่านบัญชีบริษัท กสิกรไทย');

  useEffect(() => {
    if (invoice) {
      setAmount(Math.max(0, invoice.totalAmount - invoice.paidAmount));
      setNote('โอนชำระผ่านบัญชีบริษัท กสิกรไทย');
    }
  }, [invoice]);

  if (!invoice) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validAmount = Math.min(remaining, Math.max(1, Number(amount) || 0));
    onConfirmPayment(invoice.id, validAmount, note.trim());
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-inverse-surface/40 flex items-center justify-center p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="paymentModalTitle"
    >
      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl max-w-md w-full p-gutter-xl shadow-lg flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <div>
            <h3 id="paymentModalTitle" className="font-headline text-title-lg text-on-surface">
              บันทึกรับชำระเงินบิล INV.
            </h3>
            <p className="font-mono text-mono-md text-primary">{invoice.invNumber}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="w-9 h-9 rounded-full bg-surface-container text-on-surface-variant hover:bg-surface-container-high inline-flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-title-md">close</span>
          </button>
        </div>

        <div className="p-gutter-sm rounded-lg bg-surface-container-low border border-outline-variant text-body-md flex flex-col gap-1">
          <p className="font-medium text-on-surface">{invoice.customerName}</p>
          <p className="text-on-surface-variant">
            ยอดค้างคงเหลือ:{' '}
            <span className="font-headline text-error tabular-nums">{formatBaht(remaining)}</span>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">จำนวนเงินที่รับชำระ (บาท)</span>
            <input
              type="number"
              min={1}
              max={remaining}
              required
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-on-surface font-mono text-mono-md tabular-nums focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">ช่องทาง / หมายเหตุการชำระ</span>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-on-surface font-body text-body-md focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </label>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-md py-gutter-sm rounded-full bg-surface-container text-on-surface-variant hover:bg-surface-container-high font-label text-label-md"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="px-gutter-lg py-gutter-sm rounded-full bg-secondary text-on-secondary hover:opacity-90 font-label text-label-md"
            >
              ยืนยันรับชำระเงิน &amp; ออกใบเสร็จ
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ---------------- New Invoice Modal ---------------- */
interface NewInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateInvoice: (payload: {
    customerName: string;
    taxId: string;
    route: string;
    salesRep: string;
    creditDays: number;
    grade: CustomerGrade;
    totalAmount: number;
    paidNow: boolean;
  }) => void;
}

export function NewInvoiceModal({ isOpen, onClose, onCreateInvoice }: NewInvoiceModalProps) {
  const [customerName, setCustomerName] = useState('');
  const [taxId, setTaxId] = useState('0105564012345');
  const [route, setRoute] = useState('รามอินทรา');
  const [salesRep, setSalesRep] = useState('จันทร์จิรา');
  const [creditDays, setCreditDays] = useState(10);
  const [grade, setGrade] = useState<CustomerGrade>('A');
  const [totalAmount, setTotalAmount] = useState(125000);
  const [paidNow, setPaidNow] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) return;
    onCreateInvoice({
      customerName: customerName.trim(),
      taxId: taxId.trim() || '0105564012345',
      route,
      salesRep,
      creditDays: Number(creditDays) || 0,
      grade,
      totalAmount: Math.max(1000, Number(totalAmount) || 0),
      paidNow,
    });
    setCustomerName('');
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-inverse-surface/40 flex items-center justify-center p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="newInvoiceModalTitle"
    >
      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl max-w-lg w-full p-gutter-xl shadow-lg flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h3 id="newInvoiceModalTitle" className="font-headline text-title-lg text-on-surface">
            บันทึกบิลขายใหม่ (ออกเลข INV. อัตโนมัติ)
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="w-9 h-9 rounded-full bg-surface-container text-on-surface-variant hover:bg-surface-container-high inline-flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-title-md">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <label className="sm:col-span-2 flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">ชื่อร้านค้า / บริษัทลูกค้า</span>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="เช่น ร้านไก่สดโชคทวี ตลาดไทย"
              className="rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-on-surface font-body text-body-md focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">สายรถ (เขตการขาย)</span>
            <select
              value={route}
              onChange={(e) => setRoute(e.target.value)}
              className="rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-on-surface font-body text-body-md focus:border-primary focus:outline-none"
            >
              {ROUTE_OPTIONS.filter((r) => r.value !== 'all').map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">พนักงานขายผู้ดูแล</span>
            <select
              value={salesRep}
              onChange={(e) => setSalesRep(e.target.value)}
              className="rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-on-surface font-body text-body-md focus:border-primary focus:outline-none"
            >
              {SALES_OPTIONS.filter((s) => s.value !== 'all').map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">จำนวนเงินรวมสุทธิ (บาท)</span>
            <input
              type="number"
              min={1000}
              required
              value={totalAmount}
              onChange={(e) => setTotalAmount(Number(e.target.value))}
              className="rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-on-surface font-mono text-mono-md tabular-nums focus:border-primary focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">เครดิต (วัน) &amp; เกรด</span>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={0}
                max={60}
                value={creditDays}
                onChange={(e) => setCreditDays(Number(e.target.value))}
                className="rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-on-surface font-mono text-mono-md tabular-nums focus:border-primary focus:outline-none"
              />
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value as CustomerGrade)}
                className="rounded-lg border border-outline-variant bg-surface-container-low px-2 py-2 text-on-surface font-body text-body-md focus:border-primary focus:outline-none"
              >
                <option value="A">เกรด A</option>
                <option value="B">เกรด B</option>
                <option value="C">เกรด C</option>
              </select>
            </div>
          </label>

          <label className="sm:col-span-2 flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">เลขประจำตัวผู้เสียภาษี</span>
            <input
              type="text"
              value={taxId}
              onChange={(e) => setTaxId(e.target.value)}
              className="rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-on-surface font-mono text-mono-md focus:border-primary focus:outline-none"
            />
          </label>

          <label className="sm:col-span-2 inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={paidNow}
              onChange={(e) => setPaidNow(e.target.checked)}
              className="rounded border-outline-variant text-primary focus:ring-primary"
            />
            <span className="font-body text-body-md text-on-surface">
              ชำระเงินสดทันที (ปิดบิลและออกใบเสร็จอัตโนมัติ)
            </span>
          </label>

          <div className="sm:col-span-2 flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-md py-gutter-sm rounded-full bg-surface-container text-on-surface-variant hover:bg-surface-container-high font-label text-label-md"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="px-gutter-lg py-gutter-sm rounded-full bg-primary text-on-primary hover:opacity-90 font-label text-label-md"
            >
              บันทึกบิล INV. เข้าระบบ
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ---------------- Receipt / Invoice Preview Modal ---------------- */
interface ReceiptPreviewModalProps {
  invoice: InvoiceRecord | null;
  onClose: () => void;
}

export function ReceiptPreviewModal({ invoice, onClose }: ReceiptPreviewModalProps) {
  if (!invoice) return null;

  const remaining = Math.max(0, invoice.totalAmount - invoice.paidAmount);
  const netBeforeVat = Math.round(invoice.totalAmount / 1.07);
  const vatAmount = invoice.totalAmount - netBeforeVat;

  return (
    <div
      className="fixed inset-0 z-50 bg-inverse-surface/40 flex items-center justify-center p-gutter-md overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receiptTitle"
    >
      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl max-w-2xl w-full p-gutter-xl shadow-lg flex flex-col gap-gutter-md">
        <div className="no-print flex items-center justify-between border-b border-outline-variant pb-3">
          <h3 id="receiptTitle" className="font-headline text-title-lg text-on-surface">
            {invoice.receiptNo ? 'ใบเสร็จรับเงิน / ใบกำกับภาษีอย่างย่อ' : 'ใบแจ้งหนี้ / ใบวางบิล (INV.)'}
          </h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-primary text-on-primary hover:opacity-90 font-label text-label-md"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">print</span>
              สั่งพิมพ์ / PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="ปิดหน้าต่าง"
              className="w-9 h-9 rounded-full bg-surface-container text-on-surface-variant hover:bg-surface-container-high inline-flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-title-md">close</span>
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="p-gutter-md rounded-lg border border-outline-variant bg-surface-bright flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-outline-variant pb-4">
            <div className="flex items-center gap-3">
              <BrandLogo className="w-12 h-12 rounded-full object-cover border border-primary-container" />
              <div>
                <p className="font-headline text-title-lg text-on-surface">
                  บริษัท สยามฟีดแอนด์ฟู้ด จำกัด (ไก่นำโชค)
                </p>
                <p className="font-body text-label-md text-on-surface-variant">
                  99/8 ถ.รามอินทรา เขตมีนบุรี กรุงเทพมหานคร 10510 · โทร. 02-517-8900
                </p>
                <p className="font-mono text-label-sm text-on-surface-variant">
                  เลขประจำตัวผู้เสียภาษี 0105548009112
                </p>
              </div>
            </div>

            <div className="text-right">
              <p className="font-headline text-title-md text-primary">
                {invoice.receiptNo ? 'ใบเสร็จรับเงิน' : 'ใบแจ้งหนี้ (INVOICE)'}
              </p>
              <p className="font-mono text-mono-md text-on-surface tabular-nums">
                {invoice.receiptNo ?? invoice.invNumber}
              </p>
              <p className="font-label text-label-sm text-on-surface-variant tabular-nums">
                อ้างอิง INV: {invoice.invNumber}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-body-md">
            <div>
              <p className="font-label text-label-sm text-on-surface-variant">ลูกค้า / ผู้รับสินค้า</p>
              <p className="font-medium text-on-surface">{invoice.customerName}</p>
              <p className="font-mono text-label-sm text-on-surface-variant">
                Tax ID: {invoice.taxId}
              </p>
            </div>
            <div className="sm:text-right">
              <p className="font-label text-label-sm text-on-surface-variant">รายละเอียดสายรถและวันที่</p>
              <p className="text-on-surface">
                สายรถ: {invoice.route} · เซลล์: {invoice.salesRep}
              </p>
              <p className="font-mono text-label-sm text-on-surface-variant tabular-nums">
                ออกบิล: {invoice.issueDate} · ครบกำหนด: {invoice.dueDate}
              </p>
            </div>
          </div>

          <table className="w-full text-left border-collapse border border-outline-variant rounded-md overflow-hidden">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                <th className="px-3 py-2 font-label text-label-md text-on-surface-variant">รายการสินค้า</th>
                <th className="px-3 py-2 font-label text-label-md text-on-surface-variant text-right">จำนวนเงิน</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant text-body-md">
              <tr>
                <td className="px-3 py-2 text-on-surface">
                  ผลิตภัณฑ์เนื้อไก่สด / ชิ้นส่วนไก่นำโชค &amp; อาหารสัตว์ (ตามใบส่งของ {invoice.invNumber})
                </td>
                <td className="px-3 py-2 text-right font-mono tabular-nums">
                  {formatBaht(netBeforeVat)}
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2 text-on-surface-variant">ภาษีมูลค่าเพิ่ม (VAT 7%)</td>
                <td className="px-3 py-2 text-right font-mono tabular-nums text-on-surface-variant">
                  {formatBaht(vatAmount)}
                </td>
              </tr>
              <tr className="bg-surface-container-low font-semibold">
                <td className="px-3 py-2 text-on-surface">ยอดรวมสุทธิทั้งสิ้น</td>
                <td className="px-3 py-2 text-right font-headline text-on-surface tabular-nums">
                  {formatBaht(invoice.totalAmount)}
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2 text-secondary">ยอดรับชำระแล้ว</td>
                <td className="px-3 py-2 text-right font-mono text-secondary tabular-nums">
                  {formatBaht(invoice.paidAmount)}
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2 text-error">ยอดค้างชำระคงเหลือ</td>
                <td className="px-3 py-2 text-right font-headline text-error tabular-nums">
                  {formatBaht(remaining)}
                </td>
              </tr>
            </tbody>
          </table>

          <div className="flex items-center justify-between text-label-sm text-on-surface-variant pt-2">
            <span>สำรองข้อมูลบนระบบ Total-Sales-2026 เรียบร้อยแล้ว</span>
            <span>ผู้รับเงิน / พนักงานขาย: {invoice.salesRep}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Gmail Report Composer Modal ---------------- */
interface GmailReportModalProps {
  isOpen: boolean;
  recipientDefault: string;
  summaryText: string;
  onClose: () => void;
  onSent: (recipient: string) => void;
}

export function GmailReportModal({
  isOpen,
  recipientDefault,
  summaryText,
  onClose,
  onSent,
}: GmailReportModalProps) {
  const [recipient, setRecipient] = useState(recipientDefault);
  const [subject, setSubject] = useState('สรุปยอดขายและยอดค้างประจำวัน — บริษัท สยามฟีดแอนด์ฟู้ด จำกัด (Total-Sales-2026)');
  const [body, setBody] = useState(summaryText);

  useEffect(() => {
    setBody(summaryText);
  }, [summaryText]);

  useEffect(() => {
    setRecipient(recipientDefault);
  }, [recipientDefault]);

  if (!isOpen) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    onSent(recipient.trim() || 'management@siamfeedfood.co.th');
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-inverse-surface/40 flex items-center justify-center p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gmailReportTitle"
    >
      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl max-w-lg w-full p-gutter-xl shadow-lg flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-full bg-tertiary-container text-on-tertiary-container inline-flex items-center justify-center">
              <span className="material-symbols-outlined text-title-md">forward_to_inbox</span>
            </span>
            <div>
              <h3 id="gmailReportTitle" className="font-headline text-title-lg text-on-surface">
                ส่งสรุปรายงานทาง Gmail
              </h3>
              <p className="font-label text-label-sm text-on-surface-variant">
                ดึงตัวเลขเรียลไทม์จาก Total-Sales-2026
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="w-9 h-9 rounded-full bg-surface-container text-on-surface-variant hover:bg-surface-container-high inline-flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-title-md">close</span>
          </button>
        </div>

        <form onSubmit={handleSend} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">อีเมลผู้รับ</span>
            <input
              type="email"
              required
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              className="rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-on-surface font-body text-body-md focus:border-primary focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">หัวข้ออีเมล</span>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-on-surface font-body text-body-md focus:border-primary focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">ข้อความสรุปรายงาน</span>
            <textarea
              rows={6}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-on-surface font-mono text-mono-md focus:border-primary focus:outline-none"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <a
              href={`mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`}
              className="font-label text-label-md text-primary hover:underline"
            >
              เปิดในแอปเมลภายนอก
            </a>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-gutter-md py-gutter-sm rounded-full bg-surface-container text-on-surface-variant hover:bg-surface-container-high font-label text-label-md"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="px-gutter-lg py-gutter-sm rounded-full bg-primary text-on-primary hover:opacity-90 font-label text-label-md"
              >
                ส่งรายงานทันที
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
