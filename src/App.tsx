/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CheckCircle2, X } from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { HeaderBar } from './components/HeaderBar';
import { Sidebar } from './components/Sidebar';
import { AudienceAnalysisView } from './components/views/AudienceAnalysisView';
import { BestTimeView } from './components/views/BestTimeView';
import { ContentInputView } from './components/views/ContentInputView';
import { DashboardView } from './components/views/DashboardView';
import { EngagementView } from './components/views/EngagementView';
import { EvaluationView } from './components/views/EvaluationView';
import { PublishView } from './components/views/PublishView';
import { ScheduleView } from './components/views/ScheduleView';
import { createInitialContents, DEFAULT_UMKM_PROFILE } from './data/seedData';
import {
  ContentItem,
  EngagementMetrics,
  EvaluationInsight,
  NavTabId,
  PublishStatus,
  UmkmProfile,
} from './types/planner';

const STORAGE_CONTENTS_KEY = 'umkm_planner_contents_v1';
const STORAGE_PROFILE_KEY = 'umkm_planner_profile_v1';
const STORAGE_INSIGHT_KEY = 'umkm_planner_insight_v1';

function loadStoredContents(): ContentItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_CONTENTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to initial seed data
  }
  return createInitialContents();
}

function loadStoredProfile(): UmkmProfile {
  try {
    const raw = localStorage.getItem(STORAGE_PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.businessName === 'string') {
        return parsed;
      }
    }
  } catch {
    // Fallback to default UMKM profile
  }
  return DEFAULT_UMKM_PROFILE;
}

function loadStoredInsight(): EvaluationInsight | null {
  try {
    const raw = localStorage.getItem(STORAGE_INSIGHT_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // Ignore storage parse error
  }
  return null;
}

export default function App() {
  const [contents, setContents] = useState<ContentItem[]>(loadStoredContents);
  const [profile, setProfile] = useState<UmkmProfile>(loadStoredProfile);
  const [appliedInsight, setAppliedInsight] = useState<EvaluationInsight | null>(
    loadStoredInsight
  );

  const [activeTab, setActiveTab] = useState<NavTabId>('dashboard');
  const [activeContentId, setActiveContentId] = useState<string | null>(() => {
    const list = loadStoredContents();
    return list.find((c) => c.status === 'Menunggu publikasi')?.id || list[0]?.id || null;
  });

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [openCreateSignal, setOpenCreateSignal] = useState(0);
  const [parameterBoost, setParameterBoost] = useState(0);
  const [reanalysisNote, setReanalysisNote] = useState<string | null>(null);

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileDraft, setProfileDraft] = useState<UmkmProfile>(profile);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CONTENTS_KEY, JSON.stringify(contents));
    } catch {
      // Ignore storage quota error
    }
  }, [contents]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage quota error
    }
  }, [profile]);

  useEffect(() => {
    try {
      if (appliedInsight) {
        localStorage.setItem(STORAGE_INSIGHT_KEY, JSON.stringify(appliedInsight));
      } else {
        localStorage.removeItem(STORAGE_INSIGHT_KEY);
      }
    } catch {
      // Ignore storage quota error
    }
  }, [appliedInsight]);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = window.setTimeout(() => setToastMsg(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toastMsg]);

  const activeContent = useMemo(
    () => contents.find((c) => c.id === activeContentId) || null,
    [contents, activeContentId]
  );

  const statusCounts = useMemo(() => {
    return {
      waiting: contents.filter((c) => c.status === 'Menunggu publikasi').length,
      scheduled: contents.filter((c) => c.status === 'Terjadwal').length,
      published: contents.filter((c) => c.status === 'Sudah dipublikasikan').length,
      failed: contents.filter((c) => c.status === 'Gagal dipublikasikan').length,
    };
  }, [contents]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
  };

  const handleNavigate = (tab: NavTabId, contentId?: string) => {
    if (contentId) {
      setActiveContentId(contentId);
    }
    setActiveTab(tab);
  };

  const handleCreateNewContent = () => {
    setActiveTab('konten');
    setOpenCreateSignal((n) => n + 1);
  };

  const handleSaveContent = (
    data: Omit<
      ContentItem,
      'id' | 'createdAt' | 'updatedAt' | 'engagement' | 'optimalApproved' | 'status'
    >,
    editId?: string
  ): string => {
    const now = new Date().toISOString();
    if (editId) {
      setContents((prev) =>
        prev.map((item) =>
          item.id === editId
            ? {
                ...item,
                ...data,
                updatedAt: now,
              }
            : item
        )
      );
      setActiveContentId(editId);
      showToast(`Perubahan konten "${data.productName}" disimpan.`);
      return editId;
    }

    const newId = `cnt-${Date.now().toString(36)}`;
    const newItem: ContentItem = {
      ...data,
      id: newId,
      status: 'Menunggu publikasi',
      optimalApproved: false,
      engagement: { likes: 0, comments: 0, shares: 0, saves: 0, reach: 0 },
      createdAt: now,
      updatedAt: now,
    };
    setContents((prev) => [newItem, ...prev]);
    setActiveContentId(newId);
    showToast(`Konten "${data.productName}" berhasil ditambahkan.`);
    return newId;
  };

  const handleDeleteContent = (id: string) => {
    const target = contents.find((c) => c.id === id);
    setContents((prev) => prev.filter((c) => c.id !== id));
    if (activeContentId === id) {
      const remaining = contents.filter((c) => c.id !== id);
      setActiveContentId(remaining[0]?.id || null);
    }
    if (target) {
      showToast(`Konten "${target.productName}" telah dihapus.`);
    }
  };

  const handleProceedToAnalysis = (id: string) => {
    setActiveContentId(id);
    setReanalysisNote(null);
    setActiveTab('analisis');
  };

  const handleProceedToBestTime = (id: string, boost = 0) => {
    setActiveContentId(id);
    setParameterBoost(boost);
    setActiveTab('rekomendasi');
  };

  const handleRejectNotOptimal = (reason: string) => {
    setReanalysisNote(reason);
    setActiveTab('analisis');
    showToast('Dikembalikan ke tahap Analisis Waktu Aktif Audiens.');
  };

  const handleApproveOptimal = (
    contentId: string,
    day: string,
    time: string,
    score: number
  ) => {
    setContents((prev) =>
      prev.map((item) =>
        item.id === contentId
          ? {
              ...item,
              recommendedDay: day,
              recommendedTime: time,
              optimalScore: score,
              optimalApproved: true,
              updatedAt: new Date().toISOString(),
            }
          : item
      )
    );
    setActiveContentId(contentId);
    setActiveTab('jadwal');
    showToast(`Waktu optimal (${day}, ${time} WIB) disetujui.`);
  };

  const handleSaveSchedule = (contentId: string, date: string, time: string) => {
    setContents((prev) =>
      prev.map((item) =>
        item.id === contentId
          ? {
              ...item,
              scheduledDate: date,
              scheduledTime: time,
              status: 'Terjadwal',
              failureReason: undefined,
              updatedAt: new Date().toISOString(),
            }
          : item
      )
    );
    showToast('Jadwal unggahan konten berhasil disimpan.');
  };

  const handleCancelSchedule = (contentId: string) => {
    setContents((prev) =>
      prev.map((item) =>
        item.id === contentId
          ? {
              ...item,
              scheduledDate: undefined,
              scheduledTime: undefined,
              status: 'Menunggu publikasi',
              updatedAt: new Date().toISOString(),
            }
          : item
      )
    );
    showToast('Jadwal konten dibatalkan.');
  };

  const handleUpdateStatus = (
    id: string,
    nextStatus: PublishStatus,
    failureReason?: string
  ) => {
    setContents((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;

        let nextEngagement = item.engagement;
        if (nextStatus === 'Sudah dipublikasikan' && item.engagement.reach === 0) {
          const mult =
            item.contentType === 'Reels' ? 1.3 : item.contentType === 'Feed' ? 1.0 : 0.78;
          const scoreFactor = (item.optimalScore || 84) / 85;
          nextEngagement = {
            likes: Math.round(210 * mult * scoreFactor),
            comments: Math.round(26 * mult * scoreFactor),
            shares: Math.round(34 * mult * scoreFactor),
            saves: Math.round(68 * mult * scoreFactor),
            reach: Math.round(profile.followersCount * 0.68 * mult * scoreFactor),
          };
        }

        return {
          ...item,
          status: nextStatus,
          failureReason: nextStatus === 'Gagal dipublikasikan' ? failureReason : undefined,
          publishedAt:
            nextStatus === 'Sudah dipublikasikan'
              ? item.publishedAt || new Date().toISOString()
              : item.publishedAt,
          engagement: nextEngagement,
          updatedAt: new Date().toISOString(),
        };
      })
    );
    showToast(`Status konten diperbarui menjadi "${nextStatus}".`);
  };

  const handleUpdateEngagement = (id: string, metrics: EngagementMetrics) => {
    setContents((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              engagement: metrics,
              updatedAt: new Date().toISOString(),
            }
          : item
      )
    );
    showToast('Data engagement konten berhasil diperbarui.');
  };

  const handleSimulateBoost = (id: string) => {
    setContents((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          engagement: {
            likes: item.engagement.likes + 34,
            comments: item.engagement.comments + 5,
            shares: item.engagement.shares + 8,
            saves: item.engagement.saves + 14,
            reach: item.engagement.reach + 320,
          },
          updatedAt: new Date().toISOString(),
        };
      })
    );
    showToast('Simulasi pertumbuhan interaksi ditambahkan.');
  };

  const handleApplyEvaluationAndReanalyze = (insight: EvaluationInsight) => {
    setAppliedInsight(insight);
    setReanalysisNote(
      `Evaluasi diterapkan: Prioritaskan ${insight.bestContentType} di hari ${insight.bestDay} pukul ${insight.bestTime} WIB.`
    );
    setActiveTab('analisis');
    showToast('Hasil evaluasi diterapkan ke mesin analisis.');
  };

  const handleCreateNewFromInsight = (insight: EvaluationInsight) => {
    setAppliedInsight(insight);
    setActiveTab('konten');
    setOpenCreateSignal((n) => n + 1);
    showToast('Insight evaluasi disimpan untuk konten berikutnya.');
  };

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    if (!profileDraft.businessName.trim()) return;
    setProfile({
      ...profileDraft,
      businessName: profileDraft.businessName.trim(),
      instagramHandle: profileDraft.instagramHandle.trim() || '@umkm.id',
      followersCount: Math.max(100, Number(profileDraft.followersCount) || 1000),
    });
    setIsEditingProfile(false);
    showToast('Identitas UMKM berhasil diperbarui.');
  };

  const handleResetDemo = () => {
    const fresh = createInitialContents();
    setContents(fresh);
    setProfile(DEFAULT_UMKM_PROFILE);
    setAppliedInsight(null);
    setReanalysisNote(null);
    setParameterBoost(0);
    setActiveContentId(fresh.find((c) => c.status === 'Menunggu publikasi')?.id || fresh[0].id);
    setShowResetConfirm(false);
    setActiveTab('dashboard');
    showToast('Data simulasi berhasil direset ke awal.');
  };

  return (
    <div className="min-h-screen flex bg-[#FAF7F2] text-[#1F2421]">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={(tab) => setActiveTab(tab)}
        profile={profile}
        onEditProfile={() => {
          setProfileDraft(profile);
          setIsEditingProfile(true);
        }}
        onResetDemo={() => setShowResetConfirm(true)}
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        counts={statusCounts}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <HeaderBar
          activeTab={activeTab}
          activeContent={activeContent}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onCreateNewContent={handleCreateNewContent}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1320px] w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              profile={profile}
              contents={contents}
              onNavigate={handleNavigate}
              onEditProfile={() => {
                setProfileDraft(profile);
                setIsEditingProfile(true);
              }}
            />
          )}

          {activeTab === 'konten' && (
            <ContentInputView
              contents={contents}
              onSaveContent={handleSaveContent}
              onDeleteContent={handleDeleteContent}
              onProceedToAnalysis={handleProceedToAnalysis}
              openCreateSignal={openCreateSignal}
            />
          )}

          {activeTab === 'analisis' && (
            <AudienceAnalysisView
              contents={contents}
              activeContentId={activeContentId}
              onSelectContent={setActiveContentId}
              profile={profile}
              appliedInsight={appliedInsight}
              reanalysisNote={reanalysisNote}
              onProceedToBestTime={handleProceedToBestTime}
            />
          )}

          {activeTab === 'rekomendasi' && (
            <BestTimeView
              contents={contents}
              activeContentId={activeContentId}
              onSelectContent={setActiveContentId}
              profile={profile}
              appliedInsight={appliedInsight}
              parameterBoost={parameterBoost}
              onRejectNotOptimal={handleRejectNotOptimal}
              onApproveOptimal={handleApproveOptimal}
            />
          )}

          {activeTab === 'jadwal' && (
            <ScheduleView
              contents={contents}
              activeContentId={activeContentId}
              onSelectContent={setActiveContentId}
              onSaveSchedule={handleSaveSchedule}
              onCancelSchedule={handleCancelSchedule}
              onProceedToPublish={() => setActiveTab('publikasi')}
            />
          )}

          {activeTab === 'publikasi' && (
            <PublishView
              contents={contents}
              onUpdateStatus={handleUpdateStatus}
              onReschedule={(id) => {
                setActiveContentId(id);
                setActiveTab('jadwal');
              }}
              onProceedToEngagement={() => setActiveTab('engagement')}
            />
          )}

          {activeTab === 'engagement' && (
            <EngagementView
              contents={contents}
              profile={profile}
              onUpdateEngagement={handleUpdateEngagement}
              onSimulateBoost={handleSimulateBoost}
              onProceedToEvaluation={() => setActiveTab('evaluasi')}
            />
          )}

          {activeTab === 'evaluasi' && (
            <EvaluationView
              contents={contents}
              profile={profile}
              onApplyEvaluationAndReanalyze={handleApplyEvaluationAndReanalyze}
              onCreateNewFromInsight={handleCreateNewFromInsight}
            />
          )}
        </main>
      </div>

      {/* Toast Feedback */}
      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 bg-[#1F2421] text-white px-4 py-3 rounded-xl shadow-lg text-xs sm:text-sm max-w-sm"
        >
          <CheckCircle2 className="w-4 h-4 text-[#8FD3B2] shrink-0" aria-hidden="true" />
          <span>{toastMsg}</span>
          <button
            type="button"
            onClick={() => setToastMsg(null)}
            aria-label="Tutup notifikasi"
            className="ml-1 text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Edit UMKM Profile Modal */}
      {isEditingProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <form
            onSubmit={handleSaveProfile}
            className="bg-white border border-[#E8E2D9] rounded-2xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#1F2421]">
                Identitas Usaha UMKM
              </h3>
              <button
                type="button"
                onClick={() => setIsEditingProfile(false)}
                aria-label="Tutup modal"
                className="p-1 text-[#5C615D] hover:text-[#1F2421] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#1F2421] mb-1">
                  Nama Usaha / Brand UMKM
                </label>
                <input
                  type="text"
                  required
                  value={profileDraft.businessName}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, businessName: e.target.value })
                  }
                  className="w-full px-3.5 py-2 text-sm bg-[#FAF7F2] border border-[#DFD8CE] rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1F2421] mb-1">
                  Kategori Produk
                </label>
                <input
                  type="text"
                  value={profileDraft.category}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, category: e.target.value })
                  }
                  className="w-full px-3.5 py-2 text-sm bg-[#FAF7F2] border border-[#DFD8CE] rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1F2421] mb-1">
                    Akun Instagram
                  </label>
                  <input
                    type="text"
                    value={profileDraft.instagramHandle}
                    onChange={(e) =>
                      setProfileDraft({ ...profileDraft, instagramHandle: e.target.value })
                    }
                    className="w-full px-3.5 py-2 text-sm bg-[#FAF7F2] border border-[#DFD8CE] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1F2421] mb-1">
                    Jumlah Pengikut
                  </label>
                  <input
                    type="number"
                    min={100}
                    value={profileDraft.followersCount}
                    onChange={(e) =>
                      setProfileDraft({
                        ...profileDraft,
                        followersCount: Number(e.target.value),
                      })
                    }
                    className="w-full px-3.5 py-2 text-sm font-mono bg-[#FAF7F2] border border-[#DFD8CE] rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1F2421] mb-1">
                  Lokasi Usaha
                </label>
                <input
                  type="text"
                  value={profileDraft.location}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, location: e.target.value })
                  }
                  className="w-full px-3.5 py-2 text-sm bg-[#FAF7F2] border border-[#DFD8CE] rounded-xl"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsEditingProfile(false)}
                className="px-4 py-2 text-xs font-medium text-[#5C615D] bg-[#FAF7F2] border border-[#E8E2D9] rounded-xl cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-[#6D4AFF] hover:bg-[#5734E6] rounded-xl cursor-pointer"
              >
                Simpan Profil
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reset Demo Data Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white border border-[#E8E2D9] rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-base font-bold text-[#1F2421]">
              Reset ke Data Simulasi Awal?
            </h3>
            <p className="text-sm text-[#5C615D]">
              Semua konten yang Anda buat atau ubah akan dikembalikan ke daftar contoh UMKM awal untuk keperluan demonstrasi.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="px-4 py-2 text-xs font-medium text-[#5C615D] bg-[#FAF7F2] border border-[#E8E2D9] rounded-xl cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleResetDemo}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#6D4AFF] hover:bg-[#5734E6] rounded-xl cursor-pointer"
              >
                Ya, Reset Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
