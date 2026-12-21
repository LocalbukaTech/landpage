'use client';

import React from 'react';
import { Building2, Globe } from 'lucide-react';
import { CommunityInviteBar } from './CommunityInviteBar';

interface CreatorCommunityApprovedCardProps {
  communityName?: string;
  communitySlug?: string;
  liveSince?: string;
  price?: string;
  payoutAccountSummary?: string;
  paymentLink?: string;
  onGoToCommunity?: () => void;
  onCreateNew?: () => void;
  className?: string;
}

export function CreatorCommunityApprovedCard({
  communityName = 'Your Community',
  communitySlug,
  liveSince = 'Today',
  price = 'Free',
  payoutAccountSummary,
  onGoToCommunity,
  onCreateNew,
  className = '',
}: CreatorCommunityApprovedCardProps) {
  const isFree = !price || price.trim().toLowerCase() === 'free';

  const slug =
    communitySlug ||
    communityName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') ||
    'my-community';

  return (
    <div
      className={`w-full max-w-[920px] mx-auto flex flex-col gap-4 sm:gap-5 animate-in fade-in duration-300 ${className}`}
    >
      {/* ─── Top Green Approval Banner ─── */}
      <div
        className="w-full border border-[#367C39] text-center flex flex-col items-center justify-center transition-all shadow-sm"
        style={{
          width: '100%',
          minHeight: '220px',
          boxSizing: 'border-box',
          padding: '30px',
          borderRadius: '30px',
          gap: '10px',
          opacity: 1,
          background: '#367C3933',
        }}
      >
        <div
          className="flex flex-col items-center justify-center max-w-xl mx-auto"
          style={{ gap: '10px' }}
        >
          {/* Green Checkmark Circle SVG */}
          <div className="w-12 h-12 flex items-center justify-center shrink-0">
            <svg
              className="w-full h-full"
              viewBox="0 0 44 44"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle
                cx="22"
                cy="22"
                r="19"
                stroke="#367C39"
                strokeWidth="3.2"
              />
              <path
                d="M13.5 22.5L19.5 28.5L30.5 16.5"
                stroke="#367C39"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Heading */}
          <h2 className="text-xl sm:text-2xl font-bold text-[#48A74C] tracking-tight">
            Approved and live
          </h2>

          {/* Subtitle */}
          <p className="text-sm sm:text-base text-[#6BB86F] font-normal leading-relaxed">
            {communityName} passed review and is now open to new members.
          </p>
        </div>
      </div>

      {/* ─── Middle Metrics Row ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 w-full">
        {/* Live since card */}
        <div className="w-full bg-[#242424] border border-white/5 rounded-[18px] p-5 sm:p-6 flex flex-col justify-center">
          <span className="text-xs sm:text-sm text-gray-400 font-normal mb-1">
            Live since
          </span>
          <span className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            {liveSince}
          </span>
        </div>

        {/* Access / Price card */}
        <div className="w-full bg-[#242424] border border-white/5 rounded-[18px] p-5 sm:p-6 flex flex-col justify-center">
          <span className="text-xs sm:text-sm text-gray-400 font-normal mb-1">
            {isFree ? 'Community Access' : 'Price & Bracket'}
          </span>
          <span className="text-xl sm:text-2xl font-bold text-[#FFC533] tracking-tight">
            {isFree ? 'Free Community' : price}
          </span>
        </div>

        {/* Third card: Discoverability for Free, Settlement Account for Paid */}
        {isFree ? (
          <div className="w-full bg-[#242424] border border-white/5 rounded-[18px] p-5 sm:p-6 flex flex-col justify-center">
            <span className="text-xs sm:text-sm text-gray-400 font-normal mb-1 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-[#4ade80]" />
              <span>Member Onboarding</span>
            </span>
            <span className="text-sm sm:text-base font-bold text-white tracking-tight truncate">
              Open via Invite Link &amp; Explore
            </span>
          </div>
        ) : (
          <div className="w-full bg-[#242424] border border-white/5 rounded-[18px] p-5 sm:p-6 flex flex-col justify-center">
            <span className="text-xs sm:text-sm text-gray-400 font-normal mb-1 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-[#4ade80]" />
              <span>Settlement Account</span>
            </span>
            <span className="text-sm sm:text-base font-bold text-white tracking-tight truncate">
              {payoutAccountSummary || 'Configured in Monetization'}
            </span>
          </div>
        )}
      </div>

      {/* ─── Bottom Next Steps & Shareable Invite Link Card ─── */}
      <div
        className="w-full bg-[#242424] flex flex-col justify-center transition-all duration-200"
        style={{
          width: '100%',
          boxSizing: 'border-box',
          padding: '26px 28px',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '30px',
          gap: '14px',
          opacity: 1,
        }}
      >
        <div>
          <h3 className="text-base sm:text-lg font-bold text-white tracking-tight mb-1.5">
            Next steps
          </h3>
          <p className="text-sm sm:text-base text-gray-300 leading-relaxed max-w-3xl">
            {isFree
              ? 'Post your first piece of content and share your unique community invitation link so friends and food lovers can join right away.'
              : 'Post your first piece of content and share your unique community invitation link so people can preview and subscribe to your community.'}
          </p>
        </div>

        <CommunityInviteBar
          communitySlug={slug}
          communityName={communityName}
          variant="card"
        />
      </div>

      {/* ─── Action Buttons ─── */}
      <div
        className="w-full flex flex-col sm:flex-row items-center pt-2"
        style={{
          display: 'flex',
          flexDirection: 'row',
          width: '100%',
          gap: '24px',
        }}
      >
        {/* Primary Button: Go to Creator Dashboard */}
        <button
          type="button"
          onClick={onGoToCommunity}
          className="transition-all duration-200 active:scale-[0.99] cursor-pointer hover:brightness-105"
          style={{
            flex: 1,
            height: '64px',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '12px',
            paddingLeft: '16px',
            paddingRight: '16px',
            background: '#FBBE15',
            color: '#111111',
            fontWeight: 700,
            fontSize: '16px',
            textAlign: 'center',
            border: 'none',
          }}
        >
          <span>Manage in Creator Dashboard →</span>
        </button>

        {/* Secondary Button: Create Another Community */}
        <button
          type="button"
          onClick={onCreateNew || onGoToCommunity}
          className="transition-all duration-200 active:scale-[0.99] cursor-pointer hover:brightness-110"
          style={{
            flex: 1,
            height: '64px',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '12px',
            paddingLeft: '16px',
            paddingRight: '16px',
            background: '#333333',
            color: '#FFFFFF',
            fontWeight: 600,
            fontSize: '16px',
            textAlign: 'center',
            border: '1px solid rgba(255, 255, 255, 0.08)',
          }}
        >
          <span>Create a new community</span>
        </button>
      </div>
    </div>
  );
}

export default CreatorCommunityApprovedCard;
