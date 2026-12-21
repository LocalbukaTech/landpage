'use client';

import { use, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Compass } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { CommunityDetailView } from '@/components/community/CommunityDetailView';
import { useCommunity, useCommunityFeed } from '@/lib/api/services/community.hooks';

interface CommunityDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

function sanitizeImageUrl(url?: string | null, fallback = '/images/community/food-table.jpg'): string {
  if (!url || typeof url !== 'string') return fallback;
  const trimmed = url.trim();
  if (!trimmed || trimmed.startsWith('blob:')) return fallback;
  return trimmed;
}

export default function CommunityDetailPage({ params }: CommunityDetailPageProps) {
  const router = useRouter();
  const { id } = use(params);
  const {
    data: liveCommunity,
    isLoading: isLoadingCommunity,
    isError: isCommunityError,
  } = useCommunity(id);
  const { data: liveFeed } = useCommunityFeed(id);

  const resolvedRecentPosts = useMemo(() => {
    return (liveFeed?.items || [])
      .map((p) => ({
        id: p.id,
        image:
          p.mediaUrls && p.mediaUrls.length > 0 && !p.mediaUrls[0].startsWith('blob:')
            ? p.mediaUrls[0]
            : undefined,
        title: p.content || 'Community post',
      }))
      .slice(0, 6);
  }, [liveFeed]);

  // Show a clean neutral loading skeleton while fetching — NEVER flash demo/mock images!
  if (isLoadingCommunity) {
    return (
      <MainLayout>
        <div className='w-full shrink-0 max-w-[1117px] mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-6 pb-28 md:pb-12'>
          <div className='w-full h-48 sm:h-64 md:h-80 lg:h-[420px] rounded-2xl md:rounded-3xl bg-[#222225] animate-pulse' />
          <div className='-mt-12 sm:-mt-16 ml-4 sm:ml-8 relative z-10'>
            <div className='w-20 h-20 sm:w-28 sm:h-28 md:w-36 md:h-36 rounded-full bg-[#2a2a2e] border-4 border-[#1a1a1a] animate-pulse' />
          </div>
          <div className='px-2 sm:px-4 flex flex-col lg:flex-row justify-between gap-6'>
            <div className='space-y-3 flex-1 max-w-md'>
              <div className='h-8 w-2/3 rounded-xl bg-[#252528] animate-pulse' />
              <div className='h-4 w-full rounded-lg bg-[#252528] animate-pulse' />
              <div className='h-4 w-4/5 rounded-lg bg-[#252528] animate-pulse' />
            </div>
            <div className='w-full sm:max-w-[320px] lg:w-[292px] h-56 rounded-2xl bg-[#222225] animate-pulse' />
          </div>
        </div>
      </MainLayout>
    );
  }

  if (isCommunityError || !liveCommunity) {
    return (
      <MainLayout>
        <div className='w-full shrink-0 max-w-[680px] mx-auto px-4 py-12 text-center text-white space-y-4'>
          <div className='mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#f5c94d]/15 text-[#f5c94d]'>
            <Compass className='h-7 w-7' />
          </div>
          <h1 className='text-xl sm:text-2xl font-bold'>Community not found</h1>
          <p className='text-xs sm:text-sm text-zinc-400'>
            This community may have been removed or is not publicly visible yet.
          </p>
          <button
            type='button'
            onClick={() => router.push('/community')}
            className='rounded-full bg-[#f5c94d] px-6 py-2.5 text-sm font-bold text-black hover:bg-[#eab308] transition-all cursor-pointer'
          >
            Back to Communities
          </button>
        </div>
      </MainLayout>
    );
  }

  const cleanCover = sanitizeImageUrl(
    liveCommunity.coverImage || liveCommunity.avatar || liveCommunity.image,
    '/images/community/food-table.jpg'
  );
  const cleanAvatar = sanitizeImageUrl(
    liveCommunity.avatar || liveCommunity.coverImage || liveCommunity.image,
    '/images/community/avatar-1.png'
  );

  return (
    <MainLayout>
      <div className='w-full shrink-0 max-w-[1117px] mx-auto px-3 sm:px-4 py-3 sm:py-4'>
        <CommunityDetailView
          id={liveCommunity.slug || liveCommunity.id || id}
          name={liveCommunity.name}
          description={liveCommunity.description}
          coverImage={cleanCover}
          avatarImage={cleanAvatar}
          isFree={liveCommunity.isFree}
          isMember={Boolean(liveCommunity.isMember)}
          benefits={liveCommunity.benefits}
          price={
            liveCommunity.priceAmount
              ? `₦${liveCommunity.priceAmount.toLocaleString('en-NG')}`
              : '₦2,500'
          }
          yearlyPrice={
            liveCommunity.yearlyPriceAmount
              ? `or ₦${liveCommunity.yearlyPriceAmount.toLocaleString('en-NG')} billed yearly`
              : 'or ₦25,000 billed yearly'
          }
          owner={
            liveCommunity.creator
              ? liveCommunity.creator.replace(/^By\s+/i, '').replace(/\s+owned$/i, '')
              : 'LocalBuka Creator'
          }
          membersCount={`${liveCommunity.members} · ${
            resolvedRecentPosts.length > 0
              ? `${resolvedRecentPosts.length} ${
                  resolvedRecentPosts.length === 1 ? 'post' : 'posts'
                }`
              : liveCommunity.posts
          }`}
          recentPosts={resolvedRecentPosts}
          onBack={() => router.push('/community')}
        />
      </div>
    </MainLayout>
  );
}
