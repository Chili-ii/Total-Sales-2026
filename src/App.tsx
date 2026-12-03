import { useCallback, useEffect, useMemo, useState } from 'react';
import { ImportWorkbookModal } from './components/ImportWorkbookModal';
import {
  AuthModal,
  GmailReportModal,
  NewInvoiceModal,
  PaymentModal,
  ReceiptPreviewModal,
} from './components/Modals';
import { ImportedSourceMeta, OverdueCustomersView } from './components/OverdueCustomersView';
import { ReportsCloudView } from './components/ReportsCloudView';
import { SalesContactsView } from './components/SalesContactsView';
import { SalesDashboardView } from './components/SalesDashboardView';
import { Sidebar } from './components/Sidebar';
import {
  BASE_KPIS,
  CloudSnapshot,
  CustomerGrade,
  INITIAL_INVOICES,
  INITIAL_SNAPSHOTS,
  InvoiceRecord,
  NavScreen,
} from './data/siamfeedData';
import {
  buildInvoicesCsvRows,
  downloadCsvFile,
  formatBaht,
} from './utils/exportHelpers';

const STORAGE_USER_KEY = 'siamfeed_gmail_user';
const STORAGE_INVOICES_KEY = 'siamfeed_invoices_2026_v1';
const STORAGE_SNAPSHOTS_KEY = 'siamfeed_snapshots_2026_v1';
const STORAGE_IMPORTED_SOURCE_KEY = 'siamfeed_imported_source_v1';

export default function App() {
  const [activeScreen, setActiveScreen] = useState<NavScreen>('dashboard');

  const [selectedRoute, setSelectedRoute] = useState('all');
  const [selectedSales, setSelectedSales] = useState('all');
  const [selectedCredit, setSelectedCredit] = useState('all');

  const [invoiceGradePreset, setInvoiceGradePreset] = useState<CustomerGrade | 'all'>('all');
  const [invoiceSalesPreset, setInvoiceSalesPreset] = useState<string>('all');

  const [invoices, setInvoices] = useState<InvoiceRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_INVOICES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage read error
    }
    return INITIAL_INVOICES;
  });

  const [snapshots, setSnapshots] = useState<CloudSnapshot[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SNAPSHOTS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage read error
    }
    return INITIAL_SNAPSHOTS;
  });

  const [gmailUser, setGmailUser] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_USER_KEY);
    } catch {
      return null;
    }
  });

  const [importedSource, setImportedSource] = useState<ImportedSourceMeta | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_IMPORTED_SOURCE_KEY);
      return saved ? (JSON.parse(saved) as ImportedSourceMeta) : null;
    } catch {
      return null;
    }
  });

  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isGmailReportOpen, setIsGmailReportOpen] = useState(false);
  const [isNewInvoiceOpen, setIsNewInvoiceOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [paymentTarget, setPaymentTarget] = useState<InvoiceRecord | null>(null);
  const [receiptTarget, setReceiptTarget] = useState<InvoiceRecord | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_INVOICES_KEY, JSON.stringify(invoices));
    } catch {
      // Ignore storage write error
    }
  }, [invoices]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SNAPSHOTS_KEY, JSON.stringify(snapshots));
    } catch {
      // Ignore storage write error
    }
  }, [snapshots]);

  useEffect(() => {
    try {
      if (importedSource) {
        localStorage.setItem(STORAGE_IMPORTED_SOURCE_KEY, JSON.stringify(importedSource));
      } else {
        localStorage.removeItem(STORAGE_IMPORTED_SOURCE_KEY);
      }
    } catch {
      // Ignore storage write error
    }
  }, [importedSource]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  // Compute live deltas compared to initial ledger so payments & new bills reflect immediately in KPIs
  const ledgerDeltas = useMemo(() => {
    const initialTotal = INITIAL_INVOICES.reduce((acc, inv) => acc + inv.totalAmount, 0);
    const initialPaid = INITIAL_INVOICES.reduce((acc, inv) => acc + inv.paidAmount, 0);
    const initialOut = INITIAL_INVOICES.reduce(
      (acc, inv) => acc + Math.max(0, inv.totalAmount - inv.paidAmount),
      0,
    );

    const currentTotal = invoices.reduce((acc, inv) => acc + inv.totalAmount, 0);
    const currentPaid = invoices.reduce((acc, inv) => acc + inv.paidAmount, 0);
    const currentOut = invoices.reduce(
      (acc, inv) => acc + Math.max(0, inv.totalAmount - inv.paidAmount),
      0,
    );

    const overdueCount = invoices.filter((inv) => inv.status === 'overdue').length;
    const dueSoonCount = invoices.filter((inv) => inv.status === 'due_soon').length;
    const gradeCCount = invoices.filter((inv) => inv.grade === 'C' && inv.status !== 'paid').length;
    const gradeBCount = invoices.filter((inv) => inv.grade === 'B' && inv.status !== 'paid').length;

    return {
      extraSalesDelta: importedSource ? 0 : currentTotal - initialTotal,
      extraPaidDelta: importedSource ? 0 : currentPaid - initialPaid,
      extraOutstandingDelta: importedSource ? 0 : currentOut - initialOut,
      unpaidAlertCount: overdueCount + dueSoonCount,
      gradeCCount,
      gradeBCount,
    };
  }, [invoices, importedSource]);

  const handleImportInvoices = (
    importedList: InvoiceRecord[],
    fileName: string,
    sheetName: string,
  ) => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const importedAt = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(
      now.getHours(),
    )}:${pad(now.getMinutes())}`;

    setInvoices(importedList);
    setImportedSource({ fileName, sheetName, importedAt });
    setIsImportModalOpen(false);
    setActiveScreen('invoices');
    showToast(
      `นำเข้าเลขที่ INV. จากไฟล์ "${fileName}" จำนวน ${importedList.length.toLocaleString('th-TH')} รายการเรียบร้อยแล้ว`,
    );
  };

  const handleResetSampleData = () => {
    setInvoices(INITIAL_INVOICES);
    setImportedSource(null);
    showToast('รีเซ็ตข้อมูลกลับเป็นชุดตัวอย่างเริ่มต้นแล้ว');
  };

  const handleExportCsv = () => {
    const { headers, rows } = buildInvoicesCsvRows(invoices);
    downloadCsvFile('Total-Sales-2026_SiamFeed.csv', headers, rows);
    showToast('เตรียมและดาวน์โหลดไฟล์สรุปยอดขาย Excel / CSV เรียบร้อยแล้ว');
  };

  const handleSignIn = (email: string) => {
    setGmailUser(email);
    try {
      localStorage.setItem(STORAGE_USER_KEY, email);
    } catch {
      // Ignore storage error
    }
    setIsAuthOpen(false);
    showToast(`เชื่อมต่อบัญชี ${email} กับระบบ Total-Sales-2026 เรียบร้อยแล้ว`);
  };

  const handleSignOut = () => {
    setGmailUser(null);
    try {
      localStorage.removeItem(STORAGE_USER_KEY);
    } catch {
      // Ignore storage error
    }
    setIsAuthOpen(false);
    showToast('ออกจากระบบบัญชี Gmail แล้ว');
  };

  const handleConfirmPayment = (invoiceId: string, payAmount: number, paymentNote: string) => {
    let updatedInvoice: InvoiceRecord | null = null;
    const today = new Date().toISOString().slice(0, 10);

    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id !== invoiceId) return inv;
        const newPaid = Math.min(inv.totalAmount, inv.paidAmount + payAmount);
        const isFullyPaid = newPaid >= inv.totalAmount;
        const receiptNo =
          inv.receiptNo ?? `RC-2026-${String(Math.floor(10000 + Math.random() * 89999))}`;
        const next: InvoiceRecord = {
          ...inv,
          paidAmount: newPaid,
          status: isFullyPaid ? 'paid' : inv.status,
          receiptNo,
          lastPaymentDate: today,
          note: paymentNote || inv.note,
        };
        updatedInvoice = next;
        return next;
      }),
    );

    setPaymentTarget(null);
    if (updatedInvoice) {
      const target = updatedInvoice as InvoiceRecord;
      showToast(
        `บันทึกรับชำระเงิน ${formatBaht(payAmount)} สำหรับ ${target.invNumber} เรียบร้อยแล้ว`,
      );
      setReceiptTarget(target);
    }
  };

  const handleCreateInvoice = (payload: {
    customerName: string;
    taxId: string;
    route: string;
    salesRep: string;
    creditDays: number;
    grade: CustomerGrade;
    totalAmount: number;
    paidNow: boolean;
  }) => {
    const today = new Date();
    const issueDate = today.toISOString().slice(0, 10);
    const due = new Date(today.getTime() + payload.creditDays * 86400000)
      .toISOString()
      .slice(0, 10);
    const randomSeq = 11220 + invoices.length;
    const invNumber = `INV-2026-${randomSeq}`;

    const newRecord: InvoiceRecord = {
      id: `inv-${Date.now()}`,
      invNumber,
      customerName: payload.customerName,
      taxId: payload.taxId,
      route: payload.route,
      salesRep: payload.salesRep,
      creditDays: payload.creditDays,
      grade: payload.grade,
      issueDate,
      dueDate: due,
      totalAmount: payload.totalAmount,
      paidAmount: payload.paidNow ? payload.totalAmount : 0,
      status: payload.paidNow ? 'paid' : payload.creditDays <= 10 ? 'due_soon' : 'due_soon',
      receiptNo: payload.paidNow ? `RC-2026-${randomSeq}` : undefined,
      lastPaymentDate: payload.paidNow ? issueDate : undefined,
      note: payload.paidNow ? 'ชำระเงินสดทันที' : `เครดิต ${payload.creditDays} วัน`,
    };

    setInvoices((prev) => [newRecord, ...prev]);
    setIsNewInvoiceOpen(false);
    showToast(`สร้างบิล ${invNumber} (${formatBaht(payload.totalAmount)}) เข้าระบบเรียลไทม์แล้ว`);
  };

  const handleCreateSnapshot = (note: string) => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const version = `v${now.getFullYear()}.${pad(now.getMonth() + 1)}.${pad(now.getDate())}-${pad(
      now.getHours(),
    )}${pad(now.getMinutes())}`;
    const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(
      now.getHours(),
    )}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

    const newSnap: CloudSnapshot = {
      id: `snap-${Date.now()}`,
      version,
      project: 'Total-Sales-2026',
      createdAt: timestamp,
      createdBy: gmailUser ?? 'siamfeed.sales@gmail.com',
      totalSales: BASE_KPIS.yearlySales + ledgerDeltas.extraSalesDelta,
      totalPaid: BASE_KPIS.paidGradeA + ledgerDeltas.extraPaidDelta,
      totalOutstanding: Math.max(0, BASE_KPIS.outstandingTotal + ledgerDeltas.extraOutstandingDelta),
      invoiceCount: 934 + (invoices.length - INITIAL_INVOICES.length),
      note,
    };

    setSnapshots((prev) => [newSnap, ...prev]);
    showToast(`บันทึก Snapshot เวอร์ชัน ${version} แยกไฟล์บน Total-Sales-2026 เรียบร้อยแล้ว`);
  };

  const headerMeta = useMemo(() => {
    switch (activeScreen) {
      case 'invoices':
        return {
          title: 'ติดตามลูกหนี้ & สถานะบิล INV.',
          subtitle: 'ตรวจสอบวันครบกำหนด รับชำระเงิน และออกใบเสร็จรับเงินของ บริษัท สยามฟีดแอนด์ฟู้ด จำกัด',
        };
      case 'reports':
        return {
          title: 'รายงานใบเสร็จรับเงิน & คลังสำรองคลาวด์',
          subtitle: 'จัดการ Snapshot แยกเวอร์ชัน ไม่ทับไฟล์เดิม บนโปรเจกต์ Total-Sales-2026',
        };
      case 'contacts':
        return {
          title: 'ติดต่อทีมเซลล์ & ฝ่ายการตลาด',
          subtitle: 'ข้อมูลติดต่อพนักงานขายทั้ง 5 ท่าน ฝ่ายการตลาด และบัญชีลูกหนี้ประจำสายรถ',
        };
      case 'dashboard':
      default:
        return {
          title: 'แดชบอร์ดยอดขายและยอดค้างเรียลไทม์',
          subtitle: 'บริษัท สยามฟีดแอนด์ฟู้ด จำกัด — รวมเลขรายวัน เดือน ปี อัตโนมัติ พร้อมส่งออกและสำรองคลาวด์',
        };
    }
  }, [activeScreen]);

  const gmailSummaryBody = useMemo(() => {
    const totalSales = BASE_KPIS.yearlySales + ledgerDeltas.extraSalesDelta;
    const totalPaid = BASE_KPIS.paidGradeA + ledgerDeltas.extraPaidDelta;
    const totalOut = Math.max(0, BASE_KPIS.outstandingTotal + ledgerDeltas.extraOutstandingDelta);

    return [
      'สรุปรายงานยอดขายและยอดค้าง — บริษัท สยามฟีดแอนด์ฟู้ด จำกัด (ไก่นำโชค)',
      `โปรเจกต์คลาวด์: Total-Sales-2026 (${snapshots[0]?.version ?? 'v2026'})`,
      '----------------------------------------',
      `ยอดขายรวมสุทธิ (รายปี): ${formatBaht(totalSales)}`,
      `ยอดรับชำระแล้ว (เกรด A): ${formatBaht(totalPaid)}`,
      `ยอดค้างคงเหลือรวม: ${formatBaht(totalOut)}`,
      `ยอดขายรายวันล่าสุด: ${formatBaht(BASE_KPIS.dailyLatest)}`,
      `จำนวนบิลรอติดตามในทะเบียน: ${ledgerDeltas.unpaidAlertCount} บิล`,
      '----------------------------------------',
      `ส่งรายงานโดย: ${gmailUser ?? 'siamfeed.sales@gmail.com'}`,
    ].join('\n');
  }, [ledgerDeltas, snapshots, gmailUser]);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <Sidebar
        activeScreen={activeScreen}
        onNavigate={(screen) => {
          if (screen === 'invoices') {
            setInvoiceGradePreset('all');
            setInvoiceSalesPreset('all');
          }
          setActiveScreen(screen);
        }}
        overdueCount={ledgerDeltas.unpaidAlertCount}
        latestSnapshotVersion={snapshots[0]?.version ?? 'v2026.11.26'}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="no-print sticky top-0 z-20 bg-surface-container-lowest border-b border-outline-variant px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-md text-on-surface">{headerMeta.title}</h1>
            <p className="font-body text-body-md text-on-surface-variant">{headerMeta.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-secondary-container text-on-secondary-container hover:opacity-90 transition-opacity duration-state-change whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">table_view</span>
              <span className="font-label text-label-md">ส่งออก Excel / CSV</span>
            </button>

            <button
              type="button"
              onClick={() => setIsGmailReportOpen(true)}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-tertiary-container text-on-tertiary-container hover:opacity-90 transition-opacity duration-state-change whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">forward_to_inbox</span>
              <span className="font-label text-label-md">ส่งรายงานทาง Gmail</span>
            </button>

            <button
              type="button"
              onClick={() => setIsAuthOpen(true)}
              className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-full bg-primary-container text-on-primary-container hover:opacity-90 transition-opacity duration-state-change whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">account_circle</span>
              <span className="font-label text-label-lg max-w-[180px] truncate">
                {gmailUser ?? 'เข้าสู่ระบบด้วย Gmail'}
              </span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-gutter-lg flex flex-col gap-gutter-lg max-w-7xl w-full mx-auto">
          {activeScreen === 'dashboard' && (
            <SalesDashboardView
              selectedRoute={selectedRoute}
              selectedSales={selectedSales}
              selectedCredit={selectedCredit}
              onChangeRoute={setSelectedRoute}
              onChangeSales={setSelectedSales}
              onChangeCredit={setSelectedCredit}
              onResetFilters={() => {
                setSelectedRoute('all');
                setSelectedSales('all');
                setSelectedCredit('all');
              }}
              onGoToInvoices={(presetGrade) => {
                setInvoiceGradePreset(presetGrade ?? 'all');
                setInvoiceSalesPreset('all');
                setActiveScreen('invoices');
              }}
              extraSalesDelta={ledgerDeltas.extraSalesDelta}
              extraPaidDelta={ledgerDeltas.extraPaidDelta}
              extraOutstandingDelta={ledgerDeltas.extraOutstandingDelta}
              gradeCCount={ledgerDeltas.gradeCCount}
              gradeBCount={ledgerDeltas.gradeBCount}
            />
          )}

          {activeScreen === 'invoices' && (
            <OverdueCustomersView
              key={`${invoiceGradePreset}-${invoiceSalesPreset}-${importedSource?.importedAt ?? 'default'}`}
              invoices={invoices}
              importedSource={importedSource}
              initialGradeFilter={invoiceGradePreset}
              initialSalesFilter={invoiceSalesPreset}
              onOpenPayment={(inv) => setPaymentTarget(inv)}
              onOpenReceipt={(inv) => setReceiptTarget(inv)}
              onOpenNewInvoice={() => setIsNewInvoiceOpen(true)}
              onOpenImportModal={() => setIsImportModalOpen(true)}
              onResetSampleData={handleResetSampleData}
              onShowToast={showToast}
            />
          )}

          {activeScreen === 'reports' && (
            <ReportsCloudView
              snapshots={snapshots}
              invoices={invoices}
              currentUserEmail={gmailUser}
              onCreateSnapshot={handleCreateSnapshot}
              onOpenReceipt={(inv) => setReceiptTarget(inv)}
              onShowToast={showToast}
            />
          )}

          {activeScreen === 'contacts' && (
            <SalesContactsView
              onFilterDashboardBySales={(salesKey) => {
                setSelectedSales(salesKey);
                setActiveScreen('dashboard');
                showToast(`กำลังแสดงยอดขายของเซลล์ ${salesKey}`);
              }}
              onViewInvoicesBySales={(salesKey) => {
                setInvoiceGradePreset('all');
                setInvoiceSalesPreset(salesKey);
                setActiveScreen('invoices');
              }}
              onShowToast={showToast}
            />
          )}
        </main>
      </div>

      {/* Export / Action Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-6 right-6 z-50 bg-surface-container-lowest border border-primary rounded-lg p-gutter-md shadow-lg flex items-center gap-gutter-sm max-w-md"
        >
          <span className="material-symbols-outlined text-secondary shrink-0" aria-hidden="true">
            check_circle
          </span>
          <span className="font-body text-body-md text-on-surface">{toastMessage}</span>
        </div>
      )}

      {/* Modals */}
      <AuthModal
        isOpen={isAuthOpen}
        currentEmail={gmailUser}
        onClose={() => setIsAuthOpen(false)}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      <PaymentModal
        invoice={paymentTarget}
        onClose={() => setPaymentTarget(null)}
        onConfirmPayment={handleConfirmPayment}
      />

      <NewInvoiceModal
        isOpen={isNewInvoiceOpen}
        onClose={() => setIsNewInvoiceOpen(false)}
        onCreateInvoice={handleCreateInvoice}
      />

      <ReceiptPreviewModal
        invoice={receiptTarget}
        onClose={() => setReceiptTarget(null)}
      />

      <GmailReportModal
        isOpen={isGmailReportOpen}
        recipientDefault={gmailUser ?? 'management@siamfeedfood.co.th'}
        summaryText={gmailSummaryBody}
        onClose={() => setIsGmailReportOpen(false)}
        onSent={(recipient) => {
          setIsGmailReportOpen(false);
          showToast(`สร้างและส่งสรุปรายงานไปยัง ${recipient} จากระบบ Total-Sales-2026 เรียบร้อยแล้ว`);
        }}
      />

      <ImportWorkbookModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImportSuccess={handleImportInvoices}
      />
    </div>
  );
}
