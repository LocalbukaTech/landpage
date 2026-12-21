"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { ChevronRight, Image as ImageIcon, Trash2, Loader2 } from "lucide-react";
import { EditCommunityModal } from "./modals/EditCommunityModal";
import { PricingBenefitsModal } from "./modals/PricingBenefitsModal";
import { GalleryPickerModal } from "./modals/GalleryPickerModal";
import {
  useDeleteCommunity,
  useUpdateCommunity,
} from "@/lib/api/services/community.hooks";
import { useToast } from "@/hooks/use-toast";

interface SettingsTabProps {
  communityName?: string;
  communitySlug?: string;
  communityBio?: string;
  isFree?: boolean;
  initialPrice?: number;
  initialBenefits?: string[];
  initialCoverImage?: string;
  initialVisibility?: boolean;
  onUpdateCommunity?: (updates: {
    name?: string;
    bio?: string;
    pricePerMonth?: number;
    benefits?: string[];
    coverImage?: string;
    avatar?: string;
  }) => void;
  onDeleteCommunity?: () => void;
}

const PRESET_COVERS = [
  {
    id: "cover-1",
    url: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=400&q=80",
    label: "Jollof Rice",
  },
  {
    id: "cover-2",
    url: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=400&q=80",
    label: "Grilled Platter",
  },
  {
    id: "cover-3",
    url: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=400&q=80",
    label: "Street Delights",
  },
  {
    id: "cover-4",
    url: "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=400&q=80",
    label: "Fine Dining",
  },
];

export function SettingsTab({
  communityName: initialName = "My Community",
  communitySlug,
  communityBio: initialBio = "",
  isFree: isFreeProp,
  initialPrice = 0,
  initialBenefits,
  initialCoverImage,
  initialVisibility = true,
  onUpdateCommunity,
  onDeleteCommunity,
}: SettingsTabProps) {
  const isFree = isFreeProp ?? initialPrice <= 0;
  const { toast } = useToast();
  const deleteCommunityMutation = useDeleteCommunity();
  const updateCommunityMutation = useUpdateCommunity();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [communityName, setCommunityName] = useState(initialName);
  const [communityBio, setCommunityBio] = useState(initialBio);
  const [pricePerMonth, setPricePerMonth] = useState(initialPrice);
  const [benefits, setBenefits] = useState<string[]>(
    initialBenefits && initialBenefits.length > 0
      ? initialBenefits
      : [
          "Exclusive recipes and weekly cook-along sessions",
          "Private food spot recommendations & tasting invites",
          "Direct Q&A and priority community badge",
        ]
  );
  const [selectedCover, setSelectedCover] = useState(
    initialCoverImage || PRESET_COVERS[0].url
  );
  const [isVisible, setIsVisible] = useState(initialVisibility);

  useEffect(() => {
    setCommunityName(initialName);
  }, [initialName]);

  useEffect(() => {
    setCommunityBio(initialBio);
  }, [initialBio]);

  useEffect(() => {
    if (initialCoverImage) setSelectedCover(initialCoverImage);
  }, [initialCoverImage]);

  useEffect(() => {
    setIsVisible(initialVisibility);
  }, [initialVisibility]);

  const targetSlug =
    communitySlug ||
    communityName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  const persistCommunityUpdate = async (
    payload: {
      name?: string;
      description?: string;
      coverImage?: string;
      avatar?: string;
      benefits?: string[];
      pricePerMonth?: number;
      visibility?: boolean;
    },
    successTitle: string
  ) => {
    if (!targetSlug) return false;
    try {
      await updateCommunityMutation.mutateAsync({
        idOrSlug: targetSlug,
        data: payload,
      });
      toast({
        title: successTitle,
        description: "Your community settings have been saved.",
      });
      return true;
    } catch (err: any) {
      toast({
        title: "Failed to save settings",
        description:
          err?.response?.data?.message || err?.message || "Please try again.",
        variant: "destructive",
      });
      return false;
    }
  };

  // Modals
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPricingModalOpen, setIsPricingModalOpen] = useState(false);
  const [isGalleryModalOpen, setIsGalleryModalOpen] = useState(false);

  return (
    <div className="w-full max-w-[640px] text-white space-y-6 sm:space-y-7 pt-1 sm:pt-2">
      {/* Settings Navigation Card */}
      <div className="rounded-[20px] sm:rounded-[24px] bg-[#161618] border border-white/8 overflow-hidden shadow-lg">
        {/* Edit Community Name and bio */}
        <button
          type="button"
          onClick={() => setIsEditModalOpen(true)}
          className="w-full flex items-center justify-between px-5 sm:px-6 py-4 sm:py-5 text-left hover:bg-white/[0.03] transition-colors group cursor-pointer"
        >
          <span className="text-sm sm:text-base md:text-[17px] font-medium text-white/95">
            Edit Community Name and bio
          </span>
          <ChevronRight className="h-5 w-5 text-white/60 group-hover:text-white transition-transform group-hover:translate-x-0.5 shrink-0" />
        </button>

        {/* Pricing and benefits — Paid communities only */}
        {!isFree && (
          <>
            <div className="border-t border-white/10 mx-5 sm:mx-6" />
            <button
              type="button"
              onClick={() => setIsPricingModalOpen(true)}
              className="w-full flex items-center justify-between px-5 sm:px-6 py-4 sm:py-5 text-left hover:bg-white/[0.03] transition-colors group cursor-pointer"
            >
              <span className="text-sm sm:text-base md:text-[17px] font-medium text-white/95">
                Pricing and benefits
              </span>
              <ChevronRight className="h-5 w-5 text-white/60 group-hover:text-white transition-transform group-hover:translate-x-0.5 shrink-0" />
            </button>
          </>
        )}
      </div>

      {/* Centered Gallery Upload Box (Matches Figma Settings Screen) */}
      <button
        type="button"
        onClick={() => setIsGalleryModalOpen(true)}
        className="w-full py-10 sm:py-9 px-6 rounded-[20px] bg-[#1a1a1a] border border-white/15 hover:border-white/30 transition-all flex flex-col items-center justify-center gap-4 text-center group shadow-sm cursor-pointer"
      >
        <ImageIcon className="h-14 w-14 text-white/90 group-hover:text-white transition-colors stroke-[1.5]" />
        <span className="text-sm sm:text-[15px] font-medium text-white/85 group-hover:text-white leading-snug">
          Choose your photo
          <br />
          from gallery
        </span>
      </button>

      {/* Cover Image Section (Centered Heading + 4 Circular Food Thumbnails) */}
      <div className="space-y-4 text-center sm:text-left">
        <h3 className="text-sm md:text-[15px] font-medium text-white/90 text-center">
          Choose your community cover image
        </h3>

        {/* 4 Circle Image Thumbnails */}
        <div className="flex items-center justify-center gap-3.5 sm:gap-4 flex-wrap">
          {PRESET_COVERS.map((preset) => {
            const isSelected = selectedCover === preset.url;
            return (
              <button
                key={preset.id}
                type="button"
                disabled={updateCommunityMutation.isPending}
                onClick={async () => {
                  setSelectedCover(preset.url);
                  const ok = await persistCommunityUpdate(
                    { coverImage: preset.url, avatar: preset.url },
                    "Cover image updated"
                  );
                  if (ok) {
                    onUpdateCommunity?.({
                      coverImage: preset.url,
                      avatar: preset.url,
                    });
                  }
                }}
                className={`relative h-16 w-16 sm:h-14 sm:w-14 rounded-full overflow-hidden transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? "ring-2 ring-[#f5c94d] ring-offset-2 ring-offset-[#141414] scale-105"
                    : "opacity-85 hover:opacity-100 hover:scale-105"
                }`}
              >
                <Image
                  src={preset.url}
                  alt={preset.label}
                  fill
                  className="object-cover"
                  sizes="64px"
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Community Visibility Section */}
      <div className="flex items-center justify-between pt-2 px-1">
        <span className="text-sm md:text-[15px] font-medium text-white/90">
          Community visibility
        </span>

        {/* Blue iOS-Style Toggle Switch */}
        <button
          type="button"
          role="switch"
          aria-checked={isVisible}
          disabled={updateCommunityMutation.isPending}
          onClick={async () => {
            const nextVisible = !isVisible;
            setIsVisible(nextVisible);
            const ok = await persistCommunityUpdate(
              { visibility: nextVisible },
              nextVisible ? "Community is now public" : "Community hidden from Explore"
            );
            if (!ok) setIsVisible(!nextVisible);
          }}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none cursor-pointer disabled:opacity-50 ${
            isVisible ? "bg-[#2563eb]" : "bg-[#333333]"
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-md transition-transform duration-200 ${
              isVisible ? "translate-x-6" : "translate-x-1"
            }`}
          />
        </button>
      </div>

      {/* Active Community Summary Banner */}
      <div className="rounded-2xl border border-white/5 bg-[#141414] p-4 text-xs text-white/60 space-y-1">
        <p className="font-semibold text-white/90">
          Current Community: <span className="text-[#f5c94d]">{communityName}</span>
        </p>
        <p>
          Status: {isVisible ? "Publicly Discoverable" : "Hidden (Private)"} ·{" "}
          {isFree
            ? "Access: Free Community"
            : `Subscription: ₦${pricePerMonth.toLocaleString()}/month`}
        </p>
      </div>

      {/* Danger Zone — Delete Community */}
      <div className="rounded-2xl border border-red-500/25 bg-red-950/20 p-5 space-y-3">
        <div className="space-y-1">
          <h4 className="text-sm font-semibold text-red-400">Danger Zone</h4>
          <p className="text-xs text-white/60">
            Permanently delete <strong className="text-white/90">{communityName}</strong>, including all posts and memberships. You will be able to create a new community afterward.
          </p>
        </div>

        {!confirmDelete ? (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-600/15 px-4 py-2 text-xs font-semibold text-red-400 hover:bg-red-600 hover:text-white transition-all cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete Community</span>
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              disabled={deleteCommunityMutation.isPending}
              onClick={async () => {
                const targetSlug =
                  communitySlug ||
                  communityName
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/^-|-$/g, "");
                try {
                  await deleteCommunityMutation.mutateAsync(targetSlug);
                  toast({
                    title: "Community deleted",
                    description: `"${communityName}" has been permanently deleted.`,
                  });
                  onDeleteCommunity?.();
                } catch (err: any) {
                  toast({
                    title: "Failed to delete community",
                    description:
                      err?.response?.data?.message ||
                      err?.message ||
                      "Please try again.",
                    variant: "destructive",
                  });
                  setConfirmDelete(false);
                }
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 transition-all cursor-pointer disabled:opacity-50"
            >
              {deleteCommunityMutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Trash2 className="h-3.5 w-3.5" />
              )}
              <span>Yes, Permanently Delete</span>
            </button>
            <button
              type="button"
              disabled={deleteCommunityMutation.isPending}
              onClick={() => setConfirmDelete(false)}
              className="rounded-xl bg-white/10 px-4 py-2 text-xs font-medium text-white/80 hover:bg-white/15 transition-all cursor-pointer"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* Modals */}
      <EditCommunityModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        communityName={communityName}
        communityBio={communityBio}
        onSave={async (name, bio) => {
          const ok = await persistCommunityUpdate(
            { name, description: bio },
            "Community profile updated"
          );
          if (ok) {
            setCommunityName(name);
            setCommunityBio(bio);
            onUpdateCommunity?.({ name, bio });
          }
        }}
      />

      {!isFree && (
        <PricingBenefitsModal
          isOpen={isPricingModalOpen}
          onClose={() => setIsPricingModalOpen(false)}
          pricePerMonth={pricePerMonth}
          benefits={benefits}
          onSave={async (price, newBenefits) => {
            const validPrice = price > 0 ? Math.max(2000, price) : 0;
            const ok = await persistCommunityUpdate(
              { pricePerMonth: validPrice, benefits: newBenefits },
              "Pricing & benefits updated"
            );
            if (ok) {
              setPricePerMonth(validPrice);
              setBenefits(newBenefits);
              onUpdateCommunity?.({
                pricePerMonth: validPrice,
                benefits: newBenefits,
              });
            }
          }}
        />
      )}

      <GalleryPickerModal
        isOpen={isGalleryModalOpen}
        onClose={() => setIsGalleryModalOpen(false)}
        selectedImage={selectedCover}
        onSelectImage={async (url) => {
          setSelectedCover(url);
          const ok = await persistCommunityUpdate(
            { coverImage: url, avatar: url },
            "Cover photo updated"
          );
          if (ok) {
            onUpdateCommunity?.({ coverImage: url, avatar: url });
          }
        }}
      />
    </div>
  );
}
