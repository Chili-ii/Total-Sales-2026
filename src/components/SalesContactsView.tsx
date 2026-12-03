import { useState } from 'react';
import { SALES_TEAM_CONTACTS, SalesContact } from '../data/siamfeedData';
import { formatBaht } from '../utils/exportHelpers';

interface SalesContactsViewProps {
  onFilterDashboardBySales: (salesKey: string) => void;
  onViewInvoicesBySales: (salesKey: string) => void;
  onShowToast: (message: string) => void;
}

export function SalesContactsView({
  onFilterDashboardBySales,
  onViewInvoicesBySales,
  onShowToast,
}: SalesContactsViewProps) {
  const [deptFilter, setDeptFilter] = useState<'all' | 'sales' | 'support'>('all');

  const contacts = SALES_TEAM_CONTACTS.filter((c) => {
    if (deptFilter === 'sales') return c.department === 'sales';
    if (deptFilter === 'support') return c.department !== 'sales';
    return true;
  });

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      onShowToast(`คัดลอก${label} (${value}) เรียบร้อยแล้ว`);
    } catch {
      onShowToast(`${label}: ${value}`);
    }
  };

  const renderDeptLabel = (dept: SalesContact['department']) => {
    if (dept === 'sales') {
      return (
        <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
          ฝ่ายขาย
        </span>
      );
    }
    if (dept === 'marketing') {
      return (
        <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm">
          การตลาด
        </span>
      );
    }
    return (
      <span className="px-2.5 py-0.5 rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm">
        บัญชีลูกหนี้
      </span>
    );
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Header & Filter Bar */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h2 className="font-headline text-title-lg text-on-surface">
            ทีมขาย ฝ่ายการตลาด และบัญชีลูกหนี้ — บริษัท สยามฟีดแอนด์ฟู้ด จำกัด
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            ติดต่อประสานงานประจำสายรถ ติดตามยอดขายรายบุคคล และตรวจสอบเครดิตลูกค้า
          </p>
        </div>

        <div role="tablist" aria-label="กรองตามแผนก" className="inline-flex flex-wrap items-center gap-gutter-xs p-gutter-xs rounded-full bg-surface-container border border-outline-variant">
          {(
            [
              { id: 'all', label: `ทั้งหมด (${SALES_TEAM_CONTACTS.length})` },
              { id: 'sales', label: 'ทีมเซลล์ (5 ท่าน)' },
              { id: 'support', label: 'การตลาด & บัญชีลูกหนี้' },
            ] as const
          ).map((tab) => {
            const active = deptFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setDeptFilter(tab.id)}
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
      </section>

      {/* Team Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-lg items-stretch">
        {contacts.map((person) => {
          const pct =
            person.monthlyTarget > 0
              ? Math.min(100, Math.round((person.actualSales / person.monthlyTarget) * 100))
              : 0;

          return (
            <article
              key={person.id}
              className="h-full bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md"
            >
              <div className="flex flex-col gap-gutter-sm">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-headline text-title-lg text-on-surface">{person.name}</h3>
                    <p className="font-body text-body-md text-on-surface-variant">{person.role}</p>
                  </div>
                  {renderDeptLabel(person.department)}
                </div>

                <div className="text-label-md text-on-surface-variant">
                  เขตดูแล: <span className="text-on-surface font-medium">{person.routes.join(' · ')}</span> ·{' '}
                  <span className="tabular-nums">{person.activeCustomers} ร้านค้า</span>
                </div>

                {person.department === 'sales' && (
                  <div className="p-gutter-sm rounded-lg bg-surface-container-low border border-outline-variant flex flex-col gap-2">
                    <div className="flex items-center justify-between text-label-md">
                      <span className="text-on-surface-variant">ยอดขายสะสม</span>
                      <span className="font-headline text-on-surface tabular-nums">
                        {formatBaht(person.actualSales)} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden">
                      <div
                        style={{ width: `${pct}%` }}
                        className="h-full rounded-full bg-primary transition-all duration-300"
                      />
                    </div>
                    <div className="flex items-center justify-between text-label-sm">
                      <span className="text-on-surface-variant">ยอดค้างในความรับผิดชอบ</span>
                      <span className="font-label text-error tabular-nums">
                        {formatBaht(person.outstanding)}
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex flex-col gap-1.5 pt-1 text-body-md">
                  <button
                    type="button"
                    onClick={() => handleCopy('เบอร์โทร', person.phone)}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-surface-container-low hover:bg-surface-container text-left transition-colors"
                  >
                    <span className="inline-flex items-center gap-2 text-on-surface">
                      <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">call</span>
                      <span className="font-mono text-mono-md tabular-nums">{person.phone}</span>
                    </span>
                    <span className="font-label text-label-sm text-on-surface-variant">คัดลอก</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopy('LINE ID', person.lineId)}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-surface-container-low hover:bg-surface-container text-left transition-colors"
                  >
                    <span className="inline-flex items-center gap-2 text-on-surface">
                      <span className="material-symbols-outlined text-title-md text-secondary" aria-hidden="true">chat</span>
                      <span className="font-mono text-mono-md">{person.lineId}</span>
                    </span>
                    <span className="font-label text-label-sm text-on-surface-variant">LINE OA</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopy('อีเมล', person.email)}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-surface-container-low hover:bg-surface-container text-left transition-colors"
                  >
                    <span className="inline-flex items-center gap-2 text-on-surface min-w-0">
                      <span className="material-symbols-outlined text-title-md text-tertiary shrink-0" aria-hidden="true">mail</span>
                      <span className="font-mono text-mono-md truncate">{person.email}</span>
                    </span>
                    <span className="font-label text-label-sm text-on-surface-variant shrink-0">คัดลอก</span>
                  </button>
                </div>
              </div>

              {person.department === 'sales' && (
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-outline-variant">
                  <button
                    type="button"
                    onClick={() => onFilterDashboardBySales(person.key)}
                    className="px-3 py-2 rounded-full bg-primary-container text-on-primary-container hover:opacity-90 font-label text-label-sm whitespace-nowrap transition-opacity"
                  >
                    ดูกราฟยอดขาย
                  </button>
                  <button
                    type="button"
                    onClick={() => onViewInvoicesBySales(person.key)}
                    className="px-3 py-2 rounded-full bg-secondary-container text-on-secondary-container hover:opacity-90 font-label text-label-sm whitespace-nowrap transition-opacity"
                  >
                    เช็คบิล INV.
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </section>
    </div>
  );
}
