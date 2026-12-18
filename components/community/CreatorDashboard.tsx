"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import { Plus, Camera, Loader2 } from "lucide-react";
import { DashboardTab, CommunityPost } from "./types";
import { OverviewTab } from "./OverviewTab";
import { ContentManagementTab } from "./ContentManagementTab";
import { MembersTab } from "./MembersTab";
import { MonetizationTab } from "./MonetizationTab";
import { SettingsTab } from "./SettingsTab";
import { CommunityInviteBar } from "./CommunityInviteBar";
import { GalleryPickerModal } from "./modals/GalleryPickerModal";
import type { CreatorCommunityFormData } from "./CreatorCommunityForm";
import { useAuth } from "@/context/AuthContext";
import {
  useCommunityFeed,
  useUpdateCommunity,
} from "@/lib/api/services/community.hooks";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { getMediaBlobUrl } from "@/lib/storage/media-storage";

function normalizeMediaUrl(url?: string | null): string {
  if (!url) return "";
  return url.startsWith("http://res.cloudinary.com")
    ? url.replace("http://", "https://")
    : url;
}

function isVideoMediaUrl(url?: string | null): boolean {
  if (!url) return false;
  const lower = url.toLowerCase();
  return (
    lower.includes("/video/upload/") ||
    lower.includes(".mp4") ||
    lower.includes(".webm") ||
    lower.includes(".mov") ||
    lower.includes(".m4v") ||
    lower.includes(".ogg") ||
    lower.startsWith("data:video/")
  );
}

function formatRelativeTimestamp(iso?: string): string {
  if (!iso) return "Recently";
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return "Recently";
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return new Date(ts).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

interface ManagedCommunityOption {
  id: string;
  slug: string;
  name: string;
  isFree: boolean;
}

interface CreatorDashboardProps {
  initialTab?: DashboardTab;
  community?: CreatorCommunityFormData;
  communitySlug?: string;
  managedCommunities?: ManagedCommunityOption[];
  onSelectCommunity?: (slug: string) => void;
  onCreateNewCommunity?: () => void;
  onUpdateCommunity?: (updates: Partial<CreatorCommunityFormData>) => void;
  onDeleteCommunity?: () => void;
}

const DASHBOARD_TABS: DashboardTab[] = [
  "Overview",
  "Content and feed management",
  "Members",
  "Monetization",
  "Settings",
];

const STORAGE_KEY = "localbuka_creator_posts_v1";
const SEED_PLACEHOLDER_POST_IDS = new Set(["post-1", "post-2"]);

export function CreatorDashboard({
  initialTab = "Members",
  community,
  communitySlug,
  managedCommunities,
  onSelectCommunity,
  onCreateNewCommunity,
  onUpdateCommunity,
  onDeleteCommunity,
}: CreatorDashboardProps) {
  const { user: authUser } = useAuth();
  const { toast } = useToast();
  const updateCommunityMutation = useUpdateCommunity();
  const [activeTab, setActiveTab] = useState<DashboardTab>(initialTab);
  const [isCoverPickerOpen, setIsCoverPickerOpen] = useState(false);

  const realAuthorName =
    authUser?.fullName ||
    authUser?.username ||
    (community?.payoutAccount?.accountName &&
    community.payoutAccount.accountName !== "Tolu Olawale"
      ? community.payoutAccount.accountName
      : community?.name || "Creator");

  const realAuthorHandle = authUser?.username
    ? `@${authUser.username.replace(/^@/, "")}`
    : `@${realAuthorName
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, "_")
        .replace(/_+/g, "_")
        .replace(/^_|_$/g, "")}`;

  const realAuthorAvatar =
    authUser?.avatar ||
    authUser?.image_url ||
    community?.avatar ||
    community?.coverImage ||
    "/images/community/cover-1.jpg";

  const [posts, setPosts] = useState<CommunityPost[]>([]);

  // Restore locally cached posts strictly after mount hydration to prevent SSR mismatch
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const realOnly = parsed
            .filter((p: any) => p && !SEED_PLACEHOLDER_POST_IDS.has(p.id))
            .map((p: CommunityPost) => {
              if (
                p.authorHandle === "@chef_tolu" ||
                p.authorName === "Chef Tolu"
              ) {
                return {
                  ...p,
                  authorName: realAuthorName,
                  authorHandle: realAuthorHandle,
                  authorAvatar: realAuthorAvatar,
                  communityName: community?.name || p.communityName,
                };
              }
              return p;
            });
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setPosts(realOnly);
        }
      }
    } catch {
      // ignore storage errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep existing posts' author handle synced once authUser hydrates from cookies
  useEffect(() => {
    if (!authUser) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPosts((prev) =>
      prev.map((p) => {
        if (
          p.authorHandle === "@chef_tolu" ||
          p.authorName === "Chef Tolu" ||
          p.authorHandle === "@tolu_olawale"
        ) {
          return {
            ...p,
            authorName: realAuthorName,
            authorHandle: realAuthorHandle,
            authorAvatar: realAuthorAvatar,
          };
        }
        return p;
      })
    );
  }, [authUser, realAuthorName, realAuthorHandle, realAuthorAvatar]);

  useEffect(() => {
    if (initialTab) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // Resolve persistent IndexedDB media URLs for local video/image posts on mount
  useEffect(() => {
    void (async () => {
      let changed = false;
      const resolved = await Promise.all(
        posts.map(async (p) => {
          if (p.mediaUrl?.startsWith("idb://")) {
            const blobUrl = await getMediaBlobUrl(p.mediaUrl);
            if (blobUrl) {
              changed = true;
              return { ...p, mediaUrl: blobUrl };
            }
          }
          return p;
        })
      );
      if (changed) {
        setPosts(resolved);
      }
    })();
  }, []);

  const handleUpdatePosts = (nextPosts: CommunityPost[]) => {
    setPosts(nextPosts);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextPosts));
      } catch {
        // ignore quota errors for large data URLs
      }
    }
  };

  const effectiveCommunitySlug =
    communitySlug ||
    (community?.name
      ? community.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "")
      : "");

  const currentCoverImage =
    normalizeMediaUrl(community?.coverImage || community?.avatar) ||
    "/images/community/cover-1.jpg";

  const handleQuickCoverChange = async (nextUrl: string) => {
    if (!effectiveCommunitySlug) return;
    try {
      await updateCommunityMutation.mutateAsync({
        idOrSlug: effectiveCommunitySlug,
        data: { coverImage: nextUrl, avatar: nextUrl },
      });
      onUpdateCommunity?.({ coverImage: nextUrl, avatar: nextUrl });
      toast({
        title: "Cover photo updated",
        description: "Your community cover image is now live.",
      });
    } catch (err: any) {
      toast({
        title: "Failed to update cover photo",
        description:
          err?.response?.data?.message || err?.message || "Please try again.",
        variant: "destructive",
      });
    }
  };

  // Fetch authoritative published posts for this community from the live backend
  const { data: liveFeedData, isLoading: isLoadingFeed } = useCommunityFeed(
    effectiveCommunitySlug,
    { limit: 50 }
  );

  const mergedPosts = useMemo<CommunityPost[]>(() => {
    const backendPosts: CommunityPost[] = (liveFeedData?.items ?? []).map((p) => {
      const mediaUrl = normalizeMediaUrl(p.mediaUrls?.[0] || "");
      const authorFullName = p.author?.fullName || realAuthorName;
      const authorHandleValue = `@${authorFullName
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, "_")
        .replace(/_+/g, "_")
        .replace(/^_|_$/g, "")}`;
      return {
        id: p.id,
        communityName: community?.name || "Community",
        communitySlug: effectiveCommunitySlug,
        communityAvatar:
          normalizeMediaUrl(community?.avatar || community?.coverImage) ||
          "/images/community/cover-1.jpg",
        authorName: authorFullName,
        authorHandle: authorHandleValue,
        authorAvatar:
          normalizeMediaUrl(p.author?.avatar) ||
          normalizeMediaUrl(realAuthorAvatar) ||
          "/images/community/cover-1.jpg",
        timestamp: formatRelativeTimestamp(p.createdAt),
        caption: p.content || "",
        mediaUrl,
        mediaType: isVideoMediaUrl(mediaUrl) ? "video" : "image",
        location: p.location || undefined,
        tags: p.tags || [],
        hashtags: p.hashtags || [],
        likes: String(p.likesCount ?? 0),
        comments: String(p.commentsCount ?? 0),
        bookmarks: String(p.savesCount ?? 0),
        shares: String(p.sharesCount ?? 0),
        isLiked: Boolean(p.hasLiked),
        isBookmarked: Boolean(p.hasSaved),
        isPinned: Boolean(p.isPinned),
      };
    });

    const backendIds = new Set(backendPosts.map((p) => p.id));
    const backendSignatures = new Set(
      backendPosts.map((p) => `${p.caption.trim()}::${p.mediaUrl}`)
    );

    const pendingLocalPosts = posts.filter((p) => {
      if (SEED_PLACEHOLDER_POST_IDS.has(p.id)) return false;
      if (effectiveCommunitySlug && p.communitySlug && p.communitySlug !== effectiveCommunitySlug) {
        return false;
      }
      if (
        !p.communitySlug &&
        community?.name &&
        p.communityName &&
        p.communityName.toLowerCase() !== community.name.toLowerCase()
      ) {
        return false;
      }
      if (backendIds.has(p.id)) return false;
      if (backendSignatures.has(`${(p.caption || "").trim()}::${normalizeMediaUrl(p.mediaUrl)}`)) {
        return false;
      }
      // Once backend has synced, only keep truly unsynced optimistic posts (non-UUID temporary IDs)
      const isUuid =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(p.id);
      if (isUuid && liveFeedData) return false;
      return true;
    });

    return [...pendingLocalPosts, ...backendPosts];
  }, [
    liveFeedData,
    posts,
    community,
    effectiveCommunitySlug,
    realAuthorName,
    realAuthorAvatar,
  ]);

  const isFreeCommunity =
    community?.category === "free" || (community?.pricePerMonth ?? 0) <= 0;

  const visibleTabs = useMemo(
    () =>
      isFreeCommunity
        ? DASHBOARD_TABS.filter((tab) => tab !== "Monetization")
        : DASHBOARD_TABS,
    [isFreeCommunity]
  );

  const effectiveActiveTab: DashboardTab =
    isFreeCommunity && activeTab === "Monetization" ? "Overview" : activeTab;

  return (
    <div className="w-full text-white">
      {/* Desktop Header */}
      <div className="hidden md:block mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={() => setIsCoverPickerOpen(true)}
              disabled={updateCommunityMutation.isPending}
              title="Change community cover photo"
              aria-label="Change community cover photo"
              className="relative h-14 w-14 shrink-0 rounded-2xl overflow-hidden border border-white/15 bg-[#252525] group cursor-pointer disabled:opacity-60"
            >
              <Image
                src={currentCoverImage}
                alt={community?.name || "Community cover"}
                fill
                sizes="56px"
                className="object-cover transition-transform duration-200 group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                {updateCommunityMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[#FFC533]" />
                ) : (
                  <Camera className="h-4 w-4 text-[#FFC533]" />
                )}
              </span>
            </button>
            <div>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                Creator management dashboard
              </h1>
              {community?.name && (
                <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-white/60 mt-1">
                  <span>Managing:</span>
                  {managedCommunities && managedCommunities.length > 1 && onSelectCommunity ? (
                    <select
                      value={effectiveCommunitySlug}
                      onChange={(e) => onSelectCommunity(e.target.value)}
                      aria-label="Select community to manage"
                      className="rounded-lg bg-[#252525] border border-[#f5c94d]/40 px-2.5 py-1 text-xs sm:text-sm font-semibold text-[#f5c94d] focus:outline-none focus:border-[#f5c94d] cursor-pointer"
                    >
                      {managedCommunities.map((item) => (
                        <option key={item.id} value={item.slug} className="bg-[#1c1c1d] text-white">
                          {item.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span className="font-semibold text-[#f5c94d]">
                      {community.name}
                    </span>
                  )}
                  <span>·</span>
                  <span>
                    {isFreeCommunity
                      ? "Free Community"
                      : `₦${Math.max(2000, community.pricePerMonth || 2000).toLocaleString("en-NG")}/${
                          community.billingSchedule === "yearly"
                            ? "yr"
                            : community.billingSchedule === "quarterly"
                            ? "qtr"
                            : "mo"
                        }`}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setIsCoverPickerOpen(true)}
              disabled={updateCommunityMutation.isPending}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/15 hover:border-[#f5c94d]/40 transition-all cursor-pointer disabled:opacity-60"
            >
              {updateCommunityMutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#FFC533]" />
              ) : (
                <Camera className="h-3.5 w-3.5 text-[#FFC533]" />
              )}
              <span>Change Photo</span>
            </button>
            {effectiveCommunitySlug && (
              <CommunityInviteBar
                communitySlug={effectiveCommunitySlug}
                communityName={community?.name}
                variant="pill"
              />
            )}
            {onCreateNewCommunity && (
              <button
                type="button"
                onClick={onCreateNewCommunity}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#f5c94d]/15 border border-[#f5c94d]/40 px-4 py-2 text-xs font-bold text-[#f5c94d] hover:bg-[#f5c94d] hover:text-black transition-all cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                <span>Create / Edit Community Setup</span>
              </button>
            )}
          </div>
        </div>
        <div className="mt-3 border-b border-white/10" />
      </div>

      {/* Mobile Quick Identity & Photo Bar (so creators can change cover photo without opening Settings) */}
      <div className="md:hidden mb-4 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#18181b] px-3.5 py-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setIsCoverPickerOpen(true)}
            disabled={updateCommunityMutation.isPending}
            aria-label="Change community cover photo"
            className="relative h-10 w-10 shrink-0 rounded-xl overflow-hidden border border-white/15 bg-[#252525] cursor-pointer"
          >
            <Image
              src={currentCoverImage}
              alt={community?.name || "Community cover"}
              fill
              sizes="40px"
              className="object-cover"
            />
            <span className="absolute bottom-0.5 right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-black/75 border border-white/20">
              <Camera className="h-2.5 w-2.5 text-[#FFC533]" />
            </span>
          </button>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white truncate">
              {community?.name || "My Community"}
            </p>
            <p className="text-[11px] text-white/55">
              {isFreeCommunity ? "Free Community" : "Paid Community"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsCoverPickerOpen(true)}
          disabled={updateCommunityMutation.isPending}
          className="inline-flex items-center gap-1.5 shrink-0 rounded-full bg-white/10 border border-white/15 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-white/15 cursor-pointer disabled:opacity-60"
        >
          {updateCommunityMutation.isPending ? (
            <Loader2 className="h-3 w-3 animate-spin text-[#FFC533]" />
          ) : (
            <Camera className="h-3 w-3 text-[#FFC533]" />
          )}
          <span>Change Photo</span>
        </button>
      </div>

      {/* Tabs Row (Matches Figma top scrollable dashboard pills on mobile) */}
      <div className="mb-5 sm:mb-7 overflow-x-auto pb-1 scrollbar-none -mx-3 px-3 md:mx-0 md:px-0">
        <div className="flex items-center gap-2 sm:gap-3 min-w-max">
          {visibleTabs.map((tab) => {
            const isActive = effectiveActiveTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "rounded-full px-4 sm:px-5 py-1.5 sm:py-2 text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer whitespace-nowrap",
                  isActive
                    ? "bg-[#FFC533] text-[#111111] font-bold shadow-sm"
                    : "bg-[#252525] text-white/75 hover:bg-[#2e2e2e] hover:text-white"
                )}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Panels */}
      <div className="w-full pb-24 md:pb-16">
        {effectiveActiveTab === "Overview" && (
          <OverviewTab
            posts={mergedPosts}
            isLoadingFeed={isLoadingFeed}
            onNavigateToContent={() => setActiveTab("Content and feed management")}
            onNavigateToMembers={() => setActiveTab("Members")}
            onNavigateToMonetization={() => {
              if (!isFreeCommunity) setActiveTab("Monetization");
            }}
            communityName={community?.name}
            communitySlug={effectiveCommunitySlug}
            pricePerMonth={isFreeCommunity ? 0 : community?.pricePerMonth}
          />
        )}
        {effectiveActiveTab === "Content and feed management" && (
          <ContentManagementTab
            posts={mergedPosts}
            onPostsChange={handleUpdatePosts}
            communityName={community?.name}
            communityAvatar={community?.avatar || community?.coverImage}
            authorName={realAuthorName}
            authorHandle={realAuthorHandle}
            authorAvatar={realAuthorAvatar}
            communitySlug={effectiveCommunitySlug}
          />
        )}
        {effectiveActiveTab === "Members" && (
          <MembersTab
            communityName={community?.name}
            communitySlug={effectiveCommunitySlug}
          />
        )}
        {!isFreeCommunity && effectiveActiveTab === "Monetization" && (
          <MonetizationTab
            community={community}
            communitySlug={effectiveCommunitySlug || undefined}
            onUpdateCommunity={onUpdateCommunity}
          />
        )}
        {effectiveActiveTab === "Settings" && (
          <SettingsTab
            communityName={community?.name}
            communitySlug={effectiveCommunitySlug || undefined}
            communityBio={community?.bio}
            initialCoverImage={community?.coverImage || community?.avatar}
            isFree={isFreeCommunity}
            initialPrice={
              isFreeCommunity
                ? 0
                : Math.max(2000, community?.pricePerMonth ?? 2000)
            }
            initialBenefits={community?.benefits}
            onUpdateCommunity={onUpdateCommunity}
            onDeleteCommunity={onDeleteCommunity}
          />
        )}
      </div>
      {/* Direct Gallery Picker Modal from Dashboard Header */}
      <GalleryPickerModal
        isOpen={isCoverPickerOpen}
        onClose={() => setIsCoverPickerOpen(false)}
        selectedImage={currentCoverImage}
        onSelectImage={(nextUrl) => {
          void handleQuickCoverChange(nextUrl);
        }}
      />
    </div>
  );
}
