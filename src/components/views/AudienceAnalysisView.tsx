import {
  ArrowRight,
  Clock,
  Info,
  SlidersHorizontal,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { AUDIENCE_PRESETS } from '../../data/seedData';
import {
  ContentItem,
  ContentType,
  EvaluationInsight,
  UmkmProfile,
} from '../../types/planner';
import {
  formatTanggalIndo,
  getAdjustedDailyActivity,
  getAdjustedHourlyActivity,
  getDayNameIndo,
  getEngagementRate,
  getTotalEngagement,
} from '../../utils/analytics';
import { DailyActivityBarChart, HourlyActivityChart } from '../charts/SvgCharts';

interface AudienceAnalysisViewProps {
  contents: ContentItem[];
  activeContentId: string | null;
  onSelectContent: (id: string) => void;
  profile: UmkmProfile;
  appliedInsight: EvaluationInsight | null;
  reanalysisNote: string | null;
  onProceedToBestTime: (contentId: string, parameterBoost?: number) => void;
}

export function AudienceAnalysisView({
  contents,
  activeContentId,
  onSelectContent,
  profile,
  appliedInsight,
  reanalysisNote,
  onProceedToBestTime,
}: AudienceAnalysisViewProps) {
  const activeContent =
    contents.find((c) => c.id === activeContentId) || contents[0] || null;

  const [overrideType, setOverrideType] = useState<ContentType | 'Sesuai Konten'>('Sesuai Konten');
  const [overrideAudience, setOverrideAudience] = useState<string>('Sesuai Konten');
  const [sensitivityBoost, setSensitivityBoost] = useState<number>(0);

  const effectiveType: ContentType | 'Semua' =
    overrideType === 'Sesuai Konten'
      ? activeContent?.contentType || 'Feed'
      : overrideType;

  const effectiveAudience =
    overrideAudience === 'Sesuai Konten'
      ? activeContent?.targetAudience || AUDIENCE_PRESETS[0]
      : overrideAudience;

  const publishedContents = contents.filter((c) => c.status === 'Sudah dipublikasikan');

  const dailyData = getAdjustedDailyActivity(
    effectiveType,
    effectiveAudience,
    publishedContents,
    appliedInsight
  );
  const hourlyData = getAdjustedHourlyActivity(
    effectiveType,
    effectiveAudience,
    appliedInsight
  );

  const topDay = dailyData.reduce((best, cur) =>
    cur.activityIndex > best.activityIndex ? cur : best
  );
  const topHour = hourlyData.reduce((best, cur) =>
    cur.activityScore > best.activityScore ? cur : best
  );

  const avgMetrics = publishedContents.length
    ? {
        likes: Math.round(
          publishedContents.reduce((s, c) => s + c.engagement.likes, 0) / publishedContents.length
        ),
        comments: Math.round(
          publishedContents.reduce((s, c) => s + c.engagement.comments, 0) / publishedContents.length
        ),
        shares: Math.round(
          publishedContents.reduce((s, c) => s + c.engagement.shares, 0) / publishedContents.length
        ),
        saves: Math.round(
          publishedContents.reduce((s, c) => s + c.engagement.saves, 0) / publishedContents.length
        ),
      }
    : { likes: 240, comments: 32, shares: 41, saves: 78 };

  return (
    <div className="space-y-6">
      {/* Simulation Info Banner */}
      <div className="bg-[#F3F0FF] border border-[#6D4AFF]/25 rounded-2xl p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#5336CC] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-xs sm:text-sm text-[#2E2559]">
          <span className="font-semibold">Mode Data Simulasi Instagram UMKM:</span> Karena akun belum terhubung ke Instagram API, grafik di bawah menggunakan data simulasi aktivitas audiens UMKM Indonesia yang dipadukan dengan performa publikasi Anda di aplikasi ini.
        </div>
      </div>

      {reanalysisNote && (
        <div className="bg-[#FEF3C7] border border-[#D97706]/30 rounded-2xl p-4 text-xs sm:text-sm text-[#7A4700]">
          <span className="font-semibold">Penyesuaian Analisis Ulang:</span> {reanalysisNote}
        </div>
      )}

      {appliedInsight && (
        <div className="bg-[#E9F5EE] border border-[#2F855A]/25 rounded-2xl p-4 text-xs sm:text-sm text-[#1F6E4A]">
          <span className="font-semibold">Insight Evaluasi Aktif:</span> Bobot analisis disesuaikan berdasarkan performa terbaik sebelumnya ({appliedInsight.bestContentType} di hari {appliedInsight.bestDay} pukul {appliedInsight.bestTime} WIB).
        </div>
      )}

      {/* Control Bar: Select Content & Parameter Exploration */}
      <section className="bg-white border border-[#E8E2D9] rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1">
            <div>
              <label className="block text-xs font-semibold text-[#1F2421] mb-1.5">
                Konten yang Dianalisis
              </label>
              <select
                value={activeContent?.id || ''}
                onChange={(e) => onSelectContent(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#DFD8CE] rounded-xl focus:outline-none focus:border-[#6D4AFF] focus:bg-white"
              >
                {contents.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.productName} ({c.contentType})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1F2421] mb-1.5">
                Simulasi Jenis Konten
              </label>
              <select
                value={overrideType}
                onChange={(e) =>
                  setOverrideType(e.target.value as ContentType | 'Sesuai Konten')
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#DFD8CE] rounded-xl focus:outline-none focus:border-[#6D4AFF] focus:bg-white"
              >
                <option value="Sesuai Konten">
                  Sesuai Konten ({activeContent?.contentType || 'Feed'})
                </option>
                <option value="Feed">Feed (Foto / Carousel)</option>
                <option value="Reels">Reels (Video Singkat)</option>
                <option value="Story">Story (24 Jam)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1F2421] mb-1.5">
                Segmen Target Audiens
              </label>
              <select
                value={overrideAudience}
                onChange={(e) => setOverrideAudience(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#DFD8CE] rounded-xl focus:outline-none focus:border-[#6D4AFF] focus:bg-white"
              >
                <option value="Sesuai Konten">Sesuai Profil Konten</option>
                {AUDIENCE_PRESETS.map((aud) => (
                  <option key={aud} value={aud}>
                    {aud}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {activeContent && (
            <button
              type="button"
              onClick={() => onProceedToBestTime(activeContent.id, sensitivityBoost)}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#6D4AFF] hover:bg-[#5734E6] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Tentukan Waktu Terbaik</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Fine-tune slider for re-analysis demonstration */}
        <div className="mt-4 pt-4 border-t border-[#EAE4DA] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-[#5C615D]">
            <SlidersHorizontal className="w-4 h-4 text-[#6D4AFF]" aria-hidden="true" />
            <span>Penyesuaian Bobot Jam Prime-Time (Opsional saat analisis ulang):</span>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={-5}
              max={6}
              step={1}
              value={sensitivityBoost}
              onChange={(e) => setSensitivityBoost(Number(e.target.value))}
              aria-label="Penyesuaian bobot prime time"
              className="w-36 accent-[#6D4AFF]"
            />
            <span className="text-xs font-mono tabular-nums text-[#1F2421] w-14 text-right">
              {sensitivityBoost >= 0 ? `+${sensitivityBoost}` : sensitivityBoost} poin
            </span>
          </div>
        </div>
      </section>

      {/* Top Insights Summary */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E8E2D9] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#5C615D]">
            <span>Hari Aktivitas Tertinggi</span>
            <Users className="w-4 h-4 text-[#6D4AFF]" aria-hidden="true" />
          </div>
          <div className="mt-2 text-2xl font-bold text-[#1F2421]">{topDay.day}</div>
          <p className="mt-1 text-xs text-[#5C615D] font-mono tabular-nums">
            Skor aktivitas {topDay.activityIndex}/100 · ER rata-rata {topDay.avgEngagementRate}%
          </p>
        </div>

        <div className="bg-white border border-[#E8E2D9] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#5C615D]">
            <span>Jam Aktif Audiens Puncak</span>
            <Clock className="w-4 h-4 text-[#2F855A]" aria-hidden="true" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#1F2421]">
            {topHour.hour} WIB
          </div>
          <p className="mt-1 text-xs text-[#5C615D]">
            {topHour.label} · Skor interaksi {topHour.engagementScore}/100
          </p>
        </div>

        <div className="bg-white border border-[#E8E2D9] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#5C615D]">
            <span>Rata-Rata Tingkat Interaksi</span>
            <TrendingUp className="w-4 h-4 text-[#6D4AFF]" aria-hidden="true" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#1F2421]">
            {(
              avgMetrics.likes +
              avgMetrics.comments +
              avgMetrics.shares +
              avgMetrics.saves
            ).toLocaleString('id-ID')}
          </div>
          <p className="mt-1 text-xs text-[#5C615D] font-mono tabular-nums">
            {avgMetrics.likes} like · {avgMetrics.comments} komentar · {avgMetrics.shares} share · {avgMetrics.saves} save
          </p>
        </div>
      </section>

      {/* Two Charts: Daily Activity & Hourly Peaks */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <section className="bg-white border border-[#E8E2D9] rounded-2xl p-5 sm:p-6">
          <div className="mb-4">
            <h3 className="text-base font-bold text-[#1F2421]">
              Aktivitas Audiens per Hari (Senin – Minggu)
            </h3>
            <p className="text-xs text-[#5C615D] mt-0.5">
              Arahkan kursor ke batang hari untuk melihat perkiraan interaksi dan engagement rate.
            </p>
          </div>
          <DailyActivityBarChart data={dailyData} />
        </section>

        <section className="bg-white border border-[#E8E2D9] rounded-2xl p-5 sm:p-6">
          <div className="mb-4">
            <h3 className="text-base font-bold text-[#1F2421]">
              Pola Jam Aktif Audiens & Interaksi (07:00 – 21:00 WIB)
            </h3>
            <p className="text-xs text-[#5C615D] mt-0.5">
              Membandingkan jumlah audiens online dengan potensi interaksi per jam.
            </p>
          </div>
          <HourlyActivityChart data={hourlyData} />
        </section>
      </div>

      {/* Previous Posts Performance Table */}
      <section className="bg-white border border-[#E8E2D9] rounded-2xl p-5 sm:p-6">
        <div className="mb-4">
          <h3 className="text-base font-bold text-[#1F2421]">
            Performa Unggahan Sebelumnya
          </h3>
          <p className="text-xs text-[#5C615D] mt-0.5">
            Riwayat konten yang sudah dipublikasikan sebagai acuan penentuan waktu unggah berikutnya.
          </p>
        </div>

        {publishedContents.length === 0 ? (
          <div className="py-8 text-center text-sm text-[#5C615D]">
            Belum ada riwayat unggahan sebelumnya. Simulasikan publikasi untuk melihat data di sini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EAE4DA] text-xs font-semibold text-[#5C615D]">
                  <th className="py-2.5 pr-4">Produk & Konten</th>
                  <th className="py-2.5 px-3">Jenis</th>
                  <th className="py-2.5 px-3">Hari & Jam Tayang</th>
                  <th className="py-2.5 px-3 text-right">Likes</th>
                  <th className="py-2.5 px-3 text-right">Komentar</th>
                  <th className="py-2.5 px-3 text-right">Share</th>
                  <th className="py-2.5 px-3 text-right">Save</th>
                  <th className="py-2.5 pl-3 text-right">ER</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE4DA] text-xs sm:text-sm">
                {publishedContents.map((item) => {
                  const dateUsed = item.scheduledDate || item.plannedDate;
                  const er = getEngagementRate(item.engagement, profile.followersCount);
                  return (
                    <tr key={item.id} className="hover:bg-[#FAF7F2]">
                      <td className="py-3 pr-4">
                        <div className="font-semibold text-[#1F2421]">{item.productName}</div>
                        <div className="text-xs text-[#5C615D]">{item.title}</div>
                      </td>
                      <td className="py-3 px-3 text-xs text-[#5C615D]">{item.contentType}</td>
                      <td className="py-3 px-3 text-xs text-[#1F2421] font-mono tabular-nums whitespace-nowrap">
                        {getDayNameIndo(dateUsed)}, {formatTanggalIndo(dateUsed)} ·{' '}
                        {item.scheduledTime || item.recommendedTime || '19:00'}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">
                        {item.engagement.likes}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">
                        {item.engagement.comments}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">
                        {item.engagement.shares}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">
                        {item.engagement.saves}
                      </td>
                      <td className="py-3 pl-3 text-right font-mono font-semibold tabular-nums text-[#1F6E4A]">
                        {er}% ({getTotalEngagement(item.engagement)})
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
