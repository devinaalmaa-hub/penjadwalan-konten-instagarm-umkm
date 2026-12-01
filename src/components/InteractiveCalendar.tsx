import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo } from 'react';
import { formatDateISO } from '../data/seedData';
import { ContentItem } from '../types/planner';
import { getMonthYearIndo } from '../utils/analytics';

interface InteractiveCalendarProps {
  contents: ContentItem[];
  currentMonth: Date;
  onChangeMonth: (nextMonth: Date) => void;
  selectedDate: string;
  onSelectDate: (dateISO: string) => void;
  compact?: boolean;
}

const WEEKDAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export function InteractiveCalendar({
  contents,
  currentMonth,
  onChangeMonth,
  selectedDate,
  onSelectDate,
  compact = false,
}: InteractiveCalendarProps) {
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const todayISO = formatDateISO(new Date());

  const calendarCells = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const startWeekday = firstDay.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: Array<{ dateISO: string | null; dayNum: number | null }> = [];
    for (let i = 0; i < startWeekday; i++) {
      cells.push({ dateISO: null, dayNum: null });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const dt = new Date(year, month, day);
      cells.push({ dateISO: formatDateISO(dt), dayNum: day });
    }
    while (cells.length % 7 !== 0) {
      cells.push({ dateISO: null, dayNum: null });
    }
    return cells;
  }, [year, month]);

  const contentsByDate = useMemo(() => {
    const map: Record<string, ContentItem[]> = {};
    for (const item of contents) {
      const targetDate = item.scheduledDate || item.plannedDate;
      if (!targetDate) continue;
      if (!map[targetDate]) map[targetDate] = [];
      map[targetDate].push(item);
    }
    return map;
  }, [contents]);

  const handlePrevMonth = () => {
    onChangeMonth(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    onChangeMonth(new Date(year, month + 1, 1));
  };

  const handleToday = () => {
    const now = new Date();
    onChangeMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    onSelectDate(formatDateISO(now));
  };

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h3 className="text-base font-semibold text-[#1F2421]">
          {getMonthYearIndo(year, month)}
        </h3>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToday}
            className="px-3 py-1.5 text-xs font-medium text-[#5C615D] bg-[#FAF7F2] hover:bg-[#EFE9DF] border border-[#E8E2D9] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Hari Ini
          </button>
          <div className="flex items-center border border-[#E8E2D9] rounded-lg bg-white overflow-hidden">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Bulan sebelumnya"
              className="p-2 text-[#5C615D] hover:bg-[#FAF7F2] hover:text-[#1F2421] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Bulan berikutnya"
              className="p-2 text-[#5C615D] hover:bg-[#FAF7F2] hover:text-[#1F2421] transition-colors border-l border-[#E8E2D9] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-1">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="py-1.5 text-center text-xs font-medium text-[#5C615D]"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {calendarCells.map((cell, idx) => {
          if (!cell.dateISO || !cell.dayNum) {
            return (
              <div
                key={`empty-${idx}`}
                className={`${compact ? 'min-h-[54px]' : 'min-h-[78px]'} rounded-lg bg-[#FAF7F2]/50`}
              />
            );
          }

          const dayItems = contentsByDate[cell.dateISO] || [];
          const isSelected = cell.dateISO === selectedDate;
          const isToday = cell.dateISO === todayISO;

          return (
            <button
              key={cell.dateISO}
              type="button"
              onClick={() => onSelectDate(cell.dateISO!)}
              className={`group flex flex-col items-start justify-between p-1.5 sm:p-2 rounded-lg border text-left transition-all cursor-pointer ${
                compact ? 'min-h-[54px]' : 'min-h-[78px]'
              } ${
                isSelected
                  ? 'border-[#6D4AFF] bg-[#F5F2FF]'
                  : isToday
                    ? 'border-[#2F855A] bg-[#F1F9F5]'
                    : 'border-[#EAE4DA] bg-white hover:border-[#C9C0B3] hover:bg-[#FAF7F2]'
              }`}
            >
              <div className="w-full flex items-center justify-between gap-1">
                <span
                  className={`text-xs font-mono tabular-nums ${
                    isSelected
                      ? 'font-bold text-[#5336CC]'
                      : isToday
                        ? 'font-bold text-[#1F6E4A]'
                        : 'font-medium text-[#1F2421]'
                  }`}
                >
                  {cell.dayNum}
                </span>
                {dayItems.length > 0 && (
                  <span className="text-[10px] font-mono tabular-nums text-[#5C615D]">
                    {dayItems.length}
                  </span>
                )}
              </div>

              {dayItems.length > 0 && (
                <div className="w-full mt-1 space-y-0.5">
                  {dayItems.slice(0, compact ? 1 : 2).map((item) => {
                    const colorBar =
                      item.status === 'Sudah dipublikasikan'
                        ? 'bg-[#E9F5EE] text-[#1F6E4A]'
                        : item.status === 'Terjadwal'
                          ? 'bg-[#EFEAFF] text-[#5336CC]'
                          : item.status === 'Gagal dipublikasikan'
                            ? 'bg-[#FEECEB] text-[#B42318]'
                            : 'bg-[#FEF3C7] text-[#8A5300]';

                    return (
                      <div
                        key={item.id}
                        className={`w-full truncate rounded px-1 py-0.5 text-[10px] font-medium ${colorBar}`}
                        title={`${item.scheduledTime || 'Rencana'} · ${item.productName}`}
                      >
                        {item.scheduledTime ? `${item.scheduledTime} ` : ''}
                        {item.productName}
                      </div>
                    );
                  })}
                  {dayItems.length > (compact ? 1 : 2) && (
                    <div className="text-[10px] text-[#5C615D] px-0.5">
                      +{dayItems.length - (compact ? 1 : 2)} lainnya
                    </div>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#5C615D]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#EFEAFF] border border-[#6D4AFF]/40 inline-block" />
          <span>Terjadwal</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#E9F5EE] border border-[#2F855A]/40 inline-block" />
          <span>Sudah dipublikasikan</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#FEF3C7] border border-[#D97706]/40 inline-block" />
          <span>Menunggu publikasi</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#FEECEB] border border-[#DC2626]/40 inline-block" />
          <span>Gagal</span>
        </span>
      </div>
    </div>
  );
}
