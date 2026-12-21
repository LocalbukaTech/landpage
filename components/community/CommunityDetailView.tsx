"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, Check, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import { BackCircleButton } from "@/components/ui/BackCircleButton";
import { MembersOnlyModal } from "@/components/community/MembersOnlyModal";
import { CommunityInviteBar } from "@/components/community/CommunityInviteBar";
import {
  CommunityMediaPreview,
  parseStructuredPostContent,
} from "@/components/community/CommunityPostFormatting";
import {
  useJoinCommunity,
  useLeaveCommunity,
} from "@/lib/api/services/community.hooks";

export interface CommunityDetailProps {
  id?: string;
  name?: string;
  description?: string;
  coverImage?: string;
  avatarImage?: string;
  isFree?: boolean;
  isMember?: boolean;
  benefits?: string[];
  price?: string;
  yearlyPrice?: string;
  owner?: string;
  membersCount?: string;
  recentPosts?: Array<{
    id: string;
    image?: string;
    title: string;
  }>;
  onBack?: () => void;
}

export function CommunityDetailView({
  id = "chef-amaka",
  name = "Chef Amaka's kitchen",
  description = "Weekly private recipes, live cook-alongs, and direct feedback from Chef Amaka for members serious about leveling up their cooking.",
  coverImage = "/images/community/chef-amaka-hero.jpg",
  avatarImage = "/images/community/amaka-avatar.jpg",
  isFree = false,
  isMember = false,
  price = "₦2,500",
  yearlyPrice = "or ₦25,000 billed yearly",
  owner = "Amaka Obi",
  membersCount = "2.1k members . 58 posts",
  recentPosts = [],
  onBack,
}: CommunityDetailProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const { isAuthenticated, openAuthModal } = useAuth();
  const [isJoined, setIsJoined] = useState(isMember);
  const autoJoinAttemptedRef = useRef(false);
  const joinMutation = useJoinCommunity();
  const leaveMutation = useLeaveCommunity();

  const isInviteLink =
    searchParams?.get("invite") === "1" ||
    searchParams?.get("invited") === "true";

  useEffect(() => {
    setIsJoined(isMember);
  }, [isMember]);

  const shouldOpenInitially = searchParams
    ? searchParams.get("modal") === "members-only" ||
      searchParams.get("locked") === "true"
    : false;
  const [isMembersModalOpen, setIsMembersModalOpen] =
    useState(shouldOpenInitially);

  useEffect(() => {
    if (
      searchParams &&
      (searchParams.get("modal") === "members-only" ||
        searchParams.get("locked") === "true")
    ) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsMembersModalOpen(true);
    }
  }, [searchParams]);

  const handleOpenFeed = (postId?: string) => {
    if (!isFree && !isJoined) {
      setIsMembersModalOpen(true);
      return;
    }
    const query = postId ? `?post=${encodeURIComponent(postId)}` : "";
    router.push(`/community/${id}/feed${query}`);
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (typeof window !== "undefined" && window.history.length > 2) {
      router.back();
    } else {
      router.push("/community");
    }
  };

  const handleToggleJoin = () => {
    if (!isJoined && !isAuthenticated) {
      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem("localbuka_pending_community_join", id);
        } catch {
          // ignore
        }
      }
      toast({
        title: "Sign in or create an account to join",
        description: `Once you sign in or register, you'll automatically join ${name}.`,
      });
      openAuthModal();
      return;
    }

    const nextState = !isJoined;
    setIsJoined(nextState);
    if (nextState) {
      joinMutation.mutate(id, {
        onSuccess: () => {
          if (typeof window !== "undefined") {
            try {
              window.localStorage.removeItem("localbuka_pending_community_join");
            } catch {
              // ignore
            }
          }
          toast({
            title: "Joined community!",
            description: "Welcome! You now have access to all posts.",
          });
          router.push(`/community/${id}/feed`);
        },
        onError: (err: any) => {
          setIsJoined(false);
          toast({
            title: "Could not join community",
            description:
              err?.response?.data?.message ||
              "Please sign in and try joining again.",
            variant: "destructive",
          });
        },
      });
    } else {
      leaveMutation.mutate(id, {
        onSuccess: () => {
          toast({
            title: "Left community",
            description: "You have left this community.",
          });
        },
        onError: () => {
          setIsJoined(true);
        },
      });
    }
  };

  useEffect(() => {
    if (!isAuthenticated || isJoined || !isFree || autoJoinAttemptedRef.current) {
      return;
    }
    let pendingId: string | null = null;
    if (typeof window !== "undefined") {
      try {
        pendingId = window.localStorage.getItem(
          "localbuka_pending_community_join"
        );
      } catch {
        // ignore
      }
    }
    const wantsAutoJoin =
      searchParams?.get("autoJoin") === "1" || pendingId === id;
    if (!wantsAutoJoin) return;

    autoJoinAttemptedRef.current = true;
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem("localbuka_pending_community_join");
      } catch {
        // ignore
      }
    }
    joinMutation.mutate(id, {
      onSuccess: () => {
        setIsJoined(true);
        toast({
          title: `Welcome to ${name}!`,
          description: "You've joined the community via your invitation link.",
        });
        router.push(`/community/${id}/feed`);
      },
    });
  }, [isAuthenticated, isJoined, isFree, id, name, searchParams, joinMutation, router, toast]);

  return (
    <div className="w-full shrink-0 max-w-[1117px] mx-auto text-white space-y-6 pb-28 md:pb-12 overflow-x-clip">
      {/* ── 1. Hero Cover Image Container ── */}
      <div className="relative w-full h-48 sm:h-64 md:h-80 lg:h-[420px] rounded-2xl md:rounded-3xl overflow-hidden bg-zinc-900 border-b-[3px] border-white/10 shadow-2xl">
        <Image
          src={coverImage}
          alt={name}
          fill
          priority
          unoptimized
          className="object-cover"
        />

        {/* Top Floating Controls */}
        <div className="absolute top-3 sm:top-5 left-3 sm:left-5 right-3 sm:right-5 z-10 flex items-center justify-between gap-2">
          <BackCircleButton onClick={handleBack} size={32} color="#FFFFFF" />
          <div className="rounded-full bg-black/55 backdrop-blur-md p-1">
            <CommunityInviteBar
              communitySlug={id}
              communityName={name}
              variant="pill"
            />
          </div>
        </div>
      </div>

      {/* ── 2. Overlapping Circular Profile Avatar ── */}
      <div className="relative -mt-10 sm:-mt-16 md:-mt-20 ml-4 sm:ml-8 z-20 mb-2 inline-block">
        <div className="relative w-20 h-20 sm:w-28 sm:h-28 md:w-36 md:h-36 rounded-full overflow-hidden border-4 border-[#1a1a1a] shadow-2xl bg-zinc-800">
          <Image
            src={avatarImage}
            alt={name}
            fill
            unoptimized
            className="object-cover"
          />
        </div>
      </div>

      {/* ── 3. Main Community Info & Subscription Card Grid ── */}
      <div className="px-2 sm:px-4 space-y-5">
        {isInviteLink && !isJoined && (
          <div className="rounded-2xl border border-[#FFC533]/35 bg-[#FFC533]/10 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-[#FFC533] shrink-0 mt-0.5 sm:mt-0" />
              <p className="text-xs sm:text-sm text-zinc-100">
                You&apos;ve been invited to join{" "}
                <strong className="text-[#FFC533]">{name}</strong> on LocalBuka!
                {!isAuthenticated &&
                  " New to LocalBuka? Create a free account in seconds to join."}
              </p>
            </div>
            {!isAuthenticated && (
              <Link
                href={`/signup?redirect=${encodeURIComponent(
                  `/community/${id}?invite=1&autoJoin=1`
                )}`}
                className="inline-flex items-center justify-center rounded-xl bg-[#FFC533] px-4 py-2 text-xs font-bold text-black hover:bg-[#e6b12d] transition-colors shrink-0"
              >
                Create Account &amp; Join
              </Link>
            )}
          </div>
        )}

        <div className="flex flex-col lg:flex-row justify-between items-start w-full gap-6 lg:gap-8">
          {/* Left Column - Details */}
          <div className="w-full lg:max-w-[520px] flex flex-col gap-3 justify-center">
            <div className="flex flex-col gap-1.5">
              <h1 className="text-2xl sm:text-3xl lg:text-[32px] font-extrabold text-white leading-tight tracking-tight">
                {name}
              </h1>
              <p className="text-sm sm:text-[15px] leading-relaxed text-zinc-400 font-normal">
                {description}
              </p>
            </div>

            {/* Category Pill Badge */}
            <div className="pt-1">
              {isFree ? (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30">
                  Free
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#FFC533]/15 text-[#FFC533] border border-[#FFC533]/30">
                  <Lock className="w-3 h-3" /> Paid community
                </span>
              )}
            </div>

            {/* Meta statistics */}
            <p className="text-xs sm:text-sm text-zinc-400">
              Owned by <span className="text-white font-medium">{owner}</span> ·{" "}
              {membersCount}
            </p>

            {/* Shareable Invitation Link */}
            <CommunityInviteBar
              communitySlug={id}
              communityName={name}
              variant="compact"
              className="mt-1"
            />
          </div>

          {/* Right Column - Subscription Card */}
          <div className="w-full sm:max-w-[320px] lg:w-[292px] shrink-0">
            {isFree ? (
              <div className="w-full rounded-2xl border-2 border-white/10 p-5 bg-[#242424] shadow-xl space-y-4">
                {/* Header */}
                <h3 className="text-lg font-bold text-white leading-snug">
                  What members share
                </h3>

                {/* Feature Items with Icons */}
                <div className="flex flex-col gap-3 text-sm text-zinc-300">
                  <div className="flex items-center gap-2.5">
                    <img
                      src="/images/community/vector-5.svg"
                      alt=""
                      className="w-4 h-4 shrink-0"
                    />
                    <span>Recipes and cooking tips</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <img
                      src="/images/community/vector-6-new.svg"
                      alt=""
                      className="w-4 h-4 shrink-0"
                    />
                    <span>Food discussions</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <img
                      src="/images/community/vector-15.svg"
                      alt=""
                      className="w-4 h-4 shrink-0"
                    />
                    <span>Photos and short videos</span>
                  </div>
                </div>

                {/* Join / Open Feed CTA */}
                {isJoined ? (
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => handleOpenFeed()}
                      className="w-full py-2.5 rounded-xl bg-[#FFC533] hover:bg-[#e6b12d] text-black font-bold text-sm transition-all shadow-md active:scale-95 cursor-pointer text-center"
                    >
                      Open Community Feed
                    </button>
                    <button
                      type="button"
                      onClick={handleToggleJoin}
                      className="w-full py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer text-center"
                    >
                      Joined ✓ · Leave community
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleToggleJoin}
                    className="w-full py-2.5 rounded-xl bg-[#FFC533] hover:bg-[#e6b12d] text-black font-bold text-sm transition-all shadow-md active:scale-95 cursor-pointer text-center"
                  >
                    + Join Community
                  </button>
                )}
              </div>
            ) : (
              <div className="w-full rounded-2xl border-2 border-white/10 p-5 bg-[#242424] shadow-xl flex flex-col justify-between min-h-[260px] space-y-4">
                {/* Price heading */}
                <div className="space-y-0.5">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl sm:text-[26px] font-extrabold text-white tracking-tight">
                      {price}
                    </span>
                    <span className="text-sm sm:text-base font-semibold text-zinc-400">
                      /month
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 font-medium">
                    {yearlyPrice}
                  </p>
                </div>

                {/* Feature Checklist */}
                <div className="flex flex-col gap-2.5 text-xs sm:text-sm text-zinc-300 py-1">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#22C55E] shrink-0 stroke-[3]" />
                    <span>Exclusive weekly recipes</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#22C55E] shrink-0 stroke-[3]" />
                    <span>Monthly live cook-alongs</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#22C55E] shrink-0 stroke-[3]" />
                    <span>Direct Q&amp;A with {owner}</span>
                  </div>
                </div>

                {/* Subscribe / Open Feed Button */}
                {isJoined ? (
                  <button
                    type="button"
                    onClick={() => handleOpenFeed()}
                    className="w-full py-3 rounded-xl bg-[#FFC533] hover:bg-[#e6b12d] text-black font-bold text-sm transition-all shadow-md active:scale-95 cursor-pointer text-center"
                  >
                    Open Community Feed
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      router.push(`/community/${id || "chef-amaka"}/subscribe`)
                    }
                    className="w-full py-3 rounded-xl bg-[#FFC533] hover:bg-[#e6b12d] text-black font-bold text-sm transition-all shadow-md active:scale-95 cursor-pointer text-center"
                  >
                    Subscribe to unlock
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── 4. Recent Posts Section ── */}
      <div className="px-2 sm:px-4 pt-6 space-y-4">
        <div className="flex items-center justify-between max-w-[800px]">
          <h2 className="text-xl font-bold text-white tracking-wide">
            Recent posts
          </h2>
          {(isFree || isJoined) && recentPosts.length > 0 && (
            <button
              type="button"
              onClick={() => handleOpenFeed()}
              className="text-sm font-semibold text-[#FFC533] hover:underline cursor-pointer"
            >
              View feed →
            </button>
          )}
        </div>

        {recentPosts.length === 0 ? (
          <div className="max-w-[800px] rounded-2xl border border-white/10 bg-[#1a1a1a] p-8 text-center text-xs sm:text-sm text-zinc-400">
            No posts shared in this community yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4.5 max-w-[800px]">
            {recentPosts.map((post) => {
              const cleanSummary = parseStructuredPostContent(
                post.title
              ).previewSummary;
              return (
                <button
                  key={post.id}
                  type="button"
                  onClick={() => handleOpenFeed(post.id)}
                  className="group flex flex-col rounded-2xl overflow-hidden bg-[#18181b] border border-white/10 hover:border-[#FFC533]/50 cursor-pointer shadow-md text-left transition-all"
                >
                  {post.image ? (
                    <>
                      <div className="relative h-[138px] w-full bg-zinc-900 shrink-0">
                        <CommunityMediaPreview
                          src={post.image}
                          fallbackText={cleanSummary}
                          sizes="(max-width: 640px) 100vw, 260px"
                        />
                      </div>
                      <div className="p-3 bg-[#18181b] flex-1 flex items-center">
                        <p className="text-xs font-medium text-zinc-100 line-clamp-2 leading-snug">
                          {cleanSummary}
                        </p>
                      </div>
                    </>
                  ) : (
                    <div className="w-full h-[184px] p-4 flex flex-col justify-between bg-[#1e1e1e] group-hover:bg-[#242424] transition-colors">
                      <p className="text-sm text-zinc-200 leading-relaxed line-clamp-4">
                        {cleanSummary}
                      </p>
                      <span className="text-xs font-semibold text-[#FFC533]">
                        View post →
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Members-only Content Paywall Modal */}
      <MembersOnlyModal
        isOpen={isMembersModalOpen}
        onClose={() => setIsMembersModalOpen(false)}
        communityId={id}
        communityName={name}
        communityAvatar={avatarImage}
        ownerName={owner}
        price={price ? `${price}/mo` : "₦2,500/mo"}
      />
    </div>
  );
}
