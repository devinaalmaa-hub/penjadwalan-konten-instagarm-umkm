import {
  Award,
  CalendarClock,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';
import { ContentItem, EvaluationInsight, UmkmProfile } from '../../types/planner';
import {
  computeEvaluationSummary,
  formatTanggalIndo,
  getDayNameIndo,
} from '../../utils/analytics';

interface EvaluationViewProps {
  contents: ContentItem[];
  profile: UmkmProfile;
  onApplyEvaluationAndReanalyze: (insight: EvaluationInsight) => void;
  onCreateNewFromInsight: (insight: EvaluationInsight) => void;
}

export function EvaluationView({
  contents,
  profile,
  onApplyEvaluationAndReanalyze,
  onCreateNewFromInsight,
}: EvaluationViewProps) {
  const summary = computeEvaluationSummary(contents, profile.followersCount);

  const buildInsight = (): EvaluationInsight => ({
    appliedAt: new Date().toISOString(),
    bestDay: summary.bestDay,
    bestTime: summary.bestTime,
    bestContentType: summary.bestContentType,
    note: summary.nextSuggestionText,
  });

  return (
    <div className="space-y-6">
      {/* Top 3 Evaluation Highlights */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E8E2D9] rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between text-xs text-[#5C615D]">
            <span>Konten Performa Terbaik</span>
            <Award className="w-4 h-4 text-[#6D4AFF]" aria-hidden="true" />
          </div>
          {summary.bestContent ? (
            <>
              <div className="mt-2 text-lg font-bold text-[#1F2421]">
                {summary.bestContent.productName}
              </div>
              <p className="text-xs text-[#5C615D] mt-0.5">
                {summary.bestContent.title} ({summary.bestContent.contentType})
              </p>
              <div className="mt-3 text-sm font-mono font-bold tabular-nums text-[#5336CC]">
                {summary.bestContent.totalEngagement.toLocaleString('id-ID')} interaksi · ER{' '}
                {summary.bestContent.engagementRate}%
              </div>
            </>
          ) : (
            <div className="mt-3 text-sm text-[#5C615D]">Belum ada konten terpublikasi.</div>
          )}
        </div>

        <div className="bg-white border border-[#E8E2D9] rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between text-xs text-[#5C615D]">
            <span>Hari & Jam Interaksi Tertinggi</span>
            <CalendarClock className="w-4 h-4 text-[#2F855A]" aria-hidden="true" />
          </div>
          <div className="mt-2 text-lg font-bold text-[#1F2421]">
            {summary.bestDay}, {summary.bestTime} WIB
          </div>
          <p className="text-xs text-[#5C615D] mt-1">
            Format paling efektif: <span className="font-semibold text-[#1F2421]">{summary.bestContentType}</span>
          </p>
          <div className="mt-3 text-xs font-mono tabular-nums text-[#1F6E4A]">
            Rata-rata {summary.avgEngagement.toLocaleString('id-ID')} interaksi per konten
          </div>
        </div>

        <div className="bg-[#E9F5EE] border border-[#2F855A]/25 rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-[#1F6E4A]">
              <span>Saran Publikasi Berikutnya</span>
              <TrendingUp className="w-4 h-4" aria-hidden="true" />
            </div>
            <p className="mt-2 text-xs sm:text-sm text-[#1F2421] leading-relaxed">
              {summary.nextSuggestionText}
            </p>
          </div>
        </div>
      </section>

      {/* Ranked Performance Comparison Table */}
      <section className="bg-white border border-[#E8E2D9] rounded-2xl p-5 sm:p-6">
        <div className="mb-4">
          <h2 className="text-base font-bold text-[#1F2421]">
            Peringkat & Perbandingan Hasil Engagement Konten
          </h2>
          <p className="text-xs text-[#5C615D] mt-0.5">
            Diurutkan dari total interaksi tertinggi ke terendah untuk mengevaluasi efektivitas waktu unggah.
          </p>
        </div>

        {summary.rankedContents.length === 0 ? (
          <div className="py-10 text-center text-sm text-[#5C615D]">
            Belum ada data publikasi untuk dievaluasi.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EAE4DA] text-xs font-semibold text-[#5C615D]">
                  <th className="py-2.5 pr-3">Peringkat</th>
                  <th className="py-2.5 px-3">Produk & Konten</th>
                  <th className="py-2.5 px-3">Jenis</th>
                  <th className="py-2.5 px-3">Waktu Unggah</th>
                  <th className="py-2.5 px-3 text-right">Total Engagement</th>
                  <th className="py-2.5 px-3 text-right">Engagement Rate</th>
                  <th className="py-2.5 pl-3">Kesimpulan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE4DA] text-xs sm:text-sm">
                {summary.rankedContents.map((item, idx) => {
                  const dateUsed = item.scheduledDate || item.plannedDate;
                  const isAboveAvg = item.totalEngagement >= summary.avgEngagement;
                  return (
                    <tr key={item.id} className="hover:bg-[#FAF7F2]">
                      <td className="py-3 pr-3 font-mono font-bold tabular-nums text-[#5336CC]">
                        #{idx + 1}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-[#1F2421]">{item.productName}</div>
                        <div className="text-xs text-[#5C615D]">{item.title}</div>
                      </td>
                      <td className="py-3 px-3 text-xs text-[#5C615D]">{item.contentType}</td>
                      <td className="py-3 px-3 text-xs font-mono tabular-nums text-[#1F2421] whitespace-nowrap">
                        {getDayNameIndo(dateUsed)}, {formatTanggalIndo(dateUsed)} ·{' '}
                        {item.scheduledTime || '19:00'}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold tabular-nums text-[#1F2421]">
                        {item.totalEngagement.toLocaleString('id-ID')}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-semibold tabular-nums text-[#1F6E4A]">
                        {item.engagementRate}%
                      </td>
                      <td className="py-3 pl-3 text-xs">
                        <span
                          className={`font-medium ${
                            isAboveAvg ? 'text-[#1F6E4A]' : 'text-[#8A5300]'
                          }`}
                        >
                          {isAboveAvg ? 'Di atas rata-rata' : 'Perlu optimasi jam'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Loop Back to Re-Analysis / Next Cycle CTA */}
      <section className="bg-white border border-[#E8E2D9] rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-[#1F2421]">
            Gunakan Hasil Evaluasi untuk Siklus Berikutnya
          </h3>
          <p className="text-xs sm:text-sm text-[#5C615D] mt-0.5">
            Terapkan temuan hari ({summary.bestDay}) dan jam terbaik ({summary.bestTime} WIB) ke mesin analisis agar penjadwalan konten berikutnya semakin optimal.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onApplyEvaluationAndReanalyze(buildInsight())}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#5336CC] bg-[#F3F0FF] hover:bg-[#E7E0FF] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Terapkan & Analisis Ulang</span>
          </button>
          <button
            type="button"
            onClick={() => onCreateNewFromInsight(buildInsight())}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#6D4AFF] hover:bg-[#5734E6] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>Rencanakan Konten Baru</span>
          </button>
        </div>
      </section>
    </div>
  );
}
