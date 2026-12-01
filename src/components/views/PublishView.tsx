import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Info,
  RotateCcw,
  Send,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ContentItem, PublishStatus } from '../../types/planner';
import { formatTanggalIndo } from '../../utils/analytics';
import { StatusLabel } from '../StatusLabel';

interface PublishViewProps {
  contents: ContentItem[];
  onUpdateStatus: (
    id: string,
    nextStatus: PublishStatus,
    failureReason?: string
  ) => void;
  onReschedule: (id: string) => void;
  onProceedToEngagement: () => void;
}

const STATUS_TABS: Array<PublishStatus | 'Semua'> = [
  'Semua',
  'Terjadwal',
  'Menunggu publikasi',
  'Sudah dipublikasikan',
  'Gagal dipublikasikan',
];

export function PublishView({
  contents,
  onUpdateStatus,
  onReschedule,
  onProceedToEngagement,
}: PublishViewProps) {
  const [statusFilter, setStatusFilter] = useState<PublishStatus | 'Semua'>('Semua');
  const [failingItem, setFailingItem] = useState<ContentItem | null>(null);
  const [failureNote, setFailureNote] = useState<string>(
    'Koneksi internet terputus atau aset visual perlu diperbaiki.'
  );

  const counts = useMemo(() => {
    return {
      Semua: contents.length,
      'Menunggu publikasi': contents.filter((c) => c.status === 'Menunggu publikasi').length,
      Terjadwal: contents.filter((c) => c.status === 'Terjadwal').length,
      'Sudah dipublikasikan': contents.filter((c) => c.status === 'Sudah dipublikasikan').length,
      'Gagal dipublikasikan': contents.filter((c) => c.status === 'Gagal dipublikasikan').length,
    };
  }, [contents]);

  const filtered = useMemo(() => {
    if (statusFilter === 'Semua') return contents;
    return contents.filter((c) => c.status === statusFilter);
  }, [contents, statusFilter]);

  return (
    <div className="space-y-6">
      {/* Honest Simulation Disclaimer */}
      <div className="bg-[#F3F0FF] border border-[#6D4AFF]/25 rounded-2xl p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#5336CC] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-xs sm:text-sm text-[#2E2559]">
          <span className="font-semibold">Mode Simulasi Publikasi Manual:</span> Aplikasi versi awal ini belum terhubung otomatis ke Instagram API. Gunakan tombol ubah status di setiap baris untuk menyimulasikan unggahan berhasil atau mencatat kendala publikasi secara manual.
        </div>
      </div>

      {/* Status Filter Bar */}
      <section className="bg-white border border-[#E8E2D9] rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#FAF7F2] border border-[#E8E2D9] rounded-xl">
            {STATUS_TABS.map((tab) => {
              const isActive = statusFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#1F2421] shadow-xs font-semibold'
                      : 'text-[#5C615D] hover:text-[#1F2421]'
                  }`}
                >
                  {tab} ({counts[tab]})
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onProceedToEngagement}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2F855A] hover:bg-[#246A47] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Pantau Engagement Konten</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {filtered.length === 0 ? (
          <div className="py-10 text-center text-sm text-[#5C615D]">
            Tidak ada konten dengan status "{statusFilter}".
          </div>
        ) : (
          <div className="divide-y divide-[#EAE4DA]">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="py-4 first:pt-0 last:pb-0 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-sm font-bold text-[#1F2421]">
                      {item.productName} — {item.title}
                    </h3>
                    <StatusLabel status={item.status} />
                  </div>

                  <div className="text-xs text-[#5C615D] font-mono tabular-nums">
                    {item.contentType} ·{' '}
                    {item.scheduledDate
                      ? `Jadwal: ${formatTanggalIndo(item.scheduledDate, true)} ${
                          item.scheduledTime || '19:00'
                        } WIB`
                      : `Rencana: ${formatTanggalIndo(item.plannedDate)} (Belum dijadwalkan)`}
                  </div>

                  {item.status === 'Gagal dipublikasikan' && item.failureReason && (
                    <div className="text-xs text-[#B42318]">
                      Catatan kendala: {item.failureReason}
                    </div>
                  )}

                  {item.status === 'Sudah dipublikasikan' && item.publishedAt && (
                    <div className="text-xs text-[#1F6E4A]">
                      Disimulasikan tayang · {item.engagement.likes} likes ·{' '}
                      {item.engagement.comments} komentar · {item.engagement.saves} saves
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {item.status !== 'Sudah dipublikasikan' && (
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(item.id, 'Sudah dipublikasikan')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#2F855A] hover:bg-[#246A47] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Simulasikan Publikasi</span>
                    </button>
                  )}

                  {item.status !== 'Gagal dipublikasikan' &&
                    item.status !== 'Sudah dipublikasikan' && (
                      <button
                        type="button"
                        onClick={() => {
                          setFailingItem(item);
                          setFailureNote('Perlu revisi aset visual atau kendala jaringan saat unggah.');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#B42318] bg-[#FEECEB] hover:bg-[#FAD4D1] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Tandai Gagal</span>
                      </button>
                    )}

                  {item.status === 'Gagal dipublikasikan' && (
                    <button
                      type="button"
                      onClick={() => onReschedule(item.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#5336CC] bg-[#F3F0FF] hover:bg-[#E7E0FF] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <CalendarClock className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Jadwalkan Ulang</span>
                    </button>
                  )}

                  {item.status === 'Sudah dipublikasikan' && (
                    <>
                      <button
                        type="button"
                        onClick={onProceedToEngagement}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#5336CC] bg-[#F3F0FF] hover:bg-[#E7E0FF] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Lihat Engagement</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(item.id, 'Terjadwal')}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#5C615D] bg-[#FAF7F2] hover:bg-[#EFE9DF] border border-[#E8E2D9] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Kembalikan ke Terjadwal</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Failure Note Modal */}
      {failingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white border border-[#E8E2D9] rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-base font-bold text-[#1F2421]">
              Tandai Gagal Dipublikasikan
            </h3>
            <p className="text-xs text-[#5C615D]">
              Catat alasan kendala untuk konten "{failingItem.productName}" agar mudah dijadwalkan ulang.
            </p>
            <textarea
              rows={3}
              value={failureNote}
              onChange={(e) => setFailureNote(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#DFD8CE] rounded-xl focus:outline-none focus:border-[#6D4AFF] focus:bg-white"
            />
            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setFailingItem(null)}
                className="px-4 py-2 text-xs font-medium text-[#5C615D] bg-[#FAF7F2] border border-[#E8E2D9] rounded-xl cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateStatus(failingItem.id, 'Gagal dipublikasikan', failureNote.trim());
                  setFailingItem(null);
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#B42318] hover:bg-[#911B12] rounded-xl cursor-pointer"
              >
                Simpan Status Gagal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
