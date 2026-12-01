import {
  ArrowRight,
  Edit3,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { AUDIENCE_PRESETS, CAPTION_TEMPLATES, offsetDateISO } from '../../data/seedData';
import {
  ContentItem,
  ContentType,
  PriorityLevel,
  PublishStatus,
} from '../../types/planner';
import { formatTanggalIndo } from '../../utils/analytics';
import { getPriorityTextClass, StatusLabel } from '../StatusLabel';

interface ContentInputViewProps {
  contents: ContentItem[];
  onSaveContent: (data: Omit<ContentItem, 'id' | 'createdAt' | 'updatedAt' | 'engagement' | 'optimalApproved' | 'status'>, editId?: string) => string;
  onDeleteContent: (id: string) => void;
  onProceedToAnalysis: (id: string) => void;
  openCreateSignal: number;
}

interface ContentFormState {
  productName: string;
  title: string;
  caption: string;
  contentType: ContentType;
  platform: 'Instagram';
  plannedDate: string;
  priority: PriorityLevel;
  targetAudience: string;
  rules: string;
}

function getEmptyForm(): ContentFormState {
  return {
    productName: '',
    title: '',
    caption: '',
    contentType: 'Feed',
    platform: 'Instagram',
    plannedDate: offsetDateISO(3),
    priority: 'Sedang',
    targetAudience: AUDIENCE_PRESETS[0],
    rules: 'Sertakan harga dan ajakan pesan di bio, gunakan maksimal 5 hashtag relevan.',
  };
}

export function ContentInputView({
  contents,
  onSaveContent,
  onDeleteContent,
  onProceedToAnalysis,
  openCreateSignal,
}: ContentInputViewProps) {
  const [form, setForm] = useState<ContentFormState>(() => getEmptyForm());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState<boolean>(true);
  const [formError, setFormError] = useState<string>('');
  const [savedNotice, setSavedNotice] = useState<{ id: string; productName: string } | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<ContentType | 'Semua'>('Semua');
  const [statusFilter, setStatusFilter] = useState<PublishStatus | 'Semua'>('Semua');
  const [deleteTarget, setDeleteTarget] = useState<ContentItem | null>(null);

  useEffect(() => {
    if (openCreateSignal > 0) {
      setEditingId(null);
      setForm(getEmptyForm());
      setShowForm(true);
      setFormError('');
    }
  }, [openCreateSignal]);

  const filteredContents = useMemo(() => {
    return contents.filter((item) => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        item.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.caption.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = typeFilter === 'Semua' || item.contentType === typeFilter;
      const matchesStatus = statusFilter === 'Semua' || item.status === statusFilter;
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [contents, searchQuery, typeFilter, statusFilter]);

  const handleEdit = (item: ContentItem) => {
    setEditingId(item.id);
    setForm({
      productName: item.productName,
      title: item.title,
      caption: item.caption,
      contentType: item.contentType,
      platform: item.platform,
      plannedDate: item.plannedDate,
      priority: item.priority,
      targetAudience: item.targetAudience,
      rules: item.rules,
    });
    setShowForm(true);
    setFormError('');
    setSavedNotice(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.productName.trim() || !form.title.trim() || !form.caption.trim()) {
      setFormError('Mohon lengkapi nama produk, judul konten, dan caption Instagram.');
      return;
    }
    if (!form.plannedDate) {
      setFormError('Mohon pilih tanggal rencana publikasi.');
      return;
    }

    const savedId = onSaveContent(
      {
        productName: form.productName.trim(),
        title: form.title.trim(),
        caption: form.caption.trim(),
        contentType: form.contentType,
        platform: 'Instagram',
        plannedDate: form.plannedDate,
        priority: form.priority,
        targetAudience: form.targetAudience.trim() || AUDIENCE_PRESETS[0],
        rules: form.rules.trim() || 'Tidak ada aturan khusus.',
      },
      editingId ?? undefined
    );

    setSavedNotice({ id: savedId, productName: form.productName.trim() });
    setEditingId(null);
    setForm(getEmptyForm());
    setFormError('');
  };

  const applyTemplate = (tplText: string, type: ContentType) => {
    setForm((prev) => ({
      ...prev,
      contentType: type,
      caption: tplText,
    }));
  };

  return (
    <div className="space-y-6">
      {/* Form Section */}
      <section className="bg-white border border-[#E8E2D9] rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#1F2421]">
              {editingId ? 'Ubah Data Konten Promosi' : 'Formulir Input Data Konten Promosi'}
            </h2>
            <p className="text-xs sm:text-sm text-[#5C615D] mt-0.5">
              Tahap 1 dari alur penjadwalan: lengkapi detail produk, bobot prioritas, target audiens, dan aturan unggahan.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (editingId) {
                setEditingId(null);
                setForm(getEmptyForm());
              }
              setShowForm((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1F2421] bg-[#FAF7F2] hover:bg-[#EFE9DF] border border-[#E8E2D9] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
          >
            {showForm ? (
              <>
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sembunyikan Formulir</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tampilkan Formulir</span>
              </>
            )}
          </button>
        </div>

        {savedNotice && (
          <div className="mt-4 p-4 rounded-xl bg-[#E9F5EE] border border-[#2F855A]/25 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs sm:text-sm text-[#1F6E4A]">
              Konten <span className="font-semibold">"{savedNotice.productName}"</span> berhasil disimpan. Lanjutkan ke analisis waktu aktif audiens?
            </div>
            <button
              type="button"
              onClick={() => onProceedToAnalysis(savedNotice.id)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2F855A] hover:bg-[#246A47] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Lanjut ke Analisis Audiens</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {showForm && (
          <form onSubmit={handleSubmit} className="mt-5 space-y-5">
            {formError && (
              <div className="p-3 rounded-xl bg-[#FEECEB] text-xs text-[#B42318] border border-[#B42318]/20">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#1F2421] mb-1.5">
                  Nama Produk yang Dipromosikan <span className="text-[#B42318]">*</span>
                </label>
                <input
                  type="text"
                  value={form.productName}
                  onChange={(e) => setForm({ ...form, productName: e.target.value })}
                  placeholder="Contoh: Keripik Tempe Renyah 200gr"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2]/60 border border-[#DFD8CE] rounded-xl focus:outline-none focus:border-[#6D4AFF] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1F2421] mb-1.5">
                  Judul atau Tema Konten <span className="text-[#B42318]">*</span>
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Contoh: Promo Paket Hemat Akhir Pekan"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2]/60 border border-[#DFD8CE] rounded-xl focus:outline-none focus:border-[#6D4AFF] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <label className="block text-xs font-semibold text-[#1F2421]">
                  Deskripsi atau Caption Instagram <span className="text-[#B42318]">*</span>
                </label>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-[#5C615D]">Pakai contoh pemula:</span>
                  {CAPTION_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.label}
                      type="button"
                      onClick={() => applyTemplate(tpl.template, tpl.contentType)}
                      className="px-2.5 py-1 text-[11px] font-medium text-[#5336CC] bg-[#F3F0FF] hover:bg-[#E7E0FF] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {tpl.label}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                rows={4}
                value={form.caption}
                onChange={(e) => setForm({ ...form, caption: e.target.value })}
                placeholder="Tulis caption yang menarik, jelaskan manfaat produk, harga, dan cara pemesanan..."
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2]/60 border border-[#DFD8CE] rounded-xl focus:outline-none focus:border-[#6D4AFF] focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#1F2421] mb-1.5">
                  Jenis Konten
                </label>
                <select
                  value={form.contentType}
                  onChange={(e) =>
                    setForm({ ...form, contentType: e.target.value as ContentType })
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2]/60 border border-[#DFD8CE] rounded-xl focus:outline-none focus:border-[#6D4AFF] focus:bg-white"
                >
                  <option value="Feed">Feed (Foto / Carousel)</option>
                  <option value="Reels">Reels (Video Singkat)</option>
                  <option value="Story">Story (24 Jam)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1F2421] mb-1.5">
                  Platform Media Sosial
                </label>
                <input
                  type="text"
                  value="Instagram"
                  readOnly
                  className="w-full px-3.5 py-2.5 text-sm bg-[#EFE9DF]/60 text-[#5C615D] border border-[#DFD8CE] rounded-xl cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1F2421] mb-1.5">
                  Tanggal Rencana Publikasi
                </label>
                <input
                  type="date"
                  value={form.plannedDate}
                  onChange={(e) => setForm({ ...form, plannedDate: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#FAF7F2]/60 border border-[#DFD8CE] rounded-xl focus:outline-none focus:border-[#6D4AFF] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1F2421] mb-1.5">
                  Bobot / Prioritas Konten
                </label>
                <select
                  value={form.priority}
                  onChange={(e) =>
                    setForm({ ...form, priority: e.target.value as PriorityLevel })
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2]/60 border border-[#DFD8CE] rounded-xl focus:outline-none focus:border-[#6D4AFF] focus:bg-white"
                >
                  <option value="Tinggi">Tinggi (Promo Utama)</option>
                  <option value="Sedang">Sedang (Reguler)</option>
                  <option value="Rendah">Rendah (Pendukung)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#1F2421] mb-1.5">
                  Target Audiens
                </label>
                <select
                  value={AUDIENCE_PRESETS.includes(form.targetAudience) ? form.targetAudience : '__custom'}
                  onChange={(e) => {
                    if (e.target.value !== '__custom') {
                      setForm({ ...form, targetAudience: e.target.value });
                    }
                  }}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2]/60 border border-[#DFD8CE] rounded-xl focus:outline-none focus:border-[#6D4AFF] focus:bg-white"
                >
                  {AUDIENCE_PRESETS.map((aud) => (
                    <option key={aud} value={aud}>
                      {aud}
                    </option>
                  ))}
                  {!AUDIENCE_PRESETS.includes(form.targetAudience) && (
                    <option value="__custom">{form.targetAudience}</option>
                  )}
                </select>
                <input
                  type="text"
                  value={form.targetAudience}
                  onChange={(e) => setForm({ ...form, targetAudience: e.target.value })}
                  placeholder="Atau ketik segmen audiens khusus..."
                  className="mt-2 w-full px-3.5 py-2 text-xs bg-[#FAF7F2]/40 border border-[#EAE4DA] rounded-lg focus:outline-none focus:border-[#6D4AFF] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1F2421] mb-1.5">
                  Aturan atau Ketentuan Unggahan
                </label>
                <textarea
                  rows={3}
                  value={form.rules}
                  onChange={(e) => setForm({ ...form, rules: e.target.value })}
                  placeholder="Contoh: Wajib tampilkan logo usaha, tag lokasi toko, dan sertakan link WhatsApp."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2]/60 border border-[#DFD8CE] rounded-xl focus:outline-none focus:border-[#6D4AFF] focus:bg-white"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-[#EAE4DA]">
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setForm(getEmptyForm());
                  }}
                  className="px-4 py-2 text-sm font-medium text-[#5C615D] bg-[#FAF7F2] hover:bg-[#EFE9DF] border border-[#E8E2D9] rounded-xl transition-colors cursor-pointer"
                >
                  Batal Ubah
                </button>
              )}
              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#6D4AFF] hover:bg-[#5734E6] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
              >
                {editingId ? 'Simpan Perubahan Konten' : 'Simpan Data Konten'}
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Content List & CRUD Table */}
      <section className="bg-white border border-[#E8E2D9] rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
          <div>
            <h3 className="text-base font-bold text-[#1F2421]">
              Daftar Konten Promosi ({filteredContents.length})
            </h3>
            <p className="text-xs text-[#5C615D] mt-0.5">
              Kelola, perbarui, hapus, atau lanjutkan konten ke tahap analisis waktu aktif audiens.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search
                className="w-4 h-4 text-[#7A7E7B] absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari produk atau judul..."
                className="pl-9 pr-3 py-2 text-xs bg-[#FAF7F2] border border-[#E8E2D9] rounded-xl focus:outline-none focus:border-[#6D4AFF] focus:bg-white w-52"
              />
            </div>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as ContentType | 'Semua')}
              aria-label="Filter jenis konten"
              className="px-3 py-2 text-xs bg-[#FAF7F2] border border-[#E8E2D9] rounded-xl focus:outline-none focus:border-[#6D4AFF]"
            >
              <option value="Semua">Semua Jenis</option>
              <option value="Feed">Feed</option>
              <option value="Reels">Reels</option>
              <option value="Story">Story</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as PublishStatus | 'Semua')}
              aria-label="Filter status konten"
              className="px-3 py-2 text-xs bg-[#FAF7F2] border border-[#E8E2D9] rounded-xl focus:outline-none focus:border-[#6D4AFF]"
            >
              <option value="Semua">Semua Status</option>
              <option value="Menunggu publikasi">Menunggu publikasi</option>
              <option value="Terjadwal">Terjadwal</option>
              <option value="Sudah dipublikasikan">Sudah dipublikasikan</option>
              <option value="Gagal dipublikasikan">Gagal dipublikasikan</option>
            </select>
          </div>
        </div>

        {filteredContents.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-[#DFD8CE] rounded-xl bg-[#FAF7F2]/50">
            <p className="text-sm text-[#5C615D]">
              Tidak ada konten yang sesuai dengan filter saat ini.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setTypeFilter('Semua');
                setStatusFilter('Semua');
              }}
              className="mt-3 px-4 py-2 text-xs font-semibold text-[#6D4AFF] bg-[#F3F0FF] rounded-xl cursor-pointer"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#EAE4DA]">
            {filteredContents.map((item) => (
              <article
                key={item.id}
                className="py-4 first:pt-0 last:pb-0 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-bold text-[#1F2421]">
                      {item.productName} — {item.title}
                    </h4>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5C615D]">
                    <span>{item.contentType}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.platform}</span>
                    <span aria-hidden="true">·</span>
                    <span className={getPriorityTextClass(item.priority)}>
                      Prioritas {item.priority}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      Rencana: {formatTanggalIndo(item.plannedDate)}
                    </span>
                    {item.scheduledDate && item.scheduledTime && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-[#5336CC]">
                          Jadwal: {formatTanggalIndo(item.scheduledDate)} {item.scheduledTime} WIB
                        </span>
                      </>
                    )}
                  </div>

                  <p className="text-xs text-[#3A403D] line-clamp-2 pt-0.5">
                    {item.caption}
                  </p>
                  <div className="text-[11px] text-[#7A7E7B]">
                    Audiens: {item.targetAudience} · Aturan: {item.rules}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <StatusLabel status={item.status} />

                  <button
                    type="button"
                    onClick={() => onProceedToAnalysis(item.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#5336CC] bg-[#F3F0FF] hover:bg-[#E7E0FF] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>Analisis</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleEdit(item)}
                    aria-label={`Ubah ${item.productName}`}
                    className="p-2 text-[#5C615D] hover:text-[#1F2421] bg-[#FAF7F2] hover:bg-[#EFE9DF] border border-[#E8E2D9] rounded-lg transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    aria-label={`Hapus ${item.productName}`}
                    className="p-2 text-[#B42318] hover:bg-[#FEECEB] bg-[#FAF7F2] border border-[#E8E2D9] rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white border border-[#E8E2D9] rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-base font-bold text-[#1F2421]">
              Hapus Data Konten?
            </h3>
            <p className="text-sm text-[#5C615D]">
              Konten <span className="font-semibold text-[#1F2421]">"{deleteTarget.productName} — {deleteTarget.title}"</span> akan dihapus permanen dari daftar perencanaan.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-xs font-medium text-[#5C615D] bg-[#FAF7F2] hover:bg-[#EFE9DF] border border-[#E8E2D9] rounded-xl cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteContent(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#B42318] hover:bg-[#911B12] rounded-xl cursor-pointer"
              >
                Ya, Hapus Konten
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
