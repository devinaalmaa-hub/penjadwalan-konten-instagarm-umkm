import {
  ArrowRight,
  CalendarCheck2,
  CalendarX2,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { formatDateISO } from '../../data/seedData';
import { ContentItem } from '../../types/planner';
import { formatTanggalIndo, getDayNameIndo } from '../../utils/analytics';
import { InteractiveCalendar } from '../InteractiveCalendar';
import { StatusLabel } from '../StatusLabel';

interface ScheduleViewProps {
  contents: ContentItem[];
  activeContentId: string | null;
  onSelectContent: (id: string) => void;
  onSaveSchedule: (contentId: string, date: string, time: string) => void;
  onCancelSchedule: (contentId: string) => void;
  onProceedToPublish: () => void;
}

const PRESET_TIMES = ['09:00', '12:00', '15:00', '18:00', '19:00', '19:30', '20:00'];

export function ScheduleView({
  contents,
  activeContentId,
  onSelectContent,
  onSaveSchedule,
  onCancelSchedule,
  onProceedToPublish,
}: ScheduleViewProps) {
  const defaultItem =
    contents.find((c) => c.id === activeContentId) ||
    contents.find((c) => c.status === 'Menunggu publikasi') ||
    contents[0] ||
    null;

  const [selectedId, setSelectedId] = useState<string>(defaultItem?.id || '');
  const selectedContent = contents.find((c) => c.id === selectedId) || defaultItem;

  const [currentMonth, setCurrentMonth] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    selectedContent?.scheduledDate || selectedContent?.plannedDate || formatDateISO(new Date())
  );
  const [selectedTime, setSelectedTime] = useState<string>(
    () => selectedContent?.scheduledTime || selectedContent?.recommendedTime || '19:00'
  );
  const [feedbackMsg, setFeedbackMsg] = useState<string>('');

  useEffect(() => {
    if (activeContentId) {
      setSelectedId(activeContentId);
      const found = contents.find((c) => c.id === activeContentId);
      if (found) {
        const dt = found.scheduledDate || found.plannedDate;
        setSelectedDate(dt);
        setSelectedTime(found.scheduledTime || found.recommendedTime || '19:00');
        const [y, m] = dt.split('-').map(Number);
        if (y && m) {
          setCurrentMonth(new Date(y, m - 1, 1));
        }
      }
    }
  }, [activeContentId]);

  const handleSelectItem = (id: string) => {
    setSelectedId(id);
    onSelectContent(id);
    const found = contents.find((c) => c.id === id);
    if (found) {
      setSelectedDate(found.scheduledDate || found.plannedDate);
      setSelectedTime(found.scheduledTime || found.recommendedTime || '19:00');
    }
    setFeedbackMsg('');
  };

  const conflictItem = contents.find(
    (c) =>
      c.id !== selectedContent?.id &&
      c.status === 'Terjadwal' &&
      c.scheduledDate === selectedDate &&
      c.scheduledTime === selectedTime
  );

  const itemsOnSelectedDate = contents.filter(
    (c) => (c.scheduledDate || c.plannedDate) === selectedDate
  );

  const scheduledList = contents
    .filter((c) => c.status === 'Terjadwal')
    .sort((a, b) =>
      `${a.scheduledDate || ''} ${a.scheduledTime || ''}`.localeCompare(
        `${b.scheduledDate || ''} ${b.scheduledTime || ''}`
      )
    );

  const handleSubmitSchedule = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedContent) return;
    onSaveSchedule(selectedContent.id, selectedDate, selectedTime);
    setFeedbackMsg(
      `Jadwal "${selectedContent.productName}" ditetapkan untuk ${formatTanggalIndo(
        selectedDate,
        true
      )} pukul ${selectedTime} WIB.`
    );
  };

  return (
    <div className="space-y-6">
      {feedbackMsg && (
        <div className="bg-[#E9F5EE] border border-[#2F855A]/30 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-[#1F6E4A]">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{feedbackMsg}</span>
          </div>
          <button
            type="button"
            onClick={onProceedToPublish}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2F855A] hover:bg-[#246A47] rounded-xl whitespace-nowrap cursor-pointer"
          >
            <span>Lanjut ke Publikasi Konten</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Interactive Calendar */}
        <section className="xl:col-span-7 bg-white border border-[#E8E2D9] rounded-2xl p-5 sm:p-6">
          <div className="mb-4">
            <h2 className="text-base font-bold text-[#1F2421]">
              Kalender Penentuan Jadwal Unggahan
            </h2>
            <p className="text-xs text-[#5C615D] mt-0.5">
              Klik tanggal di kalender untuk memilih hari publikasi atau melihat konten yang sudah terjadwal.
            </p>
          </div>

          <InteractiveCalendar
            contents={contents}
            currentMonth={currentMonth}
            onChangeMonth={setCurrentMonth}
            selectedDate={selectedDate}
            onSelectDate={(dateISO) => {
              setSelectedDate(dateISO);
              setFeedbackMsg('');
            }}
          />

          <div className="mt-5 pt-4 border-t border-[#EAE4DA]">
            <div className="text-xs font-semibold text-[#1F2421] mb-2">
              Konten pada {formatTanggalIndo(selectedDate, true)} ({itemsOnSelectedDate.length})
            </div>
            {itemsOnSelectedDate.length === 0 ? (
              <p className="text-xs text-[#5C615D]">
                Tanggal ini masih kosong dan tersedia untuk jadwal baru.
              </p>
            ) : (
              <div className="space-y-2">
                {itemsOnSelectedDate.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#FAF7F2] border border-[#EAE4DA]"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#1F2421]">
                        {item.productName} — {item.title}
                      </div>
                      <div className="text-[11px] text-[#5C615D]">
                        {item.contentType} · {item.scheduledTime ? `Pukul ${item.scheduledTime} WIB` : 'Belum dijadwalkan'}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusLabel status={item.status} />
                      <button
                        type="button"
                        onClick={() => handleSelectItem(item.id)}
                        className="text-xs font-semibold text-[#6D4AFF] hover:underline cursor-pointer"
                      >
                        Pilih
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Scheduling Control Panel */}
        <section className="xl:col-span-5 bg-white border border-[#E8E2D9] rounded-2xl p-5 sm:p-6 space-y-5">
          <div>
            <h3 className="text-base font-bold text-[#1F2421]">
              Atur Tanggal & Jam Publikasi
            </h3>
            <p className="text-xs text-[#5C615D] mt-0.5">
              Tetapkan jadwal konten menggunakan rekomendasi waktu terbaik yang telah disetujui.
            </p>
          </div>

          {!selectedContent ? (
            <p className="text-sm text-[#5C615D]">Belum ada konten tersedia.</p>
          ) : (
            <form onSubmit={handleSubmitSchedule} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#1F2421] mb-1.5">
                  Pilih Konten
                </label>
                <select
                  value={selectedContent.id}
                  onChange={(e) => handleSelectItem(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#DFD8CE] rounded-xl focus:outline-none focus:border-[#6D4AFF] focus:bg-white"
                >
                  {contents.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.productName} ({c.status})
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#EAE4DA] text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[#5C615D]">Status Validasi Waktu</span>
                  <span
                    className={`font-semibold ${
                      selectedContent.optimalApproved ? 'text-[#1F6E4A]' : 'text-[#8A5300]'
                    }`}
                  >
                    {selectedContent.optimalApproved
                      ? 'Sudah Disetujui Optimal'
                      : 'Belum Divalidasi'}
                  </span>
                </div>
                {selectedContent.recommendedDay && selectedContent.recommendedTime && (
                  <div className="flex items-center justify-between">
                    <span className="text-[#5C615D]">Rekomendasi Terbaik</span>
                    <span className="font-mono font-semibold text-[#5336CC]">
                      {selectedContent.recommendedDay}, {selectedContent.recommendedTime} WIB
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1F2421] mb-1.5">
                  Tanggal Unggah ({getDayNameIndo(selectedDate)})
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#FAF7F2] border border-[#DFD8CE] rounded-xl focus:outline-none focus:border-[#6D4AFF] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1F2421] mb-1.5">
                  Jam Publikasi (WIB)
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {PRESET_TIMES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setSelectedTime(t)}
                      className={`px-2.5 py-1.5 text-xs font-mono rounded-lg border transition-colors cursor-pointer ${
                        selectedTime === t
                          ? 'bg-[#6D4AFF] text-white border-[#6D4AFF]'
                          : 'bg-[#FAF7F2] text-[#1F2421] border-[#E8E2D9] hover:bg-[#EFE9DF]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <Clock
                    className="w-4 h-4 text-[#7A7E7B] absolute left-3 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="time"
                    value={selectedTime}
                    onChange={(e) => setSelectedTime(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2.5 text-sm font-mono bg-[#FAF7F2] border border-[#DFD8CE] rounded-xl focus:outline-none focus:border-[#6D4AFF] focus:bg-white"
                  />
                </div>
              </div>

              {conflictItem && (
                <div className="p-3 rounded-xl bg-[#FEF3C7] border border-[#D97706]/30 text-xs text-[#8A5300]">
                  Peringatan: Konten "{conflictItem.productName}" sudah terjadwal pada tanggal dan jam yang sama. Sebaiknya geser jam unggah agar tidak saling bersaing.
                </div>
              )}

              <div className="pt-2 space-y-2.5">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#6D4AFF] hover:bg-[#5734E6] rounded-xl transition-colors cursor-pointer"
                >
                  <CalendarCheck2 className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {selectedContent.status === 'Terjadwal'
                      ? 'Perbarui Jadwal Unggahan'
                      : 'Simpan Jadwal Unggahan'}
                  </span>
                </button>

                {selectedContent.status === 'Terjadwal' && (
                  <button
                    type="button"
                    onClick={() => {
                      onCancelSchedule(selectedContent.id);
                      setFeedbackMsg(
                        `Jadwal "${selectedContent.productName}" dibatalkan dan dikembalikan ke Menunggu publikasi.`
                      );
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-[#B42318] bg-[#FEECEB] hover:bg-[#FAD4D1] rounded-xl transition-colors cursor-pointer"
                  >
                    <CalendarX2 className="w-4 h-4" aria-hidden="true" />
                    <span>Batalkan Jadwal Konten Ini</span>
                  </button>
                )}
              </div>
            </form>
          )}
        </section>
      </div>

      {/* Scheduled Queue Overview */}
      <section className="bg-white border border-[#E8E2D9] rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-bold text-[#1F2421]">
              Seluruh Jadwal Konten Terkonfirmasi ({scheduledList.length})
            </h3>
            <p className="text-xs text-[#5C615D] mt-0.5">
              Daftar konten yang sudah memiliki tanggal dan jam publikasi tetap.
            </p>
          </div>
          <button
            type="button"
            onClick={onProceedToPublish}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#5336CC] bg-[#F3F0FF] hover:bg-[#E7E0FF] rounded-xl whitespace-nowrap cursor-pointer"
          >
            <span>Buka Halaman Publikasi</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {scheduledList.length === 0 ? (
          <p className="text-sm text-[#5C615D] py-4">
            Belum ada konten berstatus Terjadwal. Gunakan formulir di atas untuk menjadwalkan konten.
          </p>
        ) : (
          <div className="divide-y divide-[#EAE4DA]">
            {scheduledList.map((item) => (
              <div
                key={item.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="text-sm font-semibold text-[#1F2421]">
                    {item.productName} — {item.title}
                  </div>
                  <div className="text-xs text-[#5C615D] font-mono tabular-nums mt-0.5">
                    {formatTanggalIndo(item.scheduledDate, true)} · Pukul{' '}
                    {item.scheduledTime || '19:00'} WIB · {item.contentType}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelectItem(item.id)}
                    className="px-3 py-1.5 text-xs font-medium text-[#1F2421] bg-[#FAF7F2] hover:bg-[#EFE9DF] border border-[#E8E2D9] rounded-lg cursor-pointer"
                  >
                    Ubah Jadwal
                  </button>
                  <button
                    type="button"
                    onClick={() => onCancelSchedule(item.id)}
                    className="px-3 py-1.5 text-xs font-medium text-[#B42318] bg-[#FEECEB] hover:bg-[#FAD4D1] rounded-lg cursor-pointer"
                  >
                    Batalkan
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
