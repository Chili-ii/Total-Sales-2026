import { NavScreen } from '../data/siamfeedData';
import { BrandLogo } from './BrandLogo';

interface SidebarProps {
  activeScreen: NavScreen;
  onNavigate: (screen: NavScreen) => void;
  overdueCount: number;
  latestSnapshotVersion: string;
}

export function Sidebar({
  activeScreen,
  onNavigate,
  overdueCount,
  latestSnapshotVersion,
}: SidebarProps) {
  const navItems: {
    id: NavScreen;
    label: string;
    icon: string;
    badge?: string;
  }[] = [
    {
      id: 'dashboard',
      label: 'สรุปยอดขาย & ยอดค้าง',
      icon: 'bar_chart',
    },
    {
      id: 'invoices',
      label: 'ลูกหนี้ & สถานะบิล INV.',
      icon: 'receipt_long',
      badge: overdueCount >= 12 ? `${overdueCount}+` : String(overdueCount),
    },
    {
      id: 'reports',
      label: 'รายงาน & ใบเสร็จ / คลาวด์',
      icon: 'summarize',
    },
    {
      id: 'contacts',
      label: 'ติดต่อเซลล์ & Marketing',
      icon: 'support_agent',
    },
  ];

  return (
    <aside className="no-print w-full lg:w-64 shrink-0 bg-surface-container-low border-b lg:border-b-0 lg:border-r border-outline-variant p-gutter-md flex flex-col justify-between gap-gutter-lg lg:min-h-screen">
      <div className="flex flex-col gap-gutter-lg">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-gutter-sm px-gutter-xs py-gutter-xs text-left rounded-lg hover:bg-surface-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <BrandLogo />
          <div className="min-w-0">
            <p className="font-headline text-title-md text-on-surface leading-tight truncate">
              สยามฟีดแอนด์ฟู้ด
            </p>
            <p className="font-label text-label-sm text-primary truncate">
              ไก่นำโชค • ยอดขาย 2026
            </p>
          </div>
        </button>

        <nav aria-label="เมนูหลัก" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-gutter-xs">
          {navItems.map((item) => {
            const isActive = activeScreen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm rounded-full text-left transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isActive
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                <span className="flex items-center gap-gutter-sm min-w-0">
                  <span
                    className="material-symbols-outlined text-title-lg shrink-0"
                    style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span className="font-label text-label-lg whitespace-nowrap truncate">
                    {item.label}
                  </span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`px-gutter-sm py-0.5 rounded-full font-label text-label-sm tabular-nums shrink-0 ${
                      isActive
                        ? 'bg-primary-container text-on-primary-container'
                        : 'bg-error-container text-on-error-container'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <button
        type="button"
        onClick={() => onNavigate('reports')}
        className="w-full text-left p-gutter-md rounded-lg bg-surface-container-lowest border border-outline-variant hover:border-primary transition-colors duration-state-change flex flex-col gap-gutter-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-label-sm text-on-surface-variant">
            สำรองคลาวด์อัตโนมัติ
          </span>
          <span className="inline-flex items-center gap-1 px-gutter-sm py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm shrink-0">
            ซิงค์แล้ว
          </span>
        </div>
        <p className="font-mono text-mono-md text-on-surface text-balance">
          Total-Sales-2026
        </p>
        <p className="font-label text-label-sm text-on-surface-variant">
          Snapshot แยกเวอร์ชัน ไม่ทับไฟล์ ({latestSnapshotVersion})
        </p>
      </button>
    </aside>
  );
}
