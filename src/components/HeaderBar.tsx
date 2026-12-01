import { Menu, Plus } from 'lucide-react';
import { ContentItem, NavTabId } from '../types/planner';

interface HeaderBarProps {
  activeTab: NavTabId;
  activeContent: ContentItem | null;
  onOpenMobileMenu: () => void;
  onCreateNewContent: () => void;
}

const TAB_TITLES: Record<NavTabId, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Dashboard Utama',
    subtitle: 'Ringkasan konten, performa engagement, dan jadwal unggahan',
  },
  konten: {
    title: '01. Input Data Konten',
    subtitle: 'Kelola produk, caption, jenis konten, bobot prioritas, dan aturan unggahan',
  },
  analisis: {
    title: '02. Analisis Waktu Aktif Audiens',
    subtitle: 'Pelajari hari dan jam aktif audiens serta tingkat interaksi sebelumnya',
  },
  rekomendasi: {
    title: '03. Rekomendasi Waktu Unggah Terbaik',
    subtitle: 'Evaluasi kecocokan waktu terbaik sebelum menentukan jadwal publikasi',
  },
  jadwal: {
    title: '04. Penentuan Jadwal Tanggal & Jam',
    subtitle: 'Pilih tanggal dan jam unggahan pada kalender interaktif',
  },
  publikasi: {
    title: '05. Publikasi Konten Sesuai Jadwal',
    subtitle: 'Pantau antrean dan simulasikan perubahan status publikasi konten',
  },
  engagement: {
    title: '06. Pemantauan Engagement Konten',
    subtitle: 'Visualisasi likes, komentar, shares, saves, dan perbandingan performa',
  },
  evaluasi: {
    title: '07. Evaluasi Hasil Publikasi',
    subtitle: 'Identifikasi konten terbaik dan saran jadwal untuk analisis ulang',
  },
};

export function HeaderBar({
  activeTab,
  activeContent,
  onOpenMobileMenu,
  onCreateNewContent,
}: HeaderBarProps) {
  const info = TAB_TITLES[activeTab];

  return (
    <header className="bg-white border-b border-[#E8E2D9] px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Buka menu navigasi"
          className="lg:hidden p-2 rounded-lg border border-[#E8E2D9] text-[#1F2421] hover:bg-[#FAF7F2] shrink-0 cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-[#5C615D] truncate">
            <span>UMKM Content Planner</span>
            {activeContent && activeTab !== 'dashboard' && (
              <>
                <span aria-hidden="true">/</span>
                <span className="truncate font-medium text-[#5336CC]">
                  {activeContent.productName}
                </span>
              </>
            )}
          </div>
          <h1 className="text-base sm:text-lg font-bold text-[#1F2421] truncate">
            {info.title}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onCreateNewContent}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#6D4AFF] hover:bg-[#5734E6] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Buat Konten</span>
        </button>
      </div>
    </header>
  );
}
