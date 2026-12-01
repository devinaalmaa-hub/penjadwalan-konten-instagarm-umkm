import {
  ContentItem,
  ContentType,
  DailyActivityPoint,
  HourlyActivityPoint,
  UmkmProfile,
} from '../types/planner';

export function formatDateISO(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function offsetDateISO(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return formatDateISO(d);
}

export const DEFAULT_UMKM_PROFILE: UmkmProfile = {
  businessName: 'Kedai Kopi & Kue Sari',
  category: 'Kuliner & Minuman Lokal',
  instagramHandle: '@kedaikopisari.id',
  followersCount: 4850,
  location: 'Bandung, Jawa Barat',
};

export const AUDIENCE_PRESETS: string[] = [
  'Pekerja Kantoran & Mahasiswa (19–32 thn)',
  'Ibu Rumah Tangga & Keluarga Muda (25–42 thn)',
  'Pecinta Kuliner Lokal & Wisatawan (20–45 thn)',
  'Pelaku Usaha & Komunitas UMKM (24–45 thn)',
];

export const CAPTION_TEMPLATES: Array<{
  label: string;
  contentType: ContentType;
  template: string;
}> = [
  {
    label: 'Promo Produk Baru',
    contentType: 'Feed',
    template:
      'Kenalan yuk sama varian terbaru kami! Dibuat dari bahan pilihan berkualitas untuk temani aktivitasmu hari ini.\n\nHarga spesial minggu ini cuma Rp25.000!\nPesan langsung lewat link di bio atau DM kami ya.',
  },
  {
    label: 'Di Balik Layar (Reels)',
    contentType: 'Reels',
    template:
      'Proses pembuatan produk favorit pelanggan kami dari awal sampai siap kirim. Setiap detail dijaga kebersihan dan rasanya!\n\nKamu paling suka varian yang mana? Tulis di kolom komentar ya!',
  },
  {
    label: 'Flash Sale / Pengingat (Story)',
    contentType: 'Story',
    template:
      'Khusus hari ini sampai jam 20.00 WIB! Stok terbatas cuma 20 paket. Klik stiker DM atau link pemesanan sebelum kehabisan.',
  },
];

export function createInitialContents(): ContentItem[] {
  const now = new Date().toISOString();

  return [
    {
      id: 'cnt-101',
      productName: 'Kopi Susu Gula Aren Literan',
      title: 'Promo Bundling Hemat Pagi Hari',
      caption:
        'Awali minggu produktifmu dengan Kopi Susu Gula Aren 1 Liter! Lebih hemat 20% untuk pemesanan sebelum jam 11.00 WIB. Pesan via link bio atau DM sekarang.',
      contentType: 'Reels',
      platform: 'Instagram',
      plannedDate: offsetDateISO(-9),
      scheduledDate: offsetDateISO(-9),
      scheduledTime: '19:00',
      priority: 'Tinggi',
      targetAudience: 'Pekerja Kantoran & Mahasiswa (19–32 thn)',
      rules: 'Cantumkan harga promo di 3 detik pertama video, wajib tag lokasi Bandung, maksimal 5 hashtag.',
      status: 'Sudah dipublikasikan',
      recommendedDay: 'Jumat',
      recommendedTime: '19:00',
      optimalApproved: true,
      optimalScore: 94,
      publishedAt: `${offsetDateISO(-9)}T19:02:00`,
      engagement: {
        likes: 384,
        comments: 46,
        shares: 62,
        saves: 118,
        reach: 4120,
      },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'cnt-102',
      productName: 'Kue Lapis Legit Pandan',
      title: 'Testimoni Pelanggan & Tekstur Lembut',
      caption:
        'Terima kasih Kak Rina sudah pesan Kue Lapis Legit Pandan untuk acara keluarga! Lembutnya terasa di setiap gigitan, tanpa bahan pengawet.',
      contentType: 'Feed',
      platform: 'Instagram',
      plannedDate: offsetDateISO(-6),
      scheduledDate: offsetDateISO(-6),
      scheduledTime: '12:00',
      priority: 'Sedang',
      targetAudience: 'Ibu Rumah Tangga & Keluarga Muda (25–42 thn)',
      rules: 'Gunakan foto carousel minimal 3 slide, sertakan ukuran loyang dan cara pemesanan.',
      status: 'Sudah dipublikasikan',
      recommendedDay: 'Rabu',
      recommendedTime: '12:00',
      optimalApproved: true,
      optimalScore: 87,
      publishedAt: `${offsetDateISO(-6)}T12:05:00`,
      engagement: {
        likes: 215,
        comments: 29,
        shares: 18,
        saves: 64,
        reach: 2650,
      },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'cnt-103',
      productName: 'Paket Hampers Lebaran & Akhir Tahun',
      title: 'Unboxing Paket Hampers Eksklusif',
      caption:
        'Bingung cari bingkisan manis untuk kerabat atau rekan kerja? Paket Hampers Kedai Sari siap kirim dengan kartu ucapan gratis!',
      contentType: 'Reels',
      platform: 'Instagram',
      plannedDate: offsetDateISO(-3),
      scheduledDate: offsetDateISO(-3),
      scheduledTime: '19:30',
      priority: 'Tinggi',
      targetAudience: 'Ibu Rumah Tangga & Keluarga Muda (25–42 thn)',
      rules: 'Tampilkan daftar isi paket dalam teks layar, durasi video 15–25 detik.',
      status: 'Sudah dipublikasikan',
      recommendedDay: 'Sabtu',
      recommendedTime: '19:30',
      optimalApproved: true,
      optimalScore: 91,
      publishedAt: `${offsetDateISO(-3)}T19:30:00`,
      engagement: {
        likes: 452,
        comments: 58,
        shares: 84,
        saves: 149,
        reach: 4890,
      },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'cnt-104',
      productName: 'Matcha Latte Oat Milk',
      title: 'Behind The Scene Racikan Matcha Asli',
      caption:
        'Pakai bubuk matcha Uji asli dipadukan oat milk creamy. Cocok buat kamu yang butuh segar tanpa bikin deg-degan!',
      contentType: 'Story',
      platform: 'Instagram',
      plannedDate: offsetDateISO(-1),
      scheduledDate: offsetDateISO(-1),
      scheduledTime: '15:00',
      priority: 'Rendah',
      targetAudience: 'Pekerja Kantoran & Mahasiswa (19–32 thn)',
      rules: 'Tambahkan stiker polling "Tim Kopi vs Tim Matcha" dan tautan pemesanan.',
      status: 'Gagal dipublikasikan',
      recommendedDay: 'Minggu',
      recommendedTime: '15:00',
      optimalApproved: true,
      optimalScore: 76,
      failureReason: 'Video aset belum terunggah penuh karena ukuran file melebihi batas.',
      engagement: {
        likes: 0,
        comments: 0,
        shares: 0,
        saves: 0,
        reach: 0,
      },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'cnt-105',
      productName: 'Brownies Panggang Almond',
      title: 'Promo Jumat Manis Diskon 15%',
      caption:
        'Jumat berkah lebih manis dengan Brownies Panggang Almond! Renyah di luar, lumer di dalam. Diskon 15% khusus pemesanan hari ini.',
      contentType: 'Feed',
      platform: 'Instagram',
      plannedDate: offsetDateISO(2),
      scheduledDate: offsetDateISO(2),
      scheduledTime: '19:00',
      priority: 'Tinggi',
      targetAudience: 'Pecinta Kuliner Lokal & Wisatawan (20–45 thn)',
      rules: 'Wajib sertakan kode voucher JUMATMANIS pada slide pertama dan caption.',
      status: 'Terjadwal',
      recommendedDay: 'Jumat',
      recommendedTime: '19:00',
      optimalApproved: true,
      optimalScore: 93,
      engagement: {
        likes: 0,
        comments: 0,
        shares: 0,
        saves: 0,
        reach: 0,
      },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'cnt-106',
      productName: 'Paket Ngopi Sore (Kopi + Risoles)',
      title: 'Rekomendasi Teman Kerja Sore Ini',
      caption:
        'Jam 3 sore mulai ngantuk? Paket Ngopi Sore isi 1 Es Kopi Susu + 2 Risoles Mayo cuma Rp32.000. Pesan sekarang, langsung antar!',
      contentType: 'Story',
      platform: 'Instagram',
      plannedDate: offsetDateISO(4),
      scheduledDate: offsetDateISO(4),
      scheduledTime: '12:30',
      priority: 'Sedang',
      targetAudience: 'Pekerja Kantoran & Mahasiswa (19–32 thn)',
      rules: 'Upload maksimal pukul 13.00 sebelum jam istirahat siang selesai.',
      status: 'Terjadwal',
      recommendedDay: 'Kamis',
      recommendedTime: '12:30',
      optimalApproved: true,
      optimalScore: 84,
      engagement: {
        likes: 0,
        comments: 0,
        shares: 0,
        saves: 0,
        reach: 0,
      },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'cnt-107',
      productName: 'Bolu Gulung Keju Spesial',
      title: 'Tips Menyimpan Kue Agar Tahan 5 Hari',
      caption:
        'Banyak yang tanya gimana cara menyimpan Bolu Gulung Keju biar tetap lembut? Simak 3 tips mudah ini dan simpan postingannya ya!',
      contentType: 'Feed',
      platform: 'Instagram',
      plannedDate: offsetDateISO(6),
      priority: 'Sedang',
      targetAudience: 'Ibu Rumah Tangga & Keluarga Muda (25–42 thn)',
      rules: 'Format edukasi carousel, ajak audiens klik Save di akhir slide.',
      status: 'Menunggu publikasi',
      optimalApproved: false,
      engagement: {
        likes: 0,
        comments: 0,
        shares: 0,
        saves: 0,
        reach: 0,
      },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'cnt-108',
      productName: 'Es Cokelat Klasik',
      title: 'Flash Promo Weekend Beli 2 Gratis 1',
      caption:
        'Akhir pekan makin seru bareng teman dan keluarga! Beli 2 Es Cokelat Klasik gratis 1 ukuran reguler khusus dine-in & takeaway.',
      contentType: 'Reels',
      platform: 'Instagram',
      plannedDate: offsetDateISO(8),
      priority: 'Tinggi',
      targetAudience: 'Pecinta Kuliner Lokal & Wisatawan (20–45 thn)',
      rules: 'Sertakan jam buka toko dan syarat promo dengan jelas di caption.',
      status: 'Menunggu publikasi',
      optimalApproved: false,
      engagement: {
        likes: 0,
        comments: 0,
        shares: 0,
        saves: 0,
        reach: 0,
      },
      createdAt: now,
      updatedAt: now,
    },
  ];
}

export const BASE_DAILY_ACTIVITY: DailyActivityPoint[] = [
  { day: 'Senin', shortDay: 'Sen', activityIndex: 66, avgEngagementRate: 4.1, avgInteractions: 245 },
  { day: 'Selasa', shortDay: 'Sel', activityIndex: 72, avgEngagementRate: 4.6, avgInteractions: 280 },
  { day: 'Rabu', shortDay: 'Rab', activityIndex: 79, avgEngagementRate: 5.2, avgInteractions: 332 },
  { day: 'Kamis', shortDay: 'Kam', activityIndex: 82, avgEngagementRate: 5.5, avgInteractions: 365 },
  { day: 'Jumat', shortDay: 'Jum', activityIndex: 94, avgEngagementRate: 6.8, avgInteractions: 492 },
  { day: 'Sabtu', shortDay: 'Sab', activityIndex: 91, avgEngagementRate: 6.4, avgInteractions: 468 },
  { day: 'Minggu', shortDay: 'Min', activityIndex: 76, avgEngagementRate: 4.9, avgInteractions: 310 },
];

export const BASE_HOURLY_ACTIVITY: HourlyActivityPoint[] = [
  { hour: '07:00', activityScore: 42, engagementScore: 38, label: 'Pagi Berangkat' },
  { hour: '09:00', activityScore: 54, engagementScore: 48, label: 'Aktif Pagi' },
  { hour: '12:00', activityScore: 81, engagementScore: 76, label: 'Istirahat Siang' },
  { hour: '15:00', activityScore: 67, engagementScore: 62, label: 'Sore Santai' },
  { hour: '18:00', activityScore: 86, engagementScore: 83, label: 'Pulang Kerja' },
  { hour: '19:00', activityScore: 96, engagementScore: 94, label: 'Prime Time Malam' },
  { hour: '20:00', activityScore: 92, engagementScore: 89, label: 'Prime Time Malam' },
  { hour: '21:00', activityScore: 74, engagementScore: 68, label: 'Malam Akhir' },
];
