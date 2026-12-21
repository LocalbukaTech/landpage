'use client';

import {useState, useCallback, useEffect, useRef, useMemo} from 'react';
import {motion, AnimatePresence} from 'framer-motion';
import {Loader2} from 'lucide-react';
import type {Post} from '@/types/post';
import {feedStore, type FeedType} from '@/lib/feed-state';
import {markPostAsSeen} from '@/lib/feed-shuffle';
import {VideoPlayer} from '@/components/video/VideoPlayer';
import {ActionBar} from '@/components/video/ActionBar';
import {VideoNavigation} from '@/components/video/VideoNavigation';
import Comments from '@/components/video/comments';
import {useToggleLike, useToggleSave} from '@/lib/api/services/posts.hooks';
import {useBatchReportViews} from '@/lib/api/services/insights.hooks';
import {useRequireAuth} from '@/hooks/useRequireAuth';
import {ensureHttps, getOptimizedVideoUrl, getVideoThumbnailUrl} from '@/lib/utils';
import {AdFeedCard} from '@/components/video/AdFeedCard';
import {AdActionBar} from '@/components/video/AdActionBar';

const FEED_MUTED_SESSION_KEY = 'localbuka:feed-muted';
const AD_INTERVAL = 5; // Insert an In-Feed Ad card every 5 posts

export type FeedItem =
  | { type: 'post'; post: Post }
  | { type: 'ad'; id: string };

interface VideoFeedProps {
  posts: Post[];
  initialIndex?: number;
  initialMuted?: boolean;
  hideFollowButton?: boolean;
  showTimestamp?: boolean;
  initialCommentsOpen?: boolean;
  feedType?: FeedType;
  onLoadMore?: () => void;
  hasMore?: boolean;
  isLoadingMore?: boolean;
}

export function VideoFeed({
  posts,
  initialIndex = 0,
  initialMuted = true,
  hideFollowButton,
  showTimestamp = true,
  initialCommentsOpen = false,
  feedType = 'foryou',
  onLoadMore,
  hasMore,
  isLoadingMore,
}: VideoFeedProps) {
  // Interleave ads every AD_INTERVAL posts (or immediately after post 1 if ?testAd is passed)
  const effectiveAdInterval = useMemo(() => {
    if (typeof window !== 'undefined') {
      const search = new URLSearchParams(window.location.search);
      if (search.has('testAd') || search.has('adTest')) return 1;
    }
    return AD_INTERVAL;
  }, []);

  const feedItems = useMemo<FeedItem[]>(() => {
    if (!posts || posts.length === 0) return [];
    const items: FeedItem[] = [];
    posts.forEach((post, index) => {
      items.push({ type: 'post', post });
      if ((index + 1) % effectiveAdInterval === 0) {
        items.push({ type: 'ad', id: `feed-ad-${index + 1}` });
      }
    });
    return items;
  }, [posts, effectiveAdInterval]);

  // Map post-based initialIndex to feedItems index
  const mappedInitialIndex = useMemo(() => {
    if (!initialIndex || initialIndex === 0) return 0;
    const adsBefore = Math.floor(initialIndex / effectiveAdInterval);
    return initialIndex + adsBefore;
  }, [initialIndex, effectiveAdInterval]);

  const [currentIndex, setCurrentIndex] = useState(mappedInitialIndex);
  const currentItem = feedItems && feedItems.length > 0 ? feedItems[Math.min(currentIndex, feedItems.length - 1)] : null;
  const currentPost = currentItem?.type === 'post' ? currentItem.post : null;
  const [isGlobalMuted, setIsGlobalMuted] = useState(() => {
    if (typeof window === 'undefined') return initialMuted;

    const savedMuted = window.sessionStorage.getItem(FEED_MUTED_SESSION_KEY);
    if (savedMuted === 'true') return true;
    if (savedMuted === 'false') return false;

    return initialMuted;
  });
  const transitionTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const toggleLikeMutation = useToggleLike();
  const toggleSaveMutation = useToggleSave();

  // ── Batch view tracking ────────────────────────────────────────────────────
  // Report views after a post has been visible for 2 seconds; flush on unmount
  const batchReportViews = useBatchReportViews();
  const pendingViewsRef = useRef<Set<string>>(new Set());
  const viewTimerRef = useRef<NodeJS.Timeout | null>(null);
  // Stable ref so we can call mutate inside effects without stale-closure issues
  const batchMutateRef = useRef(batchReportViews.mutate);
  useEffect(() => {
    batchMutateRef.current = batchReportViews.mutate;
  });

  useEffect(() => {
    const post = currentPost;
    if (!post?.id) return;
    if (viewTimerRef.current) clearTimeout(viewTimerRef.current);
    viewTimerRef.current = setTimeout(() => {
      pendingViewsRef.current.add(post.id);
      // Flush eagerly when batch reaches 10 to avoid holding too many in memory
      if (pendingViewsRef.current.size >= 10) {
        const ids = Array.from(pendingViewsRef.current);
        pendingViewsRef.current.clear();
        batchMutateRef.current(ids);
      }
    }, 2000);
    return () => {
      if (viewTimerRef.current) clearTimeout(viewTimerRef.current);
    };
  }, [currentPost]);

  // Flush any remaining pending views when the feed unmounts
  useEffect(() => {
    return () => {
      if (viewTimerRef.current) clearTimeout(viewTimerRef.current);
      if (pendingViewsRef.current.size > 0) {
        const ids = Array.from(pendingViewsRef.current);
        pendingViewsRef.current.clear();
        batchMutateRef.current(ids);
      }
    };
  }, []);

  // --- COMMENTS DRAWER STATE ---
  const [isCommentsOpen, setIsCommentsOpen] = useState(initialCommentsOpen);

  const handleMuteChange = useCallback((muted: boolean) => {
    setIsGlobalMuted(muted);
  }, []);

  const isTransitioningRef = useRef(false);

  const [direction, setDirection] = useState(0);

  const handlePrevious = useCallback(() => {
    if (currentIndex > 0 && !isTransitioningRef.current) {
      isTransitioningRef.current = true;
      setDirection(-1);
      setCurrentIndex((prev) => prev - 1);
      if (transitionTimeoutRef.current)
        clearTimeout(transitionTimeoutRef.current);
      transitionTimeoutRef.current = setTimeout(() => {
        isTransitioningRef.current = false;
      }, 400);
    }
  }, [currentIndex]);

  const handleNext = useCallback(() => {
    if (currentIndex < feedItems.length - 1 && !isTransitioningRef.current) {
      isTransitioningRef.current = true;
      setDirection(1);
      setCurrentIndex((prev) => prev + 1);
      if (transitionTimeoutRef.current)
        clearTimeout(transitionTimeoutRef.current);
      transitionTimeoutRef.current = setTimeout(() => {
        isTransitioningRef.current = false;
      }, 400);
    }
  }, [currentIndex, feedItems.length]);

  useEffect(() => {
    return () => {
      if (transitionTimeoutRef.current)
        clearTimeout(transitionTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    window.sessionStorage.setItem(
      FEED_MUTED_SESSION_KEY,
      String(isGlobalMuted),
    );
  }, [isGlobalMuted]);

  // Count how many regular posts remain after currentIndex
  const remainingPosts = useMemo(() => {
    let count = 0;
    for (let i = currentIndex + 1; i < feedItems.length; i++) {
      if (feedItems[i].type === 'post') count++;
    }
    return count;
  }, [currentIndex, feedItems]);

  // Load more posts when approaching the end of the current list (e.g. 3 posts left)
  useEffect(() => {
    if (remainingPosts <= 3 && hasMore && !isLoadingMore && onLoadMore) {
      onLoadMore();
    }
  }, [remainingPosts, hasMore, isLoadingMore, onLoadMore]);

  // Persist the current video position and mark post as seen for feed ranking
  useEffect(() => {
    if (currentPost?.id) {
      feedStore.save(currentPost.id, feedType);
      markPostAsSeen(currentPost.id);
    }
  }, [currentPost, feedType]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        handlePrevious();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrevious]);

  // External mouse wheel & trackpad scrolling listener across the feeds page
  const wheelLockUntilRef = useRef<number>(0);

  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      // Don't intercept wheel if comments drawer is open
      if (isCommentsOpen) return;

      // Don't intercept if user is inside form inputs, textareas or interactive elements
      const target = e.target as HTMLElement | null;
      if (target?.closest('textarea, input, select, [data-prevent-swipe]')) return;

      const delta = e.deltaY;
      if (Math.abs(delta) < 4) return;

      const now = Date.now();

      // If within active scroll momentum lock window, absorb event & extend lock to swallow trailing inertia
      if (now < wheelLockUntilRef.current || isTransitioningRef.current) {
        wheelLockUntilRef.current = Math.max(wheelLockUntilRef.current, now + 350);
        return;
      }

      // Lock out any new scroll triggers for 800ms
      wheelLockUntilRef.current = now + 800;

      if (delta > 0) {
        handleNext();
      } else if (delta < 0) {
        handlePrevious();
      }
    };

    window.addEventListener('wheel', handleWheel, {passive: true});
    return () => {
      window.removeEventListener('wheel', handleWheel);
    };
  }, [handleNext, handlePrevious, isCommentsOpen]);

  const {requireAuth} = useRequireAuth();

  const handleLikeToggle = useCallback(() => {
    requireAuth(() => {
      if (currentPost?.id) {
        toggleLikeMutation.mutate(currentPost.id);
      }
    });
  }, [requireAuth, currentPost, toggleLikeMutation]);

  if (!feedItems || feedItems.length === 0) {
    return (
      <div className='flex items-center justify-center h-full w-full text-zinc-500 text-base'>
        <p>No posts available</p>
      </div>
    );
  }

  const fadeVariants = {
    enter: {opacity: 0},
    center: {opacity: 1},
    exit: {opacity: 0},
  };

  return (
    <div className='fixed top-14 bottom-16 left-0 right-0 flex items-center justify-center md:static md:top-auto md:bottom-auto md:left-auto md:right-auto md:w-full md:h-[calc(100vh-3rem)] md:gap-4 md:max-h-[850px] overscroll-none'>
      <div className='flex gap-3 items-end h-full w-full md:w-auto relative'>
        {currentItem && (
          <div
            className='relative h-full w-full md:w-[420px] md:min-w-[420px] flex-shrink-0 md:rounded-2xl overflow-hidden bg-black flex items-center justify-center'
            style={{width: '420px', maxWidth: '100%'}}>
            <AnimatePresence initial={false}>
              <motion.div
                key={currentItem.type === 'post' ? currentItem.post.id : currentItem.id}
                variants={fadeVariants}
                initial='enter'
                animate='center'
                exit='exit'
                transition={{
                  duration: 0.3,
                  ease: [0.25, 1, 0.5, 1],
                }}
                className='absolute inset-0 w-full h-full flex items-center justify-center overflow-hidden'>
                {currentItem.type === 'post' ? (
                  <VideoPlayer
                    post={currentItem.post}
                    isActive={true}
                    onSwipeUp={handleNext}
                    onSwipeDown={handlePrevious}
                    isMuted={isGlobalMuted}
                    onMuteChange={handleMuteChange}
                    showTimestamp={showTimestamp}
                    onLikeToggle={handleLikeToggle}
                  />
                ) : (
                  <AdFeedCard
                    onSwipeUp={handleNext}
                    onSwipeDown={handlePrevious}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        )}

        {currentPost ? (
          <div className='absolute right-2 bottom-20 md:static md:right-auto md:bottom-auto z-10'>
            <ActionBar
              post={currentPost}
              onCommentClick={() => setIsCommentsOpen(true)}
              onLikeToggle={() => toggleLikeMutation.mutate(currentPost.id)}
              onSaveToggle={() => toggleSaveMutation.mutate(currentPost.id)}
              hideFollowButton={hideFollowButton}
            />
          </div>
        ) : (
          <div className='absolute right-2 bottom-20 md:static md:right-auto md:bottom-auto z-10'>
            <AdActionBar />
          </div>
        )}

        {/* --- COMMENTS DRAWER --- */}
        <Comments
          postId={currentPost?.id || null}
          open={isCommentsOpen} // controlled by ActionBar button
          onClose={() => setIsCommentsOpen(false)} // closes drawer
        />

        {/* --- LOADING MORE SPINNER --- */}
        {isLoadingMore && (
          <div className='absolute bottom-20 left-1/2 -translate-x-1/2 z-30 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-2 border border-white/10'>
            <Loader2 className='w-4 h-4 animate-spin text-[#fbbe15]' />
            <span className='text-xs text-white/80 font-medium'>Loading more...</span>
          </div>
        )}
      </div>

      <div className='hidden md:block'>
        <VideoNavigation
          onPrevious={handlePrevious}
          onNext={handleNext}
          canGoPrevious={currentIndex > 0}
          canGoNext={currentIndex < feedItems.length - 1}
        />
      </div>

      {/* Background Preloader: poster images for next 2 items + metadata only for next 1 video */}
      <div className='hidden' aria-hidden='true'>
        {feedItems
          .slice(currentIndex + 1, currentIndex + 3)
          .filter((item): item is { type: 'post'; post: Post } => item.type === 'post')
          .map(({ post: nextPost }, offset) => {
            const posterSrc = nextPost.thumbnailUrl
              ? ensureHttps(nextPost.thumbnailUrl)
              : nextPost.mediaType === 'video'
              ? getVideoThumbnailUrl(nextPost)
              : undefined;
            return (
              <div key={`preload-${nextPost.id}`}>
                {posterSrc && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={posterSrc} alt='' loading='eager' />
                )}
                {offset === 0 && nextPost.mediaType === 'video' && nextPost.mediaUrl && (
                  <video
                    src={getOptimizedVideoUrl(nextPost.mediaUrl)}
                    preload='metadata'
                    muted
                    playsInline
                  />
                )}
              </div>
            );
          })}
      </div>
    </div>
  );
}
