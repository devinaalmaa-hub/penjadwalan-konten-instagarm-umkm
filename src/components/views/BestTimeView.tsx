import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock3,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ContentItem, EvaluationInsight, UmkmProfile } from '../../types/planner';
import { computeTimeRecommendations, formatTanggalIndo } from '../../utils/analytics';

interface BestTimeViewProps {
  contents: ContentItem[];
  activeContentId: string | null;
  onSelectContent: (id: string) => void;
  profile: UmkmProfile;
  appliedInsight: EvaluationInsight | null;
  parameterBoost: number;
  onRejectNotOptimal: (reason: string) => void;
  onApproveOptimal: (
    contentId: string,
    day: string,
    time: string,
    score: number
  ) => void;
}

export function BestTimeView({
  contents,
  activeContentId,
  onSelectContent,
  profile,
  appliedInsight,
  parameterBoost,
  onRejectNotOptimal,
  onApproveOptimal,
}: BestTimeViewProps) {
  const activeContent =
    contents.find((c) => c.id === activeContentId) || contents[0] || null;

  const [minOptimalThreshold, setMinOptimalThreshold] = useState<number>(85);

  const recommendations = useMemo(() => {
    if (!activeContent) return [];
    return computeTimeRecommendations(
      activeContent,
      contents,
      profile.followersCount,
      appliedInsight,
      parameterBoost
    );
  }, [activeContent, contents, profile.followersCount, appliedInsight, parameterBoost]);

  const [selectedRecId, setSelectedRecId] = useState<string>('rec-1');

  useEffect(() => {
    if (recommendations.length > 0) {
      setSelectedRecId(recommendations[0].id);
    }
  }, [activeContent?.id, recommendations.length]);

  if (!activeContent) {
    return (
      <div className="bg-white border border-[#E8E2D9] rounded-2xl p-8 text-center text-sm text-[#5C615D]">
        Belum ada konten untuk dianalisis. Silakan buat konten terlebih dahulu pada tahap 01.
      </div>
    );
  }

  const chosenRec =
    recommendations.find((r) => r.id === selectedRecId) || recommendations[0];

  const isOptimal =
    chosenRec &&
    chosenRec.matchScore >= minOptimalThreshold &&
    !chosenRec.hasConflict;

  return (
    <div className="space-y-6">
      {/* Content Selection & Context */}
      <section className="bg-white border border-[#E8E2D9] rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs text-[#5C615D]">
            Konten Terpilih · {activeContent.contentType} · Prioritas {activeContent.priority} · Target Rencana {formatTanggalIndo(activeContent.plannedDate)}
          </div>
          <h2 className="text-lg font-bold text-[#1F2421]">
            {activeContent.productName} — {activeContent.title}
          </h2>
          <p className="text-xs text-[#5C615D]">
            Aturan unggahan: {activeContent.rules}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div>
            <label className="block text-[11px] text-[#5C615D] mb-1">
              Ganti Konten
            </label>
            <select
              value={activeContent.id}
              onChange={(e) => onSelectContent(e.target.value)}
              className="px-3 py-2 text-xs bg-[#FAF7F2] border border-[#DFD8CE] rounded-xl focus:outline-none focus:border-[#6D4AFF]"
            >
              {contents.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.productName} ({c.status})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-[#5C615D] mb-1">
              Standar Skor Optimal
            </label>
            <select
              value={minOptimalThreshold}
              onChange={(e) => setMinOptimalThreshold(Number(e.target.value))}
              className="px-3 py-2 text-xs font-mono bg-[#FAF7F2] border border-[#DFD8CE] rounded-xl focus:outline-none focus:border-[#6D4AFF]"
            >
              <option value={80}>Minimal 80/100 (Standar)</option>
              <option value={85}>Minimal 85/100 (Direkomendasikan)</option>
              <option value={92}>Minimal 92/100 (Ketat)</option>
            </select>
          </div>
        </div>
      </section>

      {/* Recommendations Table & Visual Bar Comparison */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className="xl:col-span-7 bg-white border border-[#E8E2D9] rounded-2xl p-5 sm:p-6">
          <div className="mb-4">
            <h3 className="text-base font-bold text-[#1F2421]">
              Rekomendasi Hari & Jam Unggah Terbaik
            </h3>
            <p className="text-xs text-[#5C615D] mt-0.5">
              Pilih salah satu kandidat waktu unggah di bawah untuk dievaluasi optimalitasnya.
            </p>
          </div>

          <div className="space-y-3">
            {recommendations.map((rec, index) => {
              const isSelected = rec.id === chosenRec?.id;
              return (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => setSelectedRecId(rec.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#6D4AFF] bg-[#F5F2FF]'
                      : 'border-[#EAE4DA] bg-[#FAF7F2]/50 hover:bg-[#FAF7F2]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <Clock3
                        className={`w-4 h-4 shrink-0 ${
                          isSelected ? 'text-[#6D4AFF]' : 'text-[#5C615D]'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="text-sm font-bold text-[#1F2421]">
                        Pilihan #{index + 1}: {rec.day}, Pukul {rec.time} WIB
                      </span>
                    </div>
                    <span
                      className={`text-sm font-mono font-bold tabular-nums ${
                        rec.matchScore >= minOptimalThreshold
                          ? 'text-[#1F6E4A]'
                          : 'text-[#8A5300]'
                      }`}
                    >
                      Skor {rec.matchScore}/100
                    </span>
                  </div>

                  {/* Visual progress bar */}
                  <div className="mt-2.5 h-2 w-full bg-[#EAE4DA] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        rec.matchScore >= minOptimalThreshold
                          ? 'bg-[#2F855A]'
                          : 'bg-[#D97706]'
                      }`}
                      style={{ width: `${rec.matchScore}%` }}
                    />
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C615D]">
                    <span>{rec.reason}</span>
                    <span className="font-mono tabular-nums text-[#1F2421]">
                      Est. jangkauan {rec.estimatedReach.toLocaleString('id-ID')} · ~
                      {rec.estimatedEngagement} interaksi
                    </span>
                  </div>

                  {rec.hasConflict && (
                    <div className="mt-2 text-xs font-medium text-[#B42318]">
                      Perhatian: Sudah ada konten lain terjadwal pada tanggal rencana di jam {rec.time} WIB.
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Flowchart Decision Diamond: Apakah Waktu Unggah Sudah Optimal? */}
        <section className="xl:col-span-5 bg-white border border-[#E8E2D9] rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="text-xs font-medium text-[#5336CC]">
              Gerbang Validasi Alur Kerja
            </div>
            <h3 className="text-lg font-bold text-[#1F2421] mt-1">
              Apakah Waktu Unggah Sudah Optimal?
            </h3>
            <p className="text-xs text-[#5C615D] mt-1">
              Sesuai alur kerja penjadwalan, lanjutkan ke penentuan tanggal hanya jika waktu unggah sudah dinilai optimal.
            </p>

            {chosenRec && (
              <div
                className={`mt-5 p-4 rounded-xl border ${
                  isOptimal
                    ? 'bg-[#E9F5EE] border-[#2F855A]/30'
                    : 'bg-[#FEF3C7] border-[#D97706]/30'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {isOptimal ? (
                    <CheckCircle2
                      className="w-5 h-5 text-[#1F6E4A] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <AlertTriangle
                      className="w-5 h-5 text-[#8A5300] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                  <div>
                    <div
                      className={`text-sm font-bold ${
                        isOptimal ? 'text-[#1F6E4A]' : 'text-[#8A5300]'
                      }`}
                    >
                      {isOptimal
                        ? 'Status: Waktu Unggah Sudah Optimal'
                        : 'Status: Waktu Unggah Belum Optimal'}
                    </div>
                    <p className="text-xs mt-1 text-[#1F2421]">
                      Slot dipilih: <span className="font-semibold">{chosenRec.day}, {chosenRec.time} WIB</span> (Skor{' '}
                      <span className="font-mono font-semibold tabular-nums">
                        {chosenRec.matchScore}/100
                      </span>
                      , target minimal {minOptimalThreshold}/100).
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-5 space-y-2.5 text-xs">
              <div className="flex items-center justify-between py-2 border-b border-[#EAE4DA]">
                <span className="text-[#5C615D]">Kecocokan Audiens & Jam Aktif</span>
                <span className="font-mono font-semibold tabular-nums text-[#1F2421]">
                  {chosenRec && chosenRec.matchScore >= minOptimalThreshold
                    ? 'Memenuhi Syarat'
                    : 'Di Bawah Standar'}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-[#EAE4DA]">
                <span className="text-[#5C615D]">Bentrokan Jadwal di Tanggal Rencana</span>
                <span className="font-mono font-semibold text-[#1F2421]">
                  {chosenRec?.hasConflict ? 'Ada Bentrokan' : 'Aman (Tidak Bentrok)'}
                </span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-[#5C615D]">Kesesuaian Prioritas ({activeContent.priority})</span>
                <span className="font-semibold text-[#1F6E4A]">Sesuai</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-[#EAE4DA] space-y-3">
            <button
              type="button"
              onClick={() =>
                chosenRec &&
                onApproveOptimal(
                  activeContent.id,
                  chosenRec.day,
                  chosenRec.time,
                  chosenRec.matchScore
                )
              }
              disabled={!chosenRec}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#2F855A] hover:bg-[#246A47] disabled:opacity-50 rounded-xl transition-colors cursor-pointer"
            >
              <span>Ya, Waktu Optimal — Lanjut ke Jadwal</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() =>
                onRejectNotOptimal(
                  `Slot ${chosenRec?.day} ${chosenRec?.time} WIB (skor ${chosenRec?.matchScore}) dikembalikan untuk penyesuaian segmen audiens atau bobot prime-time.`
                )
              }
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#8A5300] bg-[#FEF3C7] hover:bg-[#FDE68A] border border-[#D97706]/30 rounded-xl transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Tidak, Belum Optimal — Kembali ke Analisis</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
