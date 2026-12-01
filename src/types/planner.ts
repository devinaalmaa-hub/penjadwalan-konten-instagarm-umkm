export type ContentType = 'Feed' | 'Reels' | 'Story';

export type PriorityLevel = 'Rendah' | 'Sedang' | 'Tinggi';

export type PublishStatus =
  | 'Menunggu publikasi'
  | 'Terjadwal'
  | 'Sudah dipublikasikan'
  | 'Gagal dipublikasikan';

export type NavTabId =
  | 'dashboard'
  | 'konten'
  | 'analisis'
  | 'rekomendasi'
  | 'jadwal'
  | 'publikasi'
  | 'engagement'
  | 'evaluasi';

export interface EngagementMetrics {
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  reach: number;
}

export interface ContentItem {
  id: string;
  productName: string;
  title: string;
  caption: string;
  contentType: ContentType;
  platform: 'Instagram';
  plannedDate: string; // YYYY-MM-DD
  scheduledDate?: string; // YYYY-MM-DD
  scheduledTime?: string; // HH:mm
  priority: PriorityLevel;
  targetAudience: string;
  rules: string;
  status: PublishStatus;
  recommendedDay?: string;
  recommendedTime?: string;
  optimalApproved: boolean;
  optimalScore?: number;
  failureReason?: string;
  publishedAt?: string;
  engagement: EngagementMetrics;
  createdAt: string;
  updatedAt: string;
}

export interface UmkmProfile {
  businessName: string;
  category: string;
  instagramHandle: string;
  followersCount: number;
  location: string;
}

export interface DailyActivityPoint {
  day: string;
  shortDay: string;
  activityIndex: number; // 0-100
  avgEngagementRate: number; // percentage
  avgInteractions: number;
}

export interface HourlyActivityPoint {
  hour: string; // "06:00" .. "22:00"
  activityScore: number; // 0-100
  engagementScore: number; // 0-100
  label: string;
}

export interface TimeRecommendation {
  id: string;
  day: string;
  time: string;
  matchScore: number; // 0-100
  estimatedReach: number;
  estimatedEngagement: number;
  reason: string;
  hasConflict: boolean;
}

export interface EvaluationInsight {
  appliedAt: string;
  bestDay: string;
  bestTime: string;
  bestContentType: ContentType;
  note: string;
}
