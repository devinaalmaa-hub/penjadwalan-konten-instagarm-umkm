import { AlertCircle, CalendarClock, CheckCircle2, Clock } from 'lucide-react';
import { PriorityLevel, PublishStatus } from '../types/planner';

interface StatusLabelProps {
  status: PublishStatus;
}

export function StatusLabel({ status }: StatusLabelProps) {
  switch (status) {
    case 'Sudah dipublikasikan':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1F6E4A] bg-[#E9F5EE] px-2.5 py-1 rounded-md whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Sudah dipublikasikan</span>
        </span>
      );
    case 'Terjadwal':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5336CC] bg-[#EFEAFF] px-2.5 py-1 rounded-md whitespace-nowrap">
          <CalendarClock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Terjadwal</span>
        </span>
      );
    case 'Gagal dipublikasikan':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B42318] bg-[#FEECEB] px-2.5 py-1 rounded-md whitespace-nowrap">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Gagal dipublikasikan</span>
        </span>
      );
    case 'Menunggu publikasi':
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8A5300] bg-[#FEF3C7] px-2.5 py-1 rounded-md whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Menunggu publikasi</span>
        </span>
      );
  }
}

export function getPriorityTextClass(priority: PriorityLevel): string {
  switch (priority) {
    case 'Tinggi':
      return 'text-[#5336CC] font-semibold';
    case 'Sedang':
      return 'text-[#1F6E4A] font-medium';
    case 'Rendah':
    default:
      return 'text-[#5C615D] font-normal';
  }
}
