"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Play, AtSign } from "lucide-react";
import { cn, getOptimizedVideoUrl, getVideoThumbnailUrl } from "@/lib/utils";

export function normalizeCommunityMediaUrl(url?: string | null): string {
  if (!url || typeof url !== "string") return "";
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("http://res.cloudinary.com")) {
    return trimmed.replace("http://", "https://");
  }
  return trimmed;
}

export function isVideoMediaUrl(
  url?: string | null,
  mediaType?: string | null
): boolean {
  if (mediaType === "video") return true;
  if (!url || typeof url !== "string") return false;
  const lower = url.trim().toLowerCase();
  return (
    lower.includes("/video/upload/") ||
    /\.(mp4|webm|mov|m4v|ogg)(\?|#|$)/i.test(lower) ||
    lower.startsWith("data:video/")
  );
}

export function deriveVideoPosterUrl(url?: string | null): string | undefined {
  const clean = normalizeCommunityMediaUrl(url);
  if (!clean) return undefined;
  return getVideoThumbnailUrl({ mediaUrl: clean, mediaType: "video" });
}

export interface ParsedPostContent {
  captionBody: string;
  mentions: string[];
  hashtags: string[];
  previewSummary: string;
}

export function parseStructuredPostContent(
  rawText?: string | null,
  explicitTags?: string[],
  explicitHashtags?: string[]
): ParsedPostContent {
  const mentionMap = new Map<string, string>();
  const hashtagMap = new Map<string, string>();

  const addMention = (raw: string) => {
    const clean = raw.trim().replace(/^@+/, "");
    if (!clean) return;
    const formatted = `@${clean}`;
    const key = formatted.toLowerCase();
    if (!mentionMap.has(key)) {
      mentionMap.set(key, formatted);
    }
  };

  const addHashtag = (raw: string) => {
    const clean = raw.trim().replace(/^#+/, "");
    if (!clean) return;
    const formatted = `#${clean}`;
    const key = formatted.toLowerCase();
    if (!hashtagMap.has(key)) {
      hashtagMap.set(key, formatted);
    }
  };

  if (Array.isArray(explicitTags)) {
    explicitTags.forEach((t) => {
      if (typeof t === "string") addMention(t);
    });
  }
  if (Array.isArray(explicitHashtags)) {
    explicitHashtags.forEach((h) => {
      if (typeof h === "string") addHashtag(h);
    });
  }

  const source = typeof rawText === "string" ? rawText : "";

  // Extract all #hashtags and @mentions from text (avoiding email addresses)
  const hashtagRegex = /(?:^|\s)(#[a-zA-Z0-9_]+)/g;
  let match: RegExpExecArray | null;
  while ((match = hashtagRegex.exec(source)) !== null) {
    addHashtag(match[1]);
  }

  const mentionRegex = /(?:^|\s)(@[a-zA-Z0-9_.-]+)/g;
  while ((match = mentionRegex.exec(source)) !== null) {
    const candidate = match[1].replace(/[.,!?;:]+$/, "");
    if (candidate.length > 1) {
      addMention(candidate);
    }
  }

  // Clean the body text:
  // 1. Remove trailing cluster of @mentions and #hashtags at the end of lines/post
  // 2. Remove standalone #hashtags so they render cleanly in the dedicated hashtag row
  let cleaned = source;

  // Strip trailing blocks composed solely of @mentions and #hashtags
  cleaned = cleaned.replace(
    /(?:(?:\s+|\n+)(?:@[a-zA-Z0-9_.-]+|#[a-zA-Z0-9_]+))+\s*$/g,
    ""
  );

  // Also strip any remaining standalone #hashtags inside lines
  cleaned = cleaned.replace(/(^|\s)#[a-zA-Z0-9_]+/g, "$1");

  // Tidy spaces on each line while keeping intentional line breaks
  cleaned = cleaned
    .split("\n")
    .map((line) => line.replace(/[ \t]{2,}/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const mentions = Array.from(mentionMap.values());
  const hashtags = Array.from(hashtagMap.values());

  const previewSummary =
    cleaned ||
    (mentions.length > 0 || hashtags.length > 0
      ? [...mentions, ...hashtags].join(" ")
      : "Community post");

  return {
    captionBody: cleaned,
    mentions,
    hashtags,
    previewSummary,
  };
}

interface StructuredPostContentProps {
  text?: string | null;
  tags?: string[];
  hashtags?: string[];
  className?: string;
}

export function StructuredPostContent({
  text,
  tags,
  hashtags: explicitHashtags,
  className,
}: StructuredPostContentProps) {
  const { captionBody, mentions, hashtags } = parseStructuredPostContent(
    text,
    tags,
    explicitHashtags
  );

  if (!captionBody && mentions.length === 0 && hashtags.length === 0) {
    return null;
  }

  return (
    <div className={cn("space-y-2.5", className)}>
      {captionBody && (
        <p className="text-sm sm:text-[15px] text-zinc-100 leading-relaxed whitespace-pre-line break-words">
          {captionBody.split(/(\s+)/).map((token, idx) => {
            if (/^@[a-zA-Z0-9_.-]+/.test(token)) {
              return (
                <span key={idx} className="text-[#FFC533] font-semibold">
                  {token}
                </span>
              );
            }
            return <React.Fragment key={idx}>{token}</React.Fragment>;
          })}
        </p>
      )}

      {mentions.length > 0 && (
        <div
          className="flex flex-wrap items-center gap-1.5 pt-0.5"
          aria-label="Tagged accounts"
        >
          {mentions.map((handle) => (
            <span
              key={handle}
              className="inline-flex items-center gap-1 rounded-full border border-[#FFC533]/30 bg-[#FFC533]/12 px-2.5 py-0.5 text-xs font-semibold text-[#FFC533]"
            >
              <AtSign className="w-3 h-3 shrink-0 opacity-85" />
              <span>{handle.replace(/^@/, "")}</span>
            </span>
          ))}
        </div>
      )}

      {hashtags.length > 0 && (
        <div
          className="flex flex-wrap items-center gap-1.5 pt-0.5"
          aria-label="Post hashtags"
        >
          {hashtags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-0.5 text-xs font-medium text-[#74e3a4]"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

interface CommunityMediaPreviewProps {
  src?: string | null;
  mediaType?: "image" | "video" | string | null;
  fallbackText?: string;
  blurred?: boolean;
  showVideoBadge?: boolean;
  sizes?: string;
  className?: string;
}

export function CommunityMediaPreview({
  src,
  mediaType,
  fallbackText,
  blurred = false,
  showVideoBadge = true,
  sizes = "300px",
  className,
}: CommunityMediaPreviewProps) {
  const cleanSrc = normalizeCommunityMediaUrl(src);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [failedVideoSrc, setFailedVideoSrc] = useState<string | null>(null);

  const isVideo = isVideoMediaUrl(cleanSrc, mediaType);
  const posterUrl = isVideo ? deriveVideoPosterUrl(cleanSrc) : undefined;

  if (!cleanSrc || (!isVideo && failedSrc === cleanSrc)) {
    return (
      <div
        className={cn(
          "h-full w-full flex items-center justify-center p-3.5 bg-gradient-to-br from-[#232327] to-[#151518]",
          className
        )}
      >
        {fallbackText ? (
          <p
            className={cn(
              "text-xs text-zinc-200 line-clamp-3 text-center leading-relaxed",
              blurred && "blur-[2px]"
            )}
          >
            {fallbackText}
          </p>
        ) : null}
      </div>
    );
  }

  if (isVideo) {
    if (posterUrl && failedSrc !== posterUrl) {
      return (
        <div className={cn("relative h-full w-full bg-zinc-900 overflow-hidden", className)}>
          <Image
            src={posterUrl}
            alt=""
            fill
            unoptimized
            sizes={sizes}
            onError={() => setFailedSrc(posterUrl)}
            className={cn(
              "object-cover group-hover:scale-105 transition-transform duration-300",
              blurred && "blur-[2px] brightness-75"
            )}
          />
          {showVideoBadge && (
            <div className="absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1 rounded-full bg-black/70 backdrop-blur-sm border border-white/10 px-2 py-0.5 text-[10px] font-semibold text-[#FFC533]">
              <Play className="h-2.5 w-2.5 fill-current" />
              <span>Video</span>
            </div>
          )}
        </div>
      );
    }

    if (failedVideoSrc === cleanSrc && !posterUrl) {
      return (
        <div
          className={cn(
            "relative h-full w-full flex flex-col items-center justify-center gap-1.5 p-3 bg-gradient-to-br from-[#252529] to-[#141417]",
            className
          )}
        >
          <div className="w-9 h-9 rounded-full bg-[#FFC533]/20 border border-[#FFC533]/40 flex items-center justify-center text-[#FFC533]">
            <Play className="w-4 h-4 fill-current ml-0.5" />
          </div>
          <span className="text-[10px] font-semibold text-white/75">
            Video Post
          </span>
        </div>
      );
    }

    const optimizedVideoSrc = getOptimizedVideoUrl(cleanSrc);
    const videoSrcWithTime = optimizedVideoSrc.includes("#")
      ? optimizedVideoSrc
      : `${optimizedVideoSrc}#t=0.1`;

    return (
      <div className={cn("relative h-full w-full bg-zinc-900 overflow-hidden", className)}>
        <video
          src={videoSrcWithTime}
          poster={posterUrl}
          width={400}
          height={300}
          muted
          playsInline
          preload="metadata"
          {...({ loading: "lazy" } as any)}
          onError={() => setFailedVideoSrc(cleanSrc)}
          className={cn(
            "h-full w-full object-cover pointer-events-none",
            blurred && "blur-[2px] brightness-75"
          )}
        />
        {showVideoBadge && (
          <div className="absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1 rounded-full bg-black/70 backdrop-blur-sm border border-white/10 px-2 py-0.5 text-[10px] font-semibold text-[#FFC533]">
            <Play className="h-2.5 w-2.5 fill-current" />
            <span>Video</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={cn("relative h-full w-full bg-zinc-900 overflow-hidden", className)}>
      <Image
        src={cleanSrc}
        alt=""
        fill
        unoptimized
        sizes={sizes}
        onError={() => setFailedSrc(cleanSrc)}
        className={cn(
          "object-cover group-hover:scale-105 transition-transform duration-300",
          blurred && "blur-[2px] brightness-75"
        )}
      />
    </div>
  );
}
