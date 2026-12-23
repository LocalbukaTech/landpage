'use client';

import { ArrowLeft, ChevronDown, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { BukaCategory } from '@/components/buka/BukaCategory';
import { BukaRestaurant } from '@/components/buka/BukaCard';
import { Images } from '@/public/images';
import { MobileBukaHome } from '@/components/buka/mobile/MobileBukaHome';
import { Typewriter } from '@/components/anim/Typewriter';
import { motion, AnimatePresence } from 'framer-motion';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { DisplayAd } from '@/components/ads/DisplayAd';
import { BukaGuide } from '@/components/buka/BukaGuide';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  useSearchRestaurants,
  useTrendingRestaurants,
} from '@/lib/api';
import { Restaurant } from '@/lib/api/services/restaurants.service';
import { CgSpinner } from 'react-icons/cg';
import Link from 'next/link';
import Image from 'next/image';
import { useGeolocation } from '@/hooks/useGeolocation';
import { RESTAURANT_PLACEHOLDER_IMG, BUKA_HERO_LANGUAGES } from '@/lib/constants';

// Sort BukaRestaurant arrays: DB items first, then Google, each group by latest updatedAt

// Helper to map API restaurant to BukaRestaurant UI interface
const mapToBukaRestaurant = (res: Restaurant): BukaRestaurant => ({
  id: res.id || res.googlePlaceId || Math.random().toString(),
  name: res.name || 'Unknown Restaurant',
  image:
    res.photos && res.photos.length > 0
      ? res.photos[0]
      : RESTAURANT_PLACEHOLDER_IMG,
  rating: res.avgRating || res.googleRating || 0,
  reviewCount: res.reviewCount || 0,
  address: res.address || 'No address provided',
  tags: [res.cuisine, res.source === 'google' ? 'Google' : 'Local'].filter(
    Boolean,
  ) as string[],
  hygiene: 5.0,
  affordability: 5.0,
  foodQuality: 5.0,
  rawRestaurant: res,
});

// Cuisine Data
const cuisines = [
  { name: 'Nigeria Cuisine', image: Images.image1 },
  { name: 'Yoruba Cuisine', image: Images.image2 },
  { name: 'Igbo Cuisine', image: Images.image3 },
  {
    name: 'Hausa Cuisine',
    image:
      'https://images.unsplash.com/photo-1567982047351-76b6f93e38ee?w=600&q=80',
  },
  {
    name: 'Calabar Cuisine',
    image:
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80',
  },
  {
    name: 'Edo Cuisine',
    image:
      'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80',
  },
];

export default function BukaPage() {
  const router = useRouter();
  const { requireAuth } = useRequireAuth();
  const { lat, lng, loading: loadingGeo } = useGeolocation();
  // The Christmas hero plays once as a video (MP4/H.264 plays the same in
  // Safari, Chrome and Firefox) and then rests on its final frame. While the
  // browser blocks autoplay (e.g. Low Power Mode), the final still covers it.
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  const [showHeroStill, setShowHeroStill] = useState(false);
  const [isNavigatingBack, setIsNavigatingBack] = useState(false);
  const backFallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    router.prefetch('/');
    return () => {
      if (backFallbackTimerRef.current) {
        clearTimeout(backFallbackTimerRef.current);
      }
    };
  }, [router]);

  // Only load the video where the desktop hero is shown (it is hidden below md).
  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video || !window.matchMedia('(min-width: 768px)').matches) return;
    video.src = '/videos/buka_christmas.mp4';
    video.muted = true;

    let started = false;
    const tryPlay = () => {
      // Browsers interrupt videos in background tabs, so wait until it is seen
      if (started || document.hidden) return;
      video.play().catch((error: unknown) => {
        // An interrupted play is retried; only a blocked one needs the still
        if (error instanceof DOMException && error.name === 'NotAllowedError') {
          setShowHeroStill(true);
        }
      });
    };
    const stopRetrying = () => {
      document.removeEventListener('visibilitychange', tryPlay);
      window.removeEventListener('pointerdown', tryPlay);
      window.removeEventListener('keydown', tryPlay);
      video.removeEventListener('canplay', tryPlay);
    };
    const handlePlaying = () => {
      started = true;
      setShowHeroStill(false);
    };
    // Resume if the browser paused it part-way while the tab was hidden
    const handlePause = () => {
      if (!video.ended) started = false;
    };

    document.addEventListener('visibilitychange', tryPlay);
    window.addEventListener('pointerdown', tryPlay);
    window.addEventListener('keydown', tryPlay);
    video.addEventListener('canplay', tryPlay);
    video.addEventListener('playing', handlePlaying);
    video.addEventListener('pause', handlePause);
    video.addEventListener('ended', stopRetrying);
    tryPlay();

    return () => {
      stopRetrying();
      video.removeEventListener('playing', handlePlaying);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('ended', stopRetrying);
    };
  }, []);

  const handleGoBack = useCallback(() => {
    if (isNavigatingBack) return;
    setIsNavigatingBack(true);

    let sameOriginReferrerPath: string | null = null;
    try {
      if (document.referrer) {
        const refUrl = new URL(document.referrer);
        if (refUrl.origin === window.location.origin) {
          sameOriginReferrerPath = `${refUrl.pathname}${refUrl.search}${refUrl.hash}`;
        }
      }
    } catch {
      sameOriginReferrerPath = null;
    }

    const fallbackTarget =
      sameOriginReferrerPath && sameOriginReferrerPath !== '/buka'
        ? sameOriginReferrerPath
        : '/';

    const canGoBackInApp =
      typeof window !== 'undefined' &&
      window.history.length > 1 &&
      (!document.referrer || Boolean(sameOriginReferrerPath));

    if (canGoBackInApp) {
      router.back();
    } else {
      router.push(fallbackTarget);
    }

    // Failsafe: if soft navigation stalls behind heavy hero media (e.g. the animated hero),
    // force a hard navigation so the user isn't stuck waiting ~10s with no response.
    backFallbackTimerRef.current = setTimeout(() => {
      if (window.location.pathname === '/buka') {
        window.location.assign(fallbackTarget);
      }
    }, 1500);
  }, [isNavigatingBack, router]);

  // Fetch unified restaurants for user location
  const { data: searchResponse, isLoading: isLoadingSearch } =
    useSearchRestaurants(
      {
        lat: lat || 6.5244,
        lng: lng || 3.3792,
        radius: 50000,
        page: 1,
        pageSize: 20,
      },
      !loadingGeo,
    );

  const { data: trendingData, isLoading: isLoadingTrending } =
    useTrendingRestaurants(
      {
        lat: lat || 6.5244,
        lng: lng || 3.3792,
        radius: 50000,
        page: 1,
        pageSize: 20,
      },
      !loadingGeo,
    );

  const trendingUiRestaurants = useMemo(() => {
    const rawData = trendingData as unknown as
      | { data?: Restaurant[] }
      | Restaurant[];
    const arrayData = Array.isArray(rawData) ? rawData : rawData?.data;
    const mapped = Array.isArray(arrayData)
      ? arrayData.map(mapToBukaRestaurant)
      : [];
    // Sort by rating descending (highest rated first), then review count
    return [...mapped].sort((a, b) => {
      if (b.rating !== a.rating) return b.rating - a.rating;
      return b.reviewCount - a.reviewCount;
    });
  }, [trendingData]);

  // Combine into a unified list
  const combinedAll = useMemo(() => {
    let rawList: any[] = [];
    if (
      searchResponse &&
      (searchResponse as any).data &&
      Array.isArray((searchResponse as any).data)
    ) {
      rawList = (searchResponse as any).data;
    } else if (
      searchResponse &&
      (searchResponse as any).data?.data &&
      Array.isArray((searchResponse as any).data.data)
    ) {
      rawList = (searchResponse as any).data.data;
    } else if (Array.isArray(searchResponse)) {
      rawList = searchResponse;
    }

    return rawList.map(mapToBukaRestaurant);
  }, [searchResponse]);

  // Deduplicated unified pool of all fetched restaurants
  const allPool = useMemo(() => {
    const map = new Map<string, BukaRestaurant>();
    [...trendingUiRestaurants, ...combinedAll].forEach((r) => {
      if (!map.has(r.id)) map.set(r.id, r);
    });
    return Array.from(map.values());
  }, [trendingUiRestaurants, combinedAll]);

  // 1. Trending: Highest rated restaurants
  const topRestaurants = useMemo(() => {
    if (trendingUiRestaurants.length > 0) {
      return trendingUiRestaurants.slice(0, 5);
    }
    return [...combinedAll].sort((a, b) => b.rating - a.rating).slice(0, 5);
  }, [trendingUiRestaurants, combinedAll]);

  // 2. Top Bukas: Top rated local bukas / restaurants
  const topBukas = useMemo(() => {
    const localBukas = allPool.filter(
      (r) => r.rawRestaurant?.source === 'local',
    );
    const pool = localBukas.length >= 3 ? localBukas : allPool;
    return [...pool].sort((a, b) => b.rating - a.rating).slice(0, 5);
  }, [allPool]);

  // 3. Hidden Gems: Highly rated spots not in top 3 of trending
  const hiddenGems = useMemo(() => {
    const topIds = new Set(topRestaurants.slice(0, 3).map((r) => r.id));
    const pool = allPool.filter((r) => !topIds.has(r.id));
    const highRated = pool.filter((r) => r.rating >= 4.0);
    const source = highRated.length >= 3 ? highRated : pool;
    return [...source].sort((a, b) => b.rating - a.rating).slice(0, 6);
  }, [allPool, topRestaurants]);

  // 4. Street Favorites: Popular local street joints and top affordable spots
  const streetFavorites = useMemo(() => {
    const topIds = new Set([...topRestaurants, ...topBukas].map((r) => r.id));
    let pool = allPool.filter((r) => !topIds.has(r.id));
    if (pool.length < 3) {
      pool = allPool;
    }
    return [...pool]
      .sort(
        (a, b) =>
          (b.affordability || b.rating) - (a.affordability || a.rating),
      )
      .slice(0, 6);
  }, [allPool, topRestaurants, topBukas]);

  const isLoading = isLoadingTrending || isLoadingSearch;
  const [activeHeroLangIndex, setActiveHeroLangIndex] = useState(0);
  const activeHeroContent =
    BUKA_HERO_LANGUAGES[activeHeroLangIndex] || BUKA_HERO_LANGUAGES[0];

  return (
    <>
      {/* ─── Mobile View (< md) ─── */}
      <div className='block md:hidden'>
        <MobileBukaHome
          isLoading={isLoading}
          topRestaurants={topRestaurants}
          topBukas={topBukas}
          hiddenGems={hiddenGems}
          streetFavorites={streetFavorites}
          cuisines={cuisines}
        />
      </div>

      {/* ─── Desktop View (≥ md) ─── */}
      <div className='hidden md:block w-full min-h-screen bg-[#1a1a1a]'>
        <div className='max-w-[1440px] mx-auto'>
          {/* Hero Section */}
          <section className='relative w-full overflow-hidden h-[60vh] md:h-[90vh]'>
            <div
              className='absolute inset-0 bg-cover bg-center bg-no-repeat'
              style={{ backgroundImage: "url('/images/buka_hero_christmas.jpg')" }}
            />
            <video
              ref={heroVideoRef}
              className={`absolute inset-0 h-full w-full object-cover ${
                showHeroStill ? 'opacity-0' : ''
              }`}
              poster='/images/buka_christmas_poster.jpg'
              muted
              playsInline
              preload='auto'
              disablePictureInPicture
              aria-hidden='true'
              onError={() => setShowHeroStill(true)}
            />
            <div className='absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent' />

            <button
              type='button'
              onClick={handleGoBack}
              disabled={isNavigatingBack}
              className='absolute top-4 left-4 md:top-8 md:left-8 z-20 flex items-center justify-center w-10 h-10 rounded-full buka-glass text-white hover:bg-white/10 active:scale-95 transition-all cursor-pointer disabled:opacity-70'
              aria-label='Go back'>
              {isNavigatingBack ? (
                <Loader2 size={18} className='animate-spin' />
              ) : (
                <ArrowLeft size={20} />
              )}
            </button>

            <Image
              src='/images/buka-hero-overlay.png'
              alt=''
              fill
              className='absolute bottom-0 left-0 z-5 pointer-events-none object-contain object-bottom-left'
            />

            <div className='absolute bottom-6 left-4 right-4 md:bottom-16 md:left-8 md:right-auto md:max-w-xl z-10 flex flex-col gap-4 md:gap-5'>
              <h1 className='text-white text-2xl md:text-[34px] font-extrabold leading-tight min-h-[40px] md:min-h-[50px] flex items-center'>
                <Typewriter
                  words={BUKA_HERO_LANGUAGES.map((item) => item.headline)}
                  typingSpeed={50}
                  deletingSpeed={25}
                  pauseTime={2500}
                  onIndexChange={setActiveHeroLangIndex}
                  className='text-white drop-shadow-md'
                  cursorClassName='bg-[#fbbe15] w-[3px]'
                />
              </h1>
              <div className='min-h-[44px] flex items-center'>
                <AnimatePresence mode='wait'>
                  <motion.p
                    key={activeHeroLangIndex}
                    initial={{ opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -3 }}
                    transition={{ duration: 0.25 }}
                    className='text-white/80 text-sm md:text-base leading-relaxed'>
                    {activeHeroContent.body}
                  </motion.p>
                </AnimatePresence>
              </div>
              <div className='flex flex-row gap-3 md:gap-4 w-full'>
                <Link
                  href='/buka/restaurant'
                  className='flex-1 md:flex-none md:w-fit text-center px-6 md:px-10 py-3 md:py-3.5 bg-[#fbbe15] text-[#1a1a1a] text-sm font-semibold rounded-lg hover:bg-[#e5ac10] transition-colors cursor-pointer border-none'>
                  Explore Restaurants
                </Link>
                <button
                  onClick={() => {
                    requireAuth(() => {
                      router.push('/buka/my-restaurant');
                    });
                  }}
                  className='flex-1 md:flex-none md:w-fit text-center px-6 md:px-10 py-3 md:py-3.5 relative buka-glass text-white text-sm font-semibold rounded-lg hover:bg-white/10 transition-colors cursor-pointer'>
                  List Restaurant
                </button>
              </div>
            </div>
            {/* Animated Scroll Down Indicator for Desktop */}
            <div
              onClick={() => {
                const categoriesElement = document.getElementById('buka-categories');
                if (categoriesElement) {
                  categoriesElement.scrollIntoView({ behavior: 'smooth' });
                } else {
                  window.scrollTo({
                    top: window.innerHeight * 0.9,
                    behavior: 'smooth',
                  });
                }
              }}
              className='absolute bottom-8 left-1/2 -translate-x-1/2 hidden md:flex min-[1441px]:hidden flex-col items-center gap-1 z-10 cursor-pointer text-white/70 hover:text-[#fbbe15] transition-colors group animate-bounce'
            >
              <span className='text-[10px] font-bold tracking-widest uppercase opacity-80 group-hover:opacity-100 transition-opacity'>Scroll Down</span>
              <ChevronDown size={20} className='text-white/60 group-hover:text-[#fbbe15] transition-colors' />
            </div>
          </section>

          {/* Categories Sections */}
          <div id='buka-categories' className='flex flex-col gap-8 md:gap-16 px-4 py-8 md:px-8 md:py-16'>
            {isLoading ? (
              <div className='flex items-center justify-center p-20'>
                <CgSpinner className='animate-spin text-[#fbbe15] text-4xl' />
              </div>
            ) : (
              <>
                {topRestaurants.length > 0 && (
                  <BukaCategory
                    title='Trending Restaurant'
                    restaurants={topRestaurants}
                  />
                )}
                {topBukas.length > 0 && (
                  <BukaCategory title="Top 5 Buka's" restaurants={topBukas} />
                )}
                {hiddenGems.length > 0 && (
                  <BukaCategory title="Hidden Gem's" restaurants={hiddenGems} />
                )}
              </>
            )}
          </div>

          {/* By Cuisine Section Hidden For Now */}

          {/* Display ad (shows the LocalBuka banner until Google fills it); never on an empty page */}
          <div className='px-4 pb-8 md:px-8 md:pb-16'>
            <div className='w-[92%] mx-auto'>
              {!isLoading && allPool.length > 0 && <DisplayAd
                slot='9727155002'
                fallbackSrc='/images/buka_middle_Image.png'
                fallbackAlt='LocalBuka'
                fallbackHref='/buka/restaurant'
              />}
            </div>
          </div>

          {/* Street Favorites Section */}
          <div className='px-4 pb-8 md:px-8 md:pb-16'>
            {!isLoading && streetFavorites.length > 0 && (
              <BukaCategory
                title='Street Favorites'
                restaurants={streetFavorites}
              />
            )}
          </div>
        </div>
      </div>

      <BukaGuide />
    </>
  );
}
