"use client";

import { useState } from "react";
import { Check, Copy, Link2, Share2, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface CommunityInviteBarProps {
  communitySlug?: string;
  communityName?: string;
  variant?: "card" | "compact" | "pill";
  className?: string;
}

export function buildCommunityInviteUrl(
  communitySlug?: string,
  communityName?: string
): string {
  const fallbackSlug =
    (communitySlug || communityName || "community")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "community";

  const origin =
    typeof window !== "undefined" && window.location?.origin
      ? window.location.origin
      : "https://www.localbuka.com";

  return `${origin}/community/${encodeURIComponent(fallbackSlug)}?invite=1`;
}

export function CommunityInviteBar({
  communitySlug,
  communityName = "this community",
  variant = "card",
  className,
}: CommunityInviteBarProps) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const inviteUrl = buildCommunityInviteUrl(communitySlug, communityName);
  const shareMessage = `Join "${communityName}" on LocalBuka! Tap the invite link to check it out and join: ${inviteUrl}`;

  const handleCopy = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(inviteUrl);
      }
      setCopied(true);
      toast({
        title: "Invite link copied!",
        description: "Share it on WhatsApp, Instagram, X, or anywhere to invite people.",
      });
      setTimeout(() => setCopied(false), 2400);
    } catch {
      toast({
        title: "Unable to copy automatically",
        description: inviteUrl,
      });
    }
  };

  const handleWhatsAppShare = () => {
    if (typeof window === "undefined") return;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: `Join ${communityName} on LocalBuka`,
          text: `You're invited to join "${communityName}" on LocalBuka!`,
          url: inviteUrl,
        });
        return;
      } catch {
        // user cancelled native share sheet
        return;
      }
    }
    await handleCopy();
  };

  if (variant === "pill") {
    return (
      <div className={cn("inline-flex items-center gap-1.5", className)}>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#FFC533]/35 bg-[#FFC533]/15 px-3 py-1.5 text-xs font-bold text-[#FFC533] hover:bg-[#FFC533] hover:text-black transition-all cursor-pointer shrink-0"
          title="Copy shareable community invite link"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <Link2 className="w-3.5 h-3.5" />
              <span>Invite Link</span>
            </>
          )}
        </button>
        <button
          type="button"
          onClick={handleWhatsAppShare}
          className="inline-flex items-center justify-center rounded-full border border-white/12 bg-white/8 p-1.5 text-white/85 hover:bg-[#25D366]/20 hover:text-[#4ade80] hover:border-[#25D366]/40 transition-all cursor-pointer shrink-0"
          title="Share invite via WhatsApp"
          aria-label="Share invite via WhatsApp"
        >
          <MessageCircle className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  if (variant === "compact") {
    return (
      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-white/10 bg-[#18181a] px-3.5 py-2.5",
          className
        )}
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <Link2 className="w-4 h-4 text-[#FFC533] shrink-0" />
          <span className="text-xs font-mono text-white/85 truncate">
            {inviteUrl}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFC533] px-3 py-1.5 text-xs font-bold text-black hover:bg-[#eab308] transition-all cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Link</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleWhatsAppShare}
            className="inline-flex items-center gap-1 rounded-xl border border-[#25D366]/35 bg-[#25D366]/15 px-3 py-1.5 text-xs font-semibold text-[#4ade80] hover:bg-[#25D366]/25 transition-all cursor-pointer"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">WhatsApp</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "w-full rounded-2xl border border-[#FFC533]/25 bg-[#18181b] p-4 sm:p-5 space-y-3 shadow-lg",
        className
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Share2 className="w-4 h-4 text-[#FFC533]" />
            <span>Shareable Community Invitation Link</span>
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5">
            Anyone with this link — even friends not yet on LocalBuka — can preview{" "}
            <span className="text-white font-medium">{communityName}</span>, create an account, and join.
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl bg-[#111113] border border-white/10 px-3.5 py-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <Link2 className="w-4 h-4 text-[#FFC533] shrink-0" />
          <span className="text-xs font-mono text-white/90 truncate select-all">
            {inviteUrl}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FFC533] px-3.5 py-2 text-xs font-bold text-black hover:bg-[#e6b12d] active:scale-95 transition-all cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Invite Link</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleWhatsAppShare}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#25D366]/35 bg-[#25D366]/15 px-3 py-2 text-xs font-semibold text-[#4ade80] hover:bg-[#25D366]/25 active:scale-95 transition-all cursor-pointer"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>WhatsApp</span>
          </button>

          <button
            type="button"
            onClick={() => void handleNativeShare()}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/8 px-3 py-2 text-xs font-semibold text-white/90 hover:bg-white/15 active:scale-95 transition-all cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share</span>
          </button>
        </div>
      </div>
    </div>
  );
}
