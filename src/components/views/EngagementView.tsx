import {
  ArrowRight,
  Bookmark,
  Edit3,
  Heart,
  MessageCircle,
  Share2,
  Sparkles,
} from 'lucide-react';
import { FormEvent, useState } from 'react';
import { ContentItem, EngagementMetrics, UmkmProfile } from '../../types/planner';
import {
  formatTanggalIndo,
  getEngagementRate,
  getTotalEngagement,
} from '../../utils/analytics';
import { EngagementComparisonChart } from '../charts/SvgCharts';

interface EngagementViewProps {
  contents: ContentItem[];
  profile: UmkmProfile;
  onUpdateEngagement: (id: string, metrics: EngagementMetrics) => void;
  onSimulateBoost: (id: string) => void;
  onProceedToEvaluation: () => void;
}

export function EngagementView({
  contents,
  profile,
  onUpdateEngagement,
  onSimulateBoost,
  onProceedToEvaluation,
}: EngagementViewProps) {
  const published = contents.filter((c) => c.status === 'Sudah dipublikasikan');
  const [editingItem, setEditingItem] = useState<ContentItem | null>(null);
  const [formMetrics, setFormMetrics] = useState<EngagementMetrics>({
    likes: 0,
    comments: 0,
    shares: 0,
    saves: 0,
    reach: 0,
  });

  const totals = published.reduce(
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

  const totalEngagement = getTotalEngagement(totals);

  const chartData = published.map((item) => ({
    id: item.id,
    label: item.productName,
    likes: item.engagement.likes,
    comments: item.engagement.comments,
    shares: item.engagement.shares,
    saves: item.engagement.saves,
  }));

  const openEditor = (item: ContentItem) => {
    setEditingItem(item);
    setFormMetrics({ ...item.engagement });
  };

  const handleSaveMetrics = (e: FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    onUpdateEngagement(editingItem.id, {
      likes: Math.max(0, Number(formMetrics.likes) || 0),
      comments: Math.max(0, Number(formMetrics.comments) || 0),
      shares: Math.max(0, Number(formMetrics.shares) || 0),
      saves: Math.max(0, Number(formMetrics.saves) || 0),
      reach: Math.max(0, Number(formMetrics.reach) || 0),
    });
    setEditingItem(null);
  };

  return (
    <div className="space-y-6">
      {/* 5 Summary Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-[#E8E2D9] rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-[#5C615D]">
            <span>Likes</span>
            <Heart className="w-4 h-4 text-[#6D4AFF]" aria-hidden="true" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#1F2421]">
            {totals.likes.toLocaleString('id-ID')}
          </div>
        </div>

        <div className="bg-white border border-[#E8E2D9] rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-[#5C615D]">
            <span>Komentar</span>
            <MessageCircle className="w-4 h-4 text-[#6D4AFF]" aria-hidden="true" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#1F2421]">
            {totals.comments.toLocaleString('id-ID')}
          </div>
        </div>

        <div className="bg-white border border-[#E8E2D9] rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-[#5C615D]">
            <span>Shares</span>
            <Share2 className="w-4 h-4 text-[#2F855A]" aria-hidden="true" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#1F2421]">
            {totals.shares.toLocaleString('id-ID')}
          </div>
        </div>

        <div className="bg-white border border-[#E8E2D9] rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-[#5C615D]">
            <span>Saves</span>
            <Bookmark className="w-4 h-4 text-[#2F855A]" aria-hidden="true" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#1F2421]">
            {totals.saves.toLocaleString('id-ID')}
          </div>
        </div>

        <div className="col-span-2 lg:col-span-1 bg-[#F3F0FF] border border-[#6D4AFF]/25 rounded-2xl p-4 sm:p-5">
          <div className="text-xs font-medium text-[#5336CC]">Total Engagement</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#1F2421]">
            {totalEngagement.toLocaleString('id-ID')}
          </div>
          <div className="text-[11px] text-[#5336CC] mt-0.5">
            Dari {published.length} konten tayang
          </div>
        </div>
      </section>

      {/* Comparison Visual Chart */}
      <section className="bg-white border border-[#E8E2D9] rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-[#1F2421]">
              Perbandingan Performa Antarunggahan
            </h2>
            <p className="text-xs text-[#5C615D] mt-0.5">
              Grafik komposisi Likes, Saves, Shares, dan Komentar untuk setiap konten yang sudah dipublikasikan.
            </p>
          </div>

          <button
            type="button"
            onClick={onProceedToEvaluation}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#6D4AFF] hover:bg-[#5734E6] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>Evaluasi Hasil Publikasi</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <EngagementComparisonChart data={chartData} />
      </section>

      {/* Detailed Table with Edit / Simulate Boost */}
      <section className="bg-white border border-[#E8E2D9] rounded-2xl p-5 sm:p-6">
        <div className="mb-4">
          <h3 className="text-base font-bold text-[#1F2421]">
            Rincian Engagement per Konten
          </h3>
          <p className="text-xs text-[#5C615D] mt-0.5">
            Anda dapat memperbarui angka metrik secara manual sesuai insight Instagram atau menyimulasikan pertumbuhan interaksi.
          </p>
        </div>

        {published.length === 0 ? (
          <div className="py-10 text-center text-sm text-[#5C615D]">
            Belum ada konten berstatus Sudah dipublikasikan. Simulasikan publikasi di menu 05 terlebih dahulu.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EAE4DA] text-xs font-semibold text-[#5C615D]">
                  <th className="py-2.5 pr-4">Produk & Judul</th>
                  <th className="py-2.5 px-3">Tanggal Tayang</th>
                  <th className="py-2.5 px-3 text-right">Likes</th>
                  <th className="py-2.5 px-3 text-right">Komentar</th>
                  <th className="py-2.5 px-3 text-right">Shares</th>
                  <th className="py-2.5 px-3 text-right">Saves</th>
                  <th className="py-2.5 px-3 text-right">Total</th>
                  <th className="py-2.5 px-3 text-right">ER</th>
                  <th className="py-2.5 pl-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE4DA] text-xs sm:text-sm">
                {published.map((item) => {
                  const total = getTotalEngagement(item.engagement);
                  const er = getEngagementRate(item.engagement, profile.followersCount);
                  return (
                    <tr key={item.id} className="hover:bg-[#FAF7F2]">
                      <td className="py-3 pr-4">
                        <div className="font-semibold text-[#1F2421]">
                          {item.productName}
                        </div>
                        <div className="text-xs text-[#5C615D]">
                          {item.contentType} · {item.title}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-xs font-mono tabular-nums text-[#5C615D] whitespace-nowrap">
                        {formatTanggalIndo(item.scheduledDate || item.plannedDate)} ·{' '}
                        {item.scheduledTime || '19:00'}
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
                      <td className="py-3 px-3 text-right font-mono font-bold tabular-nums text-[#5336CC]">
                        {total}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-semibold tabular-nums text-[#1F6E4A]">
                        {er}%
                      </td>
                      <td className="py-3 pl-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onSimulateBoost(item.id)}
                            title="Simulasikan pertambahan interaksi harian"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#1F6E4A] bg-[#E9F5EE] hover:bg-[#D5ECDF] rounded-lg cursor-pointer"
                          >
                            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>+Simulasi</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditor(item)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#1F2421] bg-[#FAF7F2] hover:bg-[#EFE9DF] border border-[#E8E2D9] rounded-lg cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Ubah</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Edit Engagement Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <form
            onSubmit={handleSaveMetrics}
            className="bg-white border border-[#E8E2D9] rounded-2xl max-w-md w-full p-6 space-y-4"
          >
            <div>
              <h3 className="text-base font-bold text-[#1F2421]">
                Perbarui Metrik Engagement
              </h3>
              <p className="text-xs text-[#5C615D] mt-0.5">
                {editingItem.productName} — {editingItem.title}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#1F2421] mb-1">
                  Likes
                </label>
                <input
                  type="number"
                  min={0}
                  value={formMetrics.likes}
                  onChange={(e) =>
                    setFormMetrics({ ...formMetrics, likes: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 text-sm font-mono bg-[#FAF7F2] border border-[#DFD8CE] rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1F2421] mb-1">
                  Komentar
                </label>
                <input
                  type="number"
                  min={0}
                  value={formMetrics.comments}
                  onChange={(e) =>
                    setFormMetrics({ ...formMetrics, comments: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 text-sm font-mono bg-[#FAF7F2] border border-[#DFD8CE] rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1F2421] mb-1">
                  Shares
                </label>
                <input
                  type="number"
                  min={0}
                  value={formMetrics.shares}
                  onChange={(e) =>
                    setFormMetrics({ ...formMetrics, shares: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 text-sm font-mono bg-[#FAF7F2] border border-[#DFD8CE] rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1F2421] mb-1">
                  Saves
                </label>
                <input
                  type="number"
                  min={0}
                  value={formMetrics.saves}
                  onChange={(e) =>
                    setFormMetrics({ ...formMetrics, saves: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 text-sm font-mono bg-[#FAF7F2] border border-[#DFD8CE] rounded-xl"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1F2421] mb-1">
                Jangkauan Akun (Reach)
              </label>
              <input
                type="number"
                min={0}
                value={formMetrics.reach}
                onChange={(e) =>
                  setFormMetrics({ ...formMetrics, reach: Number(e.target.value) })
                }
                className="w-full px-3 py-2 text-sm font-mono bg-[#FAF7F2] border border-[#DFD8CE] rounded-xl"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="px-4 py-2 text-xs font-medium text-[#5C615D] bg-[#FAF7F2] border border-[#E8E2D9] rounded-xl cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-[#6D4AFF] hover:bg-[#5734E6] rounded-xl cursor-pointer"
              >
                Simpan Angka
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
