import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Edit3,
  Heart,
  Layers,
  MessageCircle,
  Send,
  Share2,
  Bookmark,
  Store,
} from 'lucide-react';
import { useState } from 'react';
import { formatDateISO } from '../../data/seedData';
import { ContentItem, NavTabId, UmkmProfile } from '../../types/planner';
import { formatTanggalIndo, getEngagementRate, getTotalEngagement } from '../../utils/analytics';
import { InteractiveCalendar } from '../InteractiveCalendar';
import { getPriorityTextClass, StatusLabel } from '../StatusLabel';

interface DashboardViewProps {
  profile: UmkmProfile;
  contents: ContentItem[];
  onNavigate: (tab: NavTabId, contentId?: string) => void;
  onEditProfile: () => void;
}

export function DashboardView({
  profile,
  contents,
  onNavigate,
  onEditProfile,
}: DashboardViewProps) {
  const [currentMonth, setCurrentMonth] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState<string>(() => formatDateISO(new Date()));

  const totalCreated = contents.length;
  const scheduledCount = contents.filter((c) => c.status === 'Terjadwal').length;
  const publishedItems = contents.filter((c) => c.status === 'Sudah dipublikasikan');
  const publishedCount = publishedItems.length;
  const waitingCount = contents.filter((c) => c.status === 'Menunggu publikasi').length;

  const engagementTotals = publishedItems.reduce(
    (acc, item) => {
      acc.likes += item.engagement.likes;
      acc.comments += item.engagement.comments;
      acc.shares += item.engagement.shares;
      acc.saves += item.engagement.saves;
      acc.reach += item.engagement.reach;
      return acc;
    },
    { likes: 0, comments: 0, shares: 0, saves: 0, reach: 0 }
  );

  const totalEngagement = getTotalEngagement(engagementTotals);
  const avgEngagementRate =
    publishedItems.length > 0
      ? (
          publishedItems.reduce(
            (sum, item) => sum + getEngagementRate(item.engagement, profile.followersCount),
            0
          ) / publishedItems.length
        ).toFixed(1)
      : '0.0';

  const selectedDateItems = contents.filter(
    (c) => (c.scheduledDate || c.plannedDate) === selectedDate
  );

  const actionQueue = contents
    .filter((c) => c.status === 'Menunggu publikasi' || c.status === 'Gagal dipublikasikan')
    .slice(0, 4);

  const workflowSteps: Array<{
    tab: NavTabId;
    step: string;
    label: string;
    hint: string;
  }> = [
    { tab: 'konten', step: '01', label: 'Input Konten', hint: `${totalCreated} konten` },
    { tab: 'analisis', step: '02', label: 'Analisis Audiens', hint: 'Cek jam aktif' },
    { tab: 'rekomendasi', step: '03', label: 'Waktu Terbaik', hint: 'Validasi optimal' },
    { tab: 'jadwal', step: '04', label: 'Jadwal Unggah', hint: `${scheduledCount} terjadwal` },
    { tab: 'publikasi', step: '05', label: 'Publikasi', hint: `${publishedCount} tayang` },
    { tab: 'engagement', step: '06', label: 'Engagement', hint: `${totalEngagement} interaksi` },
    { tab: 'evaluasi', step: '07', label: 'Evaluasi', hint: 'Analisis ulang' },
  ];

  return (
    <div className="space-y-6">
      {/* UMKM Identity Banner */}
      <section className="bg-white border border-[#E8E2D9] rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#E9F5EE] text-[#1F6E4A] flex items-center justify-center shrink-0">
            <Store className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <div className="text-xs text-[#5C615D]">
              Identitas Usaha · {profile.category} · {profile.location}
            </div>
            <h2 className="text-xl font-bold text-[#1F2421] mt-0.5">
              {profile.businessName}
            </h2>
            <p className="text-sm text-[#5C615D] mt-1">
              Akun Instagram <span className="font-medium text-[#1F2421]">{profile.instagramHandle}</span> ·{' '}
              <span className="font-mono tabular-nums text-[#1F2421]">
                {profile.followersCount.toLocaleString('id-ID')}
              </span>{' '}
              pengikut
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onEditProfile}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-[#1F2421] bg-[#FAF7F2] hover:bg-[#EFE9DF] border border-[#E8E2D9] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
          >
            <Edit3 className="w-4 h-4 text-[#5C615D]" aria-hidden="true" />
            <span>Ubah Profil UMKM</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('konten')}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#6D4AFF] hover:bg-[#5734E6] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>Mulai Rencanakan Konten</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* 4 KPI Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E8E2D9] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#5C615D]">
            <span>Total Konten Dibuat</span>
            <Layers className="w-4 h-4 text-[#6D4AFF]" aria-hidden="true" />
          </div>
          <div className="mt-2 text-3xl font-bold font-mono tabular-nums text-[#1F2421]">
            {totalCreated}
          </div>
          <p className="mt-1.5 text-xs text-[#5C615D]">
            {waitingCount} menunggu penjadwalan
          </p>
        </div>

        <div className="bg-white border border-[#E8E2D9] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#5C615D]">
            <span>Konten Terjadwal</span>
            <CalendarDays className="w-4 h-4 text-[#6D4AFF]" aria-hidden="true" />
          </div>
          <div className="mt-2 text-3xl font-bold font-mono tabular-nums text-[#5336CC]">
            {scheduledCount}
          </div>
          <p className="mt-1.5 text-xs text-[#5C615D]">
            Siap tayang di kalender Instagram
          </p>
        </div>

        <div className="bg-white border border-[#E8E2D9] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#5C615D]">
            <span>Sudah Dipublikasikan</span>
            <CheckCircle2 className="w-4 h-4 text-[#2F855A]" aria-hidden="true" />
          </div>
          <div className="mt-2 text-3xl font-bold font-mono tabular-nums text-[#1F6E4A]">
            {publishedCount}
          </div>
          <p className="mt-1.5 text-xs text-[#5C615D]">
            Total jangkauan {engagementTotals.reach.toLocaleString('id-ID')} akun
          </p>
        </div>

        <div className="bg-white border border-[#E8E2D9] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#5C615D]">
            <span>Ringkasan Engagement</span>
            <Heart className="w-4 h-4 text-[#2F855A]" aria-hidden="true" />
          </div>
          <div className="mt-2 text-3xl font-bold font-mono tabular-nums text-[#1F2421]">
            {totalEngagement.toLocaleString('id-ID')}
          </div>
          <p className="mt-1.5 text-xs text-[#5C615D]">
            Rata-rata Engagement Rate {avgEngagementRate}%
          </p>
        </div>
      </section>

      {/* Workflow Stepper Strip */}
      <section className="bg-white border border-[#E8E2D9] rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-semibold text-[#1F2421]">
              Alur Kerja Penjadwalan Konten Instagram
            </h3>
            <p className="text-xs text-[#5C615D] mt-0.5">
              Klik salah satu tahap untuk langsung membuka panduan dan fitur terkait.
            </p>
          </div>
          <span className="text-xs text-[#5C615D]">
            Jika waktu belum optimal pada tahap 03, ulangi tahap 02
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {workflowSteps.map((step) => (
            <button
              key={step.tab}
              type="button"
              onClick={() => onNavigate(step.tab)}
              className="group flex flex-col items-start p-3 rounded-xl border border-[#EAE4DA] bg-[#FAF7F2]/60 hover:bg-[#F3F0FF] hover:border-[#6D4AFF]/40 text-left transition-colors cursor-pointer"
            >
              <span className="text-[11px] font-mono font-semibold text-[#6D4AFF]">
                Tahap {step.step}
              </span>
              <span className="text-xs font-semibold text-[#1F2421] mt-1 group-hover:text-[#5336CC]">
                {step.label}
              </span>
              <span className="text-[11px] text-[#5C615D] mt-0.5">{step.hint}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Main 2-column grid: Calendar + Engagement/Action Summary */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-7 bg-white border border-[#E8E2D9] rounded-2xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-base font-semibold text-[#1F2421]">
                Kalender Jadwal Unggahan Konten
              </h3>
              <p className="text-xs text-[#5C615D] mt-0.5">
                Pilih tanggal untuk melihat detail rencana atau jadwal konten.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('jadwal')}
              className="text-xs font-semibold text-[#6D4AFF] hover:text-[#4C2FD6] inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
            >
              <span>Atur Jadwal Lengkap</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <InteractiveCalendar
            contents={contents}
            currentMonth={currentMonth}
            onChangeMonth={setCurrentMonth}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            compact
          />

          <div className="mt-5 pt-4 border-t border-[#EAE4DA]">
            <div className="text-xs font-semibold text-[#1F2421] mb-2.5">
              Agenda Tanggal {formatTanggalIndo(selectedDate, true)}
            </div>
            {selectedDateItems.length === 0 ? (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C615D] bg-[#FAF7F2] rounded-xl p-3">
                <span>Belum ada konten terjadwal pada tanggal ini.</span>
                <button
                  type="button"
                  onClick={() => onNavigate('jadwal')}
                  className="font-semibold text-[#6D4AFF] hover:underline cursor-pointer"
                >
                  Jadwalkan Konten →
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {selectedDateItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#FAF7F2] border border-[#EAE4DA]"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#1F2421] truncate">
                        {item.productName} — {item.title}
                      </div>
                      <div className="text-[11px] text-[#5C615D] mt-0.5">
                        {item.contentType} · {item.scheduledTime ? `Pukul ${item.scheduledTime} WIB` : 'Jam belum ditentukan'}
                      </div>
                    </div>
                    <StatusLabel status={item.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <div className="xl:col-span-5 space-y-6">
          {/* Engagement Breakdown */}
          <section className="bg-white border border-[#E8E2D9] rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-base font-semibold text-[#1F2421]">
                  Ringkasan Interaksi Konten
                </h3>
                <p className="text-xs text-[#5C615D] mt-0.5">
                  Akumulasi dari {publishedCount} konten yang telah tayang
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('engagement')}
                className="text-xs font-semibold text-[#6D4AFF] hover:text-[#4C2FD6] whitespace-nowrap cursor-pointer"
              >
                Lihat Grafik →
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#EAE4DA]">
                <div className="flex items-center gap-1.5 text-xs text-[#5C615D]">
                  <Heart className="w-3.5 h-3.5 text-[#6D4AFF]" aria-hidden="true" />
                  <span>Total Likes</span>
                </div>
                <div className="mt-1 text-xl font-bold font-mono tabular-nums text-[#1F2421]">
                  {engagementTotals.likes.toLocaleString('id-ID')}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#EAE4DA]">
                <div className="flex items-center gap-1.5 text-xs text-[#5C615D]">
                  <MessageCircle className="w-3.5 h-3.5 text-[#6D4AFF]" aria-hidden="true" />
                  <span>Komentar</span>
                </div>
                <div className="mt-1 text-xl font-bold font-mono tabular-nums text-[#1F2421]">
                  {engagementTotals.comments.toLocaleString('id-ID')}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#EAE4DA]">
                <div className="flex items-center gap-1.5 text-xs text-[#5C615D]">
                  <Share2 className="w-3.5 h-3.5 text-[#2F855A]" aria-hidden="true" />
                  <span>Shares</span>
                </div>
                <div className="mt-1 text-xl font-bold font-mono tabular-nums text-[#1F2421]">
                  {engagementTotals.shares.toLocaleString('id-ID')}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#EAE4DA]">
                <div className="flex items-center gap-1.5 text-xs text-[#5C615D]">
                  <Bookmark className="w-3.5 h-3.5 text-[#2F855A]" aria-hidden="true" />
                  <span>Saves</span>
                </div>
                <div className="mt-1 text-xl font-bold font-mono tabular-nums text-[#1F2421]">
                  {engagementTotals.saves.toLocaleString('id-ID')}
                </div>
              </div>
            </div>
          </section>

          {/* Action Queue */}
          <section className="bg-white border border-[#E8E2D9] rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-base font-semibold text-[#1F2421]">
                  Perlu Tindakan Selanjutnya
                </h3>
                <p className="text-xs text-[#5C615D] mt-0.5">
                  Konten menunggu analisis waktu atau penjadwalan ulang
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('konten')}
                className="text-xs font-semibold text-[#6D4AFF] hover:text-[#4C2FD6] whitespace-nowrap cursor-pointer"
              >
                Semua Konten →
              </button>
            </div>

            {actionQueue.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#E9F5EE] text-xs text-[#1F6E4A]">
                Semua konten sudah terjadwal atau dipublikasikan. Buat ide konten baru untuk siklus berikutnya!
              </div>
            ) : (
              <div className="divide-y divide-[#EAE4DA]">
                {actionQueue.map((item) => (
                  <div key={item.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#1F2421] truncate">
                        {item.productName}
                      </div>
                      <div className="text-xs text-[#5C615D] truncate mt-0.5">
                        {item.contentType} ·{' '}
                        <span className={getPriorityTextClass(item.priority)}>
                          Prioritas {item.priority}
                        </span>{' '}
                        · {formatTanggalIndo(item.plannedDate)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate(
                          item.status === 'Gagal dipublikasikan' ? 'jadwal' : 'analisis',
                          item.id
                        )
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#5336CC] bg-[#F3F0FF] hover:bg-[#E7E0FF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {item.status === 'Gagal dipublikasikan' ? 'Jadwal Ulang' : 'Analisis'}
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
