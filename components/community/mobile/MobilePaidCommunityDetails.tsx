"use client";

import Image from "next/image";
import { ArrowLeft, Lock, Check } from "lucide-react";
import { MobileCommunityItem } from "./types";
import { CommunityInviteBar } from "../CommunityInviteBar";
import {
  CommunityMediaPreview,
  parseStructuredPostContent,
} from "../CommunityPostFormatting";

interface MobilePaidCommunityDetailsProps {
  community: MobileCommunityItem;
  recentPosts?: Array<{ id: string; image?: string; title: string }>;
  isMember?: boolean;
  onBack: () => void;
  onSubscribe: () => void;
  onSelectPost?: (postId?: string) => void;
}

export function MobilePaidCommunityDetails({
  community,
  recentPosts,
  isMember = false,
  onBack,
  onSubscribe,
  onSelectPost,
}: MobilePaidCommunityDetailsProps) {
  const benefits = community.benefits || [
    "Exclusive weekly recipes",
    "Monthly live cook-alongs",
    "Direct Q&A with Chef Amaka",
  ];

  return (
    <div className="flex flex-col w-full min-h-full bg-[#141414] text-white">
      {/* Hero Banner with Food Collage */}
      <div className="relative w-full h-44 bg-zinc-900 shrink-0">
        <Image
          src={community.coverImage || community.image || "/images/community/chef-amaka-hero.jpg"}
          alt={community.name}
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/20" />

        {/* Back button + Share Invite Link overlay */}
        <button
          type="button"
          onClick={onBack}
          className="absolute top-3 left-3 w-8 h-8 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center text-white/90 hover:text-white transition-all cursor-pointer border border-white/10 active:scale-95 z-20"
          aria-label="Go back"
        >
          <ArrowLeft size={18} />
        </button>
        <div className="absolute top-3 right-3 z-20 rounded-full bg-black/55 backdrop-blur-sm p-0.5">
          <CommunityInviteBar
            communitySlug={community.id}
            communityName={community.name}
            variant="pill"
          />
        </div>
      </div>

      {/* Main Body */}
      <div className="flex-1 overflow-y-auto px-5 pt-0 pb-8 space-y-6">
        {/* Creator Avatar overlapping hero */}
        <div className="-mt-9 mb-2 relative z-10">
          <div className="relative w-18 h-18 rounded-full border-[3px] border-[#141414] overflow-hidden shadow-xl bg-zinc-800">
            <Image
              src={community.avatar || "/images/community/chef-amaka-avatar.jpg"}
              alt={community.name}
              fill
              className="object-cover"
            />
          </div>
        </div>

        {/* Title & Description */}
        <div className="space-y-3">
          <h1 className="text-2xl font-extrabold tracking-tight text-white leading-tight">
            {community.name}
          </h1>

          <p className="text-sm text-zinc-300 leading-relaxed">
            {community.description}
          </p>

          {/* Paid community lock badge */}
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#fbbe15]/15 border border-[#fbbe15]/30 px-3 py-1 text-xs font-semibold text-[#fbbe15]">
            <Lock size={12} className="stroke-[2.5]" />
            <span>Paid community</span>
          </div>

          <p className="text-xs text-zinc-400">
            {community.ownerLine}
          </p>
        </div>

        {/* What you get Card */}
        <div className="rounded-2xl bg-[#1e1e1e] border border-white/8 p-5 space-y-4">
          <h2 className="text-base font-bold text-white tracking-tight">
            What you get
          </h2>

          <div className="space-y-3">
            {benefits.map((benefit, idx) => (
              <div key={idx} className="flex items-start gap-3 text-sm text-zinc-200">
                <div className="mt-0.5 w-4 h-4 rounded-full bg-transparent flex items-center justify-center shrink-0 text-[#22c55e]">
                  <Check size={16} strokeWidth={3} />
                </div>
                <span className="leading-snug">{benefit}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Pricing Info Box */}
        <div className="space-y-1">
          <div className="text-xl font-extrabold text-white">
            ₦{community.priceAmount.toLocaleString("en-NG")}/month
          </div>
          <p className="text-xs text-zinc-400">
            or ₦{community.yearlyPriceAmount.toLocaleString("en-NG")} billed yearly
          </p>
        </div>

        {/* Recent Locked Posts Preview */}
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white tracking-tight">
              Recent posts
            </h2>
            <span className="text-[11px] text-zinc-400 flex items-center gap-1">
              <Lock size={11} className="text-[#fbbe15]" />
              <span>Members only</span>
            </span>
          </div>

          <div className="flex items-center gap-2.5 overflow-x-auto scrollbar-none pb-1">
            {(recentPosts && recentPosts.length > 0
              ? recentPosts
              : [
                  { id: "1", title: "Loaded Burgers", image: "/images/community/recent-post-burger.jpg" },
                  { id: "2", title: "Outdoor BBQ", image: "/images/community/recent-post-bbq.jpg" },
                  { id: "3", title: "Grand Banquet", image: "/images/community/recent-post-feast.jpg" },
                ]
            ).map((post) => {
              const cleanSummary = parseStructuredPostContent(
                post.title
              ).previewSummary;
              return (
                <div
                  key={post.id}
                  onClick={() =>
                    isMember && onSelectPost
                      ? onSelectPost(post.id)
                      : onSubscribe()
                  }
                  className="group relative w-32 h-24 rounded-xl overflow-hidden border border-white/10 bg-zinc-800 shrink-0 cursor-pointer active:scale-95 transition-all"
                >
                  {post.image ? (
                    <CommunityMediaPreview
                      src={post.image}
                      fallbackText={cleanSummary}
                      blurred={!isMember}
                      showVideoBadge={isMember}
                      sizes="130px"
                    />
                  ) : (
                    <div className="w-full h-full p-2.5 flex items-center bg-[#1e1e1e]">
                      <p
                        className={`text-[11px] text-zinc-200 line-clamp-3 ${
                          isMember ? "" : "blur-[2px]"
                        }`}
                      >
                        {cleanSummary}
                      </p>
                    </div>
                  )}
                  {!isMember && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center z-20">
                      <div className="w-8 h-8 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-[#fbbe15]">
                        <Lock size={14} />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* CTA Button */}
        <div className="pt-2">
          <button
            type="button"
            onClick={() => (isMember && onSelectPost ? onSelectPost() : onSubscribe())}
            className="w-full py-3.5 px-6 rounded-xl bg-[#fbbe15] hover:bg-[#eab308] active:scale-[0.98] transition-all font-bold text-[#141414] text-[15px] shadow-lg shadow-[#fbbe15]/20 cursor-pointer text-center"
          >
            {isMember ? "Open Community Feed" : "Subscribe to unlock"}
          </button>
        </div>
      </div>
    </div>
  );
}
