import {
  Award,
  BarChart3,
  CalendarDays,
  Clock3,
  FilePlus2,
  LayoutDashboard,
  RotateCcw,
  Send,
  Settings2,
  Sparkles,
  Store,
  TrendingUp,
  X,
} from 'lucide-react';
import { NavTabId, UmkmProfile } from '../types/planner';

interface SidebarProps {
  activeTab: NavTabId;
  onSelectTab: (tab: NavTabId) => void;
  profile: UmkmProfile;
  onEditProfile: () => void;
  onResetDemo: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  counts: {
    waiting: number;
    scheduled: number;
    published: number;
    failed: number;
  };
}

interface NavItem {
  id: NavTabId;
  label: string;
  stepHint?: string;
  icon: typeof LayoutDashboard;
  badgeCount?: number;
}

export function Sidebar({
  activeTab,
  onSelectTab,
  profile,
  onEditProfile,
  onResetDemo,
  isOpenMobile,
  onCloseMobile,
  counts,
}: SidebarProps) {
  const navItems: NavItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard Utama',
      icon: LayoutDashboard,
    },
    {
      id: 'konten',
      label: '01. Input Konten',
      stepHint: 'Produk & aturan',
      icon: FilePlus2,
    },
    {
      id: 'analisis',
      label: '02. Analisis Audiens',
      stepHint: 'Jam aktif & interaksi',
      icon: BarChart3,
    },
    {
      id: 'rekomendasi',
      label: '03. Waktu Terbaik',
      stepHint: 'Cek optimalitas',
      icon: Clock3,
    },
    {
      id: 'jadwal',
      label: '04. Jadwal Unggah',
      stepHint: 'Kalender interaktif',
      icon: CalendarDays,
      badgeCount: counts.waiting > 0 ? counts.waiting : undefined,
    },
    {
      id: 'publikasi',
      label: '05. Publikasi',
      stepHint: 'Status & simulasi',
      icon: Send,
      badgeCount: counts.scheduled > 0 ? counts.scheduled : undefined,
    },
    {
      id: 'engagement',
      label: '06. Engagement',
      stepHint: 'Like, komentar, save',
      icon: TrendingUp,
    },
    {
      id: 'evaluasi',
      label: '07. Evaluasi Hasil',
      stepHint: 'Analisis ulang',
      icon: Award,
    },
  ];

  const handleNavigate = (tab: NavTabId) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#E8E2D9] w-[264px]">
      <div className="px-5 py-5 border-b border-[#E8E2D9] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#6D4AFF] text-white flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="font-display font-bold text-sm text-[#1F2421] truncate">
              UMKM Content Planner
            </div>
            <div className="text-xs text-[#5C615D] truncate">
              Perencana Instagram
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Tutup menu"
          className="lg:hidden p-1.5 rounded-lg text-[#5C615D] hover:bg-[#FAF7F2] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 py-3.5 border-b border-[#EAE4DA] bg-[#FAF7F2]/70">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#E9F5EE] text-[#1F6E4A] flex items-center justify-center shrink-0 mt-0.5">
              <Store className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#1F2421] truncate">
                {profile.businessName}
              </div>
              <div className="text-[11px] text-[#5C615D] truncate">
                {profile.instagramHandle} · {profile.followersCount.toLocaleString('id-ID')} pengikut
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onEditProfile}
            aria-label="Ubah profil UMKM"
            title="Ubah identitas UMKM"
            className="p-1.5 rounded-md text-[#5C615D] hover:text-[#1F2421] hover:bg-white transition-colors shrink-0 cursor-pointer"
          >
            <Settings2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Navigasi utama">
        <div className="px-2 pb-1.5 text-[11px] font-medium text-[#7A7E7B]">
          Alur Penjadwalan Konten
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#F3F0FF] text-[#5336CC] font-semibold'
                  : 'text-[#3A403D] hover:bg-[#FAF7F2] hover:text-[#1F2421]'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-[#6D4AFF]' : 'text-[#5C615D]'
                  }`}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="text-xs sm:text-[13px] leading-tight truncate">
                    {item.label}
                  </div>
                  {item.stepHint && (
                    <div
                      className={`text-[11px] leading-tight mt-0.5 truncate ${
                        isActive ? 'text-[#6D4AFF]/80' : 'text-[#7A7E7B]'
                      }`}
                    >
                      {item.stepHint}
                    </div>
                  )}
                </div>
              </div>
              {item.badgeCount !== undefined && (
                <span
                  className={`text-[11px] font-mono tabular-nums px-1.5 py-0.5 rounded-md shrink-0 ${
                    isActive
                      ? 'bg-[#6D4AFF] text-white'
                      : 'bg-[#FAF7F2] text-[#5C615D] border border-[#E8E2D9]'
                  }`}
                >
                  {item.badgeCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#E8E2D9]">
        <button
          type="button"
          onClick={onResetDemo}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-[#5C615D] hover:text-[#1F2421] bg-[#FAF7F2] hover:bg-[#EFE9DF] border border-[#E8E2D9] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset Data Simulasi</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0">{sidebarContent}</aside>
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/30"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
