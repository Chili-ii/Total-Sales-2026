import { useMemo, useState } from 'react';
import {
  BASE_KPIS,
  BreakdownRow,
  CREDIT_OPTIONS,
  DAILY_CHART_DATA,
  MONTHLY_CHART_DATA,
  PeriodType,
  ROUTE_OPTIONS,
  ROUTE_ROWS,
  SALES_OPTIONS,
  SALES_ROWS,
  SplitMode,
  YEARLY_CHART_DATA,
} from '../data/siamfeedData';
import { formatBaht } from '../utils/exportHelpers';

interface SalesDashboardViewProps {
  selectedRoute: string;
  selectedSales: string;
  selectedCredit: string;
  onChangeRoute: (val: string) => void;
  onChangeSales: (val: string) => void;
  onChangeCredit: (val: string) => void;
  onResetFilters: () => void;
  onGoToInvoices: (presetGrade?: 'A' | 'B' | 'C') => void;
  extraSalesDelta: number;
  extraPaidDelta: number;
  extraOutstandingDelta: number;
  gradeCCount: number;
  gradeBCount: number;
}

export function SalesDashboardView({
  selectedRoute,
  selectedSales,
  selectedCredit,
  onChangeRoute,
  onChangeSales,
  onChangeCredit,
  onResetFilters,
  onGoToInvoices,
  extraSalesDelta,
  extraPaidDelta,
  extraOutstandingDelta,
  gradeCCount,
  gradeBCount,
}: SalesDashboardViewProps) {
  const [period, setPeriod] = useState<PeriodType>('monthly');
  const [splitMode, setSplitMode] = useState<SplitMode>('compare');
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null);

  const filterFactor = useMemo(() => {
    let f = 1.0;
    if (selectedRoute !== 'all') f *= 0.22;
    if (selectedSales !== 'all') f *= 0.28;
    if (selectedCredit !== 'all') f *= 0.35;
    return f;
  }, [selectedRoute, selectedSales, selectedCredit]);

  const hasActiveFilters =
    selectedRoute !== 'all' || selectedSales !== 'all' || selectedCredit !== 'all';

  const kpiSales = Math.round((BASE_KPIS.yearlySales + extraSalesDelta) * filterFactor);
  const kpiPaid = Math.round((BASE_KPIS.paidGradeA + extraPaidDelta) * filterFactor);
  const kpiOut = Math.max(0, Math.round((BASE_KPIS.outstandingTotal + extraOutstandingDelta) * filterFactor));
  const kpiDaily = Math.round(BASE_KPIS.dailyLatest * filterFactor);
  const kpiNov = Math.round((BASE_KPIS.novTotal + extraSalesDelta) * filterFactor);

  const paidRate = kpiSales > 0 ? ((kpiPaid / kpiSales) * 100).toFixed(2) : '0.00';

  const chartMeta = useMemo(() => {
    if (period === 'yearly') {
      return {
        title: 'กราฟแท่งเปรียบเทียบยอดขายและยอดค้างรวม (รายปี)',
        subtitle: 'เปรียบเทียบยอดสะสมรายปี 2023 – 2026 (หน่วย: ล้านบาท)',
        dataset: YEARLY_CHART_DATA,
      };
    }
    if (period === 'daily') {
      return {
        title: 'กราฟแท่งเปรียบเทียบยอดขายและยอดค้างรวม (รายวันล่าสุด)',
        subtitle: 'แสดงข้อมูลรายวันล่าสุด 18 – 26 พ.ย. 2026 (หน่วย: ล้านบาท)',
        dataset: DAILY_CHART_DATA,
      };
    }
    return {
      title: 'กราฟแท่งเปรียบเทียบยอดขายและยอดค้างรวม (รายเดือน ปี 2026)',
      subtitle: 'แสดงข้อมูลล่าสุด 11 เดือน (ม.ค. – พ.ย. 2026) หน่วย: ล้านบาท',
      dataset: MONTHLY_CHART_DATA,
    };
  }, [period]);

  const maxBarVal = useMemo(() => {
    return Math.max(
      ...chartMeta.dataset.map((d) => Math.max(d.sales * filterFactor, d.out * filterFactor)),
      0.5,
    );
  }, [chartMeta.dataset, filterFactor]);

  const breakdownRows: BreakdownRow[] = useMemo(() => {
    const base = splitMode === 'sales' ? SALES_ROWS : ROUTE_ROWS;
    if (splitMode === 'sales' && selectedSales !== 'all') {
      return base.filter((row) => row.id === selectedSales);
    }
    if (splitMode !== 'sales' && selectedRoute !== 'all') {
      const matched = base.filter((row) => row.id === selectedRoute);
      if (matched.length > 0) return matched;
      return [{ id: selectedRoute, name: `สายรถ ${selectedRoute}`, sales: 18420500, out: 294100 }];
    }
    return base;
  }, [splitMode, selectedRoute, selectedSales]);

  const gradeBTotal = Math.max(0, Math.round((BASE_KPIS.gradeBAmount + Math.round(extraOutstandingDelta * 0.25)) * filterFactor));
  const gradeCTotal = Math.max(0, Math.round((BASE_KPIS.gradeCAmount + Math.round(extraOutstandingDelta * 0.75)) * filterFactor));

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Real-time Auto-Calculated KPI Row */}
      <section aria-label="ตัวเลขสรุปเรียลไทม์" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch">
        <article className="h-full bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-lg text-on-surface-variant">
              ยอดขายรวมสุทธิ (รายปี)
            </h2>
            <span className="w-9 h-9 rounded-full bg-primary-container text-on-primary-container inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">payments</span>
            </span>
          </header>
          <div>
            <p className="font-headline text-headline-md text-on-surface tabular-nums">
              {formatBaht(kpiSales)}
            </p>
            <p className="font-label text-label-md text-secondary">
              คำนวณอัตโนมัติแบบเรียลไทม์
            </p>
          </div>
        </article>

        <article className="h-full bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-lg text-on-surface-variant">
              ยอดรับชำระแล้ว (เกรด A)
            </h2>
            <span className="w-9 h-9 rounded-full bg-secondary-container text-on-secondary-container inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">verified</span>
            </span>
          </header>
          <div>
            <p className="font-headline text-headline-md text-secondary tabular-nums">
              {formatBaht(kpiPaid)}
            </p>
            <p className="font-label text-label-md text-on-surface-variant tabular-nums">
              ชำระตรงเครดิต {paidRate}%
            </p>
          </div>
        </article>

        <article className="h-full bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-lg text-on-surface-variant">
              ยอดค้างคงเหลือรวม
            </h2>
            <span className="w-9 h-9 rounded-full bg-error-container text-on-error-container inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">receipt_long</span>
            </span>
          </header>
          <div>
            <p className="font-headline text-headline-md text-error tabular-nums">
              {formatBaht(kpiOut)}
            </p>
            <p className="font-label text-label-md text-on-surface-variant">
              ติดตามวันครบกำหนดรายบิล
            </p>
          </div>
        </article>

        <article className="h-full bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-lg text-on-surface-variant">
              ยอดขายรายวัน (ล่าสุด)
            </h2>
            <span className="w-9 h-9 rounded-full bg-tertiary-container text-on-tertiary-container inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">trending_up</span>
            </span>
          </header>
          <div>
            <p className="font-headline text-headline-md text-on-surface tabular-nums">
              {formatBaht(kpiDaily)}
            </p>
            <p className="font-label text-label-md text-tertiary tabular-nums">
              พ.ย. 2026 รวม {formatBaht(kpiNov)}
            </p>
          </div>
        </article>
      </section>

      {/* Interactive Filter & Comparison Controls */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div role="tablist" aria-label="เลือกช่วงเวลา" className="inline-flex flex-wrap items-center gap-gutter-xs p-gutter-xs rounded-full bg-surface-container border border-outline-variant">
            {(
              [
                { id: 'monthly', label: 'รายเดือน' },
                { id: 'yearly', label: 'รายปี' },
                { id: 'daily', label: 'รายวัน (ล่าสุด)' },
              ] as const
            ).map((tab) => {
              const active = period === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setPeriod(tab.id)}
                  className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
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

          <div className="inline-flex flex-wrap items-center gap-gutter-xs p-gutter-xs rounded-full bg-surface-container border border-outline-variant">
            {(
              [
                { id: 'compare', label: 'เปรียบเทียบยอดขาย & ยอดค้าง' },
                { id: 'route', label: 'แยกตามสายรถ' },
                { id: 'sales', label: 'แยกตามรายเซลล์' },
              ] as const
            ).map((btn) => {
              const active = splitMode === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setSplitMode(btn.id)}
                  className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-md whitespace-nowrap shrink-0 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary ${
                    active
                      ? 'bg-secondary text-on-secondary shadow-sm'
                      : 'text-on-surface-variant hover:bg-surface-container-high'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md pt-gutter-sm border-t border-outline-variant">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant">
              เลือกดูเฉพาะสายรถ (เขตการขาย)
            </span>
            <select
              value={selectedRoute}
              onChange={(e) => onChangeRoute(e.target.value)}
              className="rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-on-surface font-body text-body-md focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {ROUTE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant">
              เลือกดูเฉพาะรายเซลล์ (5 ท่าน)
            </span>
            <select
              value={selectedSales}
              onChange={(e) => onChangeSales(e.target.value)}
              className="rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-on-surface font-body text-body-md focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {SALES_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant">
              แยกตามเครดิต &amp; เกรดลูกค้า
            </span>
            <select
              value={selectedCredit}
              onChange={(e) => onChangeCredit(e.target.value)}
              className="rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-on-surface font-body text-body-md focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {CREDIT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {hasActiveFilters && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-label-md text-on-surface-variant">
            <span>
              กำลังกรองข้อมูลเฉพาะ:{' '}
              {[
                selectedRoute !== 'all' ? `สายรถ ${selectedRoute}` : null,
                selectedSales !== 'all' ? `เซลล์ ${selectedSales}` : null,
                selectedCredit !== 'all' ? `เครดิต/เกรด ${selectedCredit}` : null,
              ]
                .filter(Boolean)
                .join(' · ')}
            </span>
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface-container-high text-on-surface hover:bg-primary-container hover:text-on-primary-container font-label text-label-sm transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">restart_alt</span>
              ล้างตัวกรองทั้งหมด
            </button>
          </div>
        )}
      </section>

      {/* Bar Chart Section */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div>
            <h2 className="font-headline text-title-lg text-on-surface">{chartMeta.title}</h2>
            <p className="font-body text-body-md text-on-surface-variant">{chartMeta.subtitle}</p>
          </div>
          <div className="flex items-center gap-gutter-md">
            <span className="inline-flex items-center gap-gutter-xs font-label text-label-md text-on-surface">
              <span className="w-3 h-3 rounded-sm bg-primary-container border border-primary inline-block" />
              ยอดขายรวม
            </span>
            <span className="inline-flex items-center gap-gutter-xs font-label text-label-md text-on-surface">
              <span className="w-3 h-3 rounded-sm bg-tertiary-container border border-tertiary inline-block" />
              ยอดค้างชำระ
            </span>
          </div>
        </div>

        <div className="w-full pt-gutter-md pb-gutter-sm overflow-x-auto">
          <div className="min-w-[680px] h-64 flex items-end justify-between gap-gutter-sm px-gutter-sm border-b border-outline-variant">
            {chartMeta.dataset.map((d, idx) => {
              const sVal = d.sales * filterFactor;
              const oVal = d.out * filterFactor;
              const sH = Math.max(8, Math.round((sVal / maxBarVal) * 190));
              const oH = Math.max(4, Math.round((oVal / maxBarVal) * 190));
              const isHovered = hoveredBarIndex === idx;

              return (
                <div
                  key={d.label}
                  onMouseEnter={() => setHoveredBarIndex(idx)}
                  onMouseLeave={() => setHoveredBarIndex(null)}
                  className="relative flex-1 flex flex-col items-center gap-gutter-xs group cursor-default"
                >
                  {isHovered && (
                    <div className="absolute -top-9 z-10 whitespace-nowrap rounded-md bg-inverse-surface text-inverse-on-surface px-2.5 py-1 text-label-sm font-mono tabular-nums shadow-md pointer-events-none">
                      ขาย {sVal.toFixed(2)} ล. / ค้าง {oVal.toFixed(2)} ล.
                    </div>
                  )}
                  <div className="flex items-end gap-1 h-48">
                    <div
                      title={`ยอดขาย ${sVal.toFixed(2)} ล้านบาท`}
                      style={{ height: `${sH}px` }}
                      className="w-5 sm:w-6 rounded-t-md bg-primary-container border border-primary transition-transform duration-state-change group-hover:scale-105"
                    />
                    <div
                      title={`ยอดค้าง ${oVal.toFixed(2)} ล้านบาท`}
                      style={{ height: `${oH}px` }}
                      className="w-3 sm:w-4 rounded-t-md bg-tertiary-container border border-tertiary transition-transform duration-state-change group-hover:scale-105"
                    />
                  </div>
                  <span className="font-label text-label-sm text-on-surface-variant whitespace-nowrap">
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom 2-Column Breakdown */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        <div className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-title-lg text-on-surface">
              {splitMode === 'sales'
                ? 'เปรียบเทียบยอดขาย & ยอดค้างตามรายเซลล์ (5 ท่าน)'
                : 'เปรียบเทียบยอดขาย & ยอดค้างตามสายรถ'}
            </h2>
            <span className="px-gutter-sm py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm whitespace-nowrap">
              เรียงจากยอดขายสูงสุด
            </span>
          </div>

          <div className="w-full overflow-x-auto rounded-lg border border-outline-variant">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container-low border-b border-outline-variant">
                <tr>
                  <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant">
                    สายรถ / รายเซลล์
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant text-right">
                    ยอดขายรวม (฿)
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant text-right">
                    ยอดค้างชำระ (฿)
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant text-right">
                    สัดส่วนค้าง
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {breakdownRows.map((row) => {
                  const pct = row.sales > 0 ? ((row.out / row.sales) * 100).toFixed(2) : '0.00';
                  const isRowSelected =
                    splitMode === 'sales' ? selectedSales === row.id : selectedRoute === row.id;

                  return (
                    <tr
                      key={row.id}
                      onClick={() => {
                        if (splitMode === 'sales') {
                          onChangeSales(selectedSales === row.id ? 'all' : row.id);
                        } else {
                          onChangeRoute(selectedRoute === row.id ? 'all' : row.id);
                        }
                      }}
                      title="คลิกเพื่อกรองข้อมูลตามรายการนี้"
                      className={`cursor-pointer transition-colors duration-state-change ${
                        isRowSelected
                          ? 'bg-primary-container/35'
                          : 'hover:bg-surface-container-low'
                      }`}
                    >
                      <td className="px-gutter-md py-gutter-sm font-body text-body-md text-on-surface">
                        {row.name}
                      </td>
                      <td className="px-gutter-md py-gutter-sm font-body text-body-md text-on-surface text-right tabular-nums">
                        {formatBaht(row.sales)}
                      </td>
                      <td className="px-gutter-md py-gutter-sm font-body text-body-md text-error text-right tabular-nums">
                        {formatBaht(row.out)}
                      </td>
                      <td className="px-gutter-md py-gutter-sm text-right">
                        <span className="px-gutter-sm py-0.5 rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm tabular-nums">
                          {pct}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md shadow-sm">
          <div className="flex flex-col gap-gutter-md">
            <h2 className="font-headline text-title-lg text-on-surface">
              สรุปเกรดลูกค้า &amp; เครดิตคงเหลือ
            </h2>
            <div className="flex flex-col gap-gutter-sm">
              <button
                type="button"
                onClick={() => onGoToInvoices('A')}
                className="w-full text-left p-gutter-sm rounded-lg bg-secondary-container/40 border border-secondary-container hover:border-secondary transition-colors duration-state-change flex items-center justify-between gap-2"
              >
                <div>
                  <p className="font-body text-title-md text-on-surface">
                    เกรด A: เครดิตดี (ชำระตรงเวลา)
                  </p>
                  <p className="font-label text-label-sm text-secondary">
                    {BASE_KPIS.gradeACount} ร้านค้า • ชำระตรงตามกำหนดเครดิต
                  </p>
                </div>
                <span className="px-gutter-sm py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm tabular-nums shrink-0">
                  {paidRate}%
                </span>
              </button>

              <button
                type="button"
                onClick={() => onGoToInvoices('B')}
                className="w-full text-left p-gutter-sm rounded-lg bg-surface-container-low border border-transparent hover:border-tertiary transition-colors duration-state-change flex items-center justify-between gap-2"
              >
                <div>
                  <p className="font-body text-title-md text-on-surface">
                    เกรด B: เครดิตปานกลาง (ค้าง 1–10 วัน)
                  </p>
                  <p className="font-label text-label-sm text-on-surface-variant">
                    {BASE_KPIS.gradeBCount + Math.max(0, gradeBCount - 3)} ร้านค้า • ติดตามตามรอบบิล
                  </p>
                </div>
                <p className="font-headline text-title-md text-tertiary tabular-nums shrink-0">
                  {formatBaht(gradeBTotal)}
                </p>
              </button>

              <button
                type="button"
                onClick={() => onGoToInvoices('C')}
                className="w-full text-left p-gutter-sm rounded-lg bg-error-container/40 border border-error-container hover:border-error transition-colors duration-state-change flex items-center justify-between gap-2"
              >
                <div>
                  <p className="font-body text-title-md text-on-surface">
                    เกรด C: เครดิตเสีย / เกินกำหนด
                  </p>
                  <p className="font-label text-label-sm text-error">
                    {BASE_KPIS.gradeCCount + Math.max(0, gradeCCount - 10)} ร้านค้า • ต้องติดตามทวงถาม
                  </p>
                </div>
                <p className="font-headline text-title-md text-error tabular-nums shrink-0">
                  {formatBaht(gradeCTotal)}
                </p>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onGoToInvoices()}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-primary text-on-primary hover:opacity-90 transition-opacity duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_forward
            </span>
            <span className="font-label text-label-lg whitespace-nowrap">
              ตรวจสอบเลขที่ INV. &amp; ออกใบเสร็จ
            </span>
          </button>
        </div>
      </section>
    </div>
  );
}
