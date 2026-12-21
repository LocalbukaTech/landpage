'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  MapPin,
  Star,
  Heart,
  Users,
  ArrowRight,
  UtensilsCrossed,
  Loader2,
  LocateFixed,
} from 'lucide-react';
import { Reveal } from '@/components/anim/Reveal';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useAuth } from '@/context/AuthContext';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import {
  useSearchRestaurants,
  useTrendingRestaurants,
  useSavedRestaurants,
  useSaveRestaurant,
  useRemoveSavedRestaurant,
  useImportGoogleRestaurant,
} from '@/lib/api';
import type { Restaurant } from '@/lib/api/services/restaurants.service';
import { RESTAURANT_PLACEHOLDER_IMG } from '@/lib/constants';

type PriceFilter = 'all' | 'near' | 'budget' | 'mid' | 'premium';

const DEFAULT_LAT = 6.5244;
const DEFAULT_LNG = 3.3792;

function extractRestaurants(raw: unknown): Restaurant[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw as Restaurant[];
  const obj = raw as { data?: unknown };
  if (Array.isArray(obj.data)) return obj.data as Restaurant[];
  if (
    obj.data &&
    typeof obj.data === 'object' &&
    Array.isArray((obj.data as { data?: unknown }).data)
  ) {
    return (obj.data as { data: Restaurant[] }).data;
  }
  return [];
}

function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function normalizeImageUrl(url?: string | null): string {
  if (!url || url === RESTAURANT_PLACEHOLDER_IMG) return '';
  if (url.startsWith('http://res.cloudinary.com')) {
    return url.replace('http://', 'https://');
  }
  return url;
}

function formatPriceBadge(priceLevel: number | null | undefined): string {
  if (!priceLevel || priceLevel <= 0) return '';
  if (priceLevel === 1) return '₦ Budget';
  if (priceLevel === 2) return '₦₦ Mid-range';
  return '₦₦₦ Premium';
}

function extractImportedId(response: unknown): string | null {
  const r = response as {
    id?: string;
    data?: { id?: string; data?: { id?: string } };
  };
  return r?.data?.data?.id || r?.data?.id || r?.id || null;
}

interface LiveSpotCardProps {
  restaurant: Restaurant;
  index: number;
  userLat: number;
  userLng: number;
  isWishlisted: boolean;
  onToggleWishlist: (restaurant: Restaurant) => Promise<void>;
}

function LiveSpotCard({
  restaurant,
  index,
  userLat,
  userLng,
  isWishlisted,
  onToggleWishlist,
}: LiveSpotCardProps) {
  const router = useRouter();
  const { requireAuth } = useRequireAuth();
  const { mutateAsync: importRestaurant } = useImportGoogleRestaurant();

  const [imgFailed, setImgFailed] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [isTogglingSave, setIsTogglingSave] = useState(false);

  const imageSrc = !imgFailed
    ? normalizeImageUrl(restaurant.photos?.[0])
    : '';
  const rating = restaurant.avgRating || restaurant.googleRating || 0;
  const priceLabel = formatPriceBadge(restaurant.priceLevel);

  const distanceLabel = useMemo(() => {
    if (
      typeof restaurant.lat === 'number' &&
      typeof restaurant.lng === 'number' &&
      (restaurant.lat !== 0 || restaurant.lng !== 0)
    ) {
      const km = haversineKm(userLat, userLng, restaurant.lat, restaurant.lng);
      if (Number.isFinite(km) && km < 200) {
        return km < 1 ? `${Math.round(km * 1000)} m away` : `${km.toFixed(1)} km away`;
      }
    }
    return restaurant.city || restaurant.address || 'Nearby';
  }, [restaurant.lat, restaurant.lng, restaurant.city, restaurant.address, userLat, userLng]);

  const tagSummary = useMemo(() => {
    const parts = [
      restaurant.cuisine?.trim(),
      restaurant.source === 'local' ? 'Local Buka' : 'Verified Spot',
    ].filter(Boolean);
    return parts.join(' · ');
  }, [restaurant.cuisine, restaurant.source]);

  const isDirectLink =
    Boolean(restaurant.id) &&
    (!restaurant.status || restaurant.status === 'approved');

  const handleCardClick = async (e: React.MouseEvent) => {
    if (isDirectLink) return;
    e.preventDefault();
    if (isOpening) return;

    const placeId = restaurant.googlePlaceId;
    if (!placeId) {
      router.push('/buka/restaurant');
      return;
    }

    requireAuth(async () => {
      setIsOpening(true);
      try {
        const res = await importRestaurant(placeId);
        const newId = extractImportedId(res);
        if (newId) {
          router.push(`/buka/restaurant/${newId}`);
        }
      } finally {
        setIsOpening(false);
      }
    });
  };

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isTogglingSave) return;
    requireAuth(async () => {
      setIsTogglingSave(true);
      try {
        await onToggleWishlist(restaurant);
      } finally {
        setIsTogglingSave(false);
      }
    });
  };

  const cardInner = (
    <Reveal
      direction='up'
      delay={Math.min(index * 0.06, 0.35)}
      duration={0.5}
      className='bg-white dark:bg-[#16171C] rounded-2xl overflow-hidden shadow-sm border border-gray-100 dark:border-white/10 group cursor-pointer hover:shadow-md transition-all h-full flex flex-col relative'
    >
      {isOpening && (
        <div className='absolute inset-0 z-20 bg-black/40 backdrop-blur-[1px] flex items-center justify-center'>
          <Loader2 className='w-6 h-6 animate-spin text-[#FFC727]' />
        </div>
      )}

      {/* Image Container */}
      <div className='relative h-48 w-full bg-[#0A1E44]/5 dark:bg-white/5 shrink-0 overflow-hidden'>
        {imageSrc ? (
          <Image
            src={imageSrc}
            alt={restaurant.name}
            fill
            sizes='(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw'
            className='object-cover group-hover:scale-105 transition-transform duration-500'
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className='w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0A1E44]/10 to-[#FFC727]/20 text-[#0A1E44]/50 dark:text-zinc-400'>
            <UtensilsCrossed className='w-10 h-10 mb-1' />
            <span className='text-[11px] font-medium'>LocalBuka Spot</span>
          </div>
        )}

        {/* Rating Badge */}
        {rating > 0 && (
          <div className='absolute top-3 left-3 bg-white/95 dark:bg-[#121318]/90 backdrop-blur-sm px-2.5 py-1 rounded-lg flex items-center gap-1 text-sm font-bold text-[#0A1E44] dark:text-white shadow-xs'>
            <Star className='w-3.5 h-3.5 fill-[#FFC727] text-[#FFC727]' />
            {rating.toFixed(1)}
          </div>
        )}

        {/* Heart / Save Button */}
        <button
          type='button'
          onClick={handleWishlistClick}
          disabled={isTogglingSave}
          aria-label={isWishlisted ? `Remove ${restaurant.name} from saved` : `Save ${restaurant.name}`}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
            isWishlisted
              ? 'bg-[#FFC727] text-[#0A1E44]'
              : 'bg-white/90 dark:bg-[#121318]/85 backdrop-blur-sm hover:bg-white dark:hover:bg-[#1E2028] text-gray-500 dark:text-zinc-300 hover:text-red-500'
          }`}
        >
          {isTogglingSave ? (
            <Loader2 className='w-3.5 h-3.5 animate-spin' />
          ) : (
            <Heart
              className={`w-4 h-4 ${isWishlisted ? 'fill-[#0A1E44]' : ''}`}
            />
          )}
        </button>
      </div>

      {/* Content */}
      <div className='p-4 flex flex-col flex-1'>
        <h4 className='text-base font-bold text-[#0A1E44] dark:text-white truncate'>
          {restaurant.name}
        </h4>
        <div className='flex items-center gap-1.5 text-xs text-gray-500 dark:text-zinc-400 mt-1 mb-3 truncate'>
          {priceLabel && (
            <>
              <span className='font-bold text-[#0A1E44] dark:text-[#FFC727]'>{priceLabel}</span>
              <span>·</span>
            </>
          )}
          <span className='capitalize truncate'>{tagSummary}</span>
        </div>

        <div className='mt-auto flex flex-col gap-1.5 text-xs text-gray-500 dark:text-zinc-400'>
          <div className='flex items-center gap-1.5 min-w-0'>
            <MapPin className='w-3.5 h-3.5 text-[#FFC727] shrink-0' />
            <span className='truncate'>{distanceLabel}</span>
          </div>
          <div className='flex items-center gap-1.5'>
            <Users className='w-3.5 h-3.5 text-[#FFC727] shrink-0' />
            <span>
              {restaurant.reviewCount > 0
                ? `Recommended by ${restaurant.reviewCount} ${
                    restaurant.reviewCount === 1 ? 'person' : 'people'
                  }`
                : 'Popular on LocalBuka'}
            </span>
          </div>
        </div>
      </div>
    </Reveal>
  );

  if (isDirectLink && restaurant.id) {
    return (
      <Link href={`/buka/restaurant/${restaurant.id}`} className='block h-full'>
        {cardInner}
      </Link>
    );
  }

  return (
    <div onClick={handleCardClick} className='h-full'>
      {cardInner}
    </div>
  );
}

export function MealExplorerSection() {
  const { lat, lng, loading: loadingGeo } = useGeolocation();
  const { isAuthenticated } = useAuth();
  const { mutateAsync: saveToWishlist } = useSaveRestaurant();
  const { mutateAsync: removeFromWishlist } = useRemoveSavedRestaurant();
  const { mutateAsync: importRestaurant } = useImportGoogleRestaurant();
  const { data: savedData } = useSavedRestaurants(isAuthenticated);

  const [queryInput, setQueryInput] = useState('');
  const [locationInput, setLocationInput] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [submittedCity, setSubmittedCity] = useState('');
  const [activeFilter, setActiveFilter] = useState<PriceFilter>('near');

  const effectiveLat = lat || DEFAULT_LAT;
  const effectiveLng = lng || DEFAULT_LNG;

  // Use the exact same live Buka API endpoints as /buka
  const { data: trendingData, isLoading: isLoadingTrending } =
    useTrendingRestaurants(
      {
        lat: effectiveLat,
        lng: effectiveLng,
        radius: 50000,
        page: 1,
        pageSize: 20,
      },
      !loadingGeo
    );

  const { data: searchData, isLoading: isLoadingSearch } =
    useSearchRestaurants(
      {
        q: submittedQuery || undefined,
        city: submittedCity || undefined,
        lat: submittedCity ? undefined : effectiveLat,
        lng: submittedCity ? undefined : effectiveLng,
        radius: 50000,
        page: 1,
        pageSize: 20,
      },
      !loadingGeo
    );

  // Deduplicated live pool combining trending + search (prioritizing search when query/city active)
  const liveRestaurants = useMemo(() => {
    const searchList = extractRestaurants(searchData);
    const trendingList = extractRestaurants(trendingData);

    const primary =
      submittedQuery || submittedCity
        ? searchList
        : [...trendingList, ...searchList];

    const seen = new Map<string, Restaurant>();
    for (const r of primary) {
      const key = r.id || r.googlePlaceId || r.name;
      if (key && !seen.has(key)) {
        seen.set(key, r);
      }
    }

    const pool = Array.from(seen.values());

    let filtered = pool;
    if (activeFilter === 'budget') {
      const matches = pool.filter((r) => r.priceLevel === 1);
      filtered = matches.length > 0 ? matches : pool;
    } else if (activeFilter === 'mid') {
      const matches = pool.filter((r) => r.priceLevel === 2);
      filtered = matches.length > 0 ? matches : pool;
    } else if (activeFilter === 'premium') {
      const matches = pool.filter((r) => (r.priceLevel ?? 0) >= 3);
      filtered = matches.length > 0 ? matches : pool;
    }

    return [...filtered]
      .sort((a, b) => {
        if (activeFilter === 'near') {
          const distA =
            typeof a.lat === 'number' && typeof a.lng === 'number'
              ? haversineKm(effectiveLat, effectiveLng, a.lat, a.lng)
              : Number.POSITIVE_INFINITY;
          const distB =
            typeof b.lat === 'number' && typeof b.lng === 'number'
              ? haversineKm(effectiveLat, effectiveLng, b.lat, b.lng)
              : Number.POSITIVE_INFINITY;
          if (Math.abs(distA - distB) > 0.5) return distA - distB;
        }
        const ratingA = a.avgRating || a.googleRating || 0;
        const ratingB = b.avgRating || b.googleRating || 0;
        if (ratingB !== ratingA) return ratingB - ratingA;
        return (b.reviewCount || 0) - (a.reviewCount || 0);
      })
      .slice(0, 8);
  }, [
    searchData,
    trendingData,
    submittedQuery,
    submittedCity,
    activeFilter,
    effectiveLat,
    effectiveLng,
  ]);

  const savedIds = useMemo(() => {
    const ids = new Set<string>();
    if (!isAuthenticated || !savedData) return ids;
    const responseData = (savedData as { data?: unknown })?.data;
    const items = Array.isArray(
      (responseData as { data?: unknown })?.data
    )
      ? ((responseData as { data: unknown[] }).data)
      : Array.isArray(responseData)
        ? responseData
        : [];
    for (const item of items as Array<{ restaurant?: Restaurant; id?: string; googlePlaceId?: string }>) {
      const r = item.restaurant || item;
      if (r?.id) ids.add(r.id);
      if (r?.googlePlaceId) ids.add(r.googlePlaceId);
    }
    return ids;
  }, [isAuthenticated, savedData]);

  const handleToggleWishlist = async (restaurant: Restaurant) => {
    let dbId = restaurant.id;
    const isSaved =
      (dbId && savedIds.has(dbId)) ||
      (restaurant.googlePlaceId && savedIds.has(restaurant.googlePlaceId));

    if (isSaved && dbId) {
      await removeFromWishlist(dbId);
      return;
    }

    if (!dbId && restaurant.googlePlaceId) {
      const imported = await importRestaurant(restaurant.googlePlaceId);
      dbId = extractImportedId(imported);
    }

    if (dbId) {
      await saveToWishlist(dbId);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedQuery(queryInput.trim());
    setSubmittedCity(locationInput.trim());
  };

  const handleUseMyLocation = () => {
    setLocationInput('');
    setSubmittedCity('');
    setActiveFilter('near');
  };

  const isLoading = loadingGeo || isLoadingTrending || isLoadingSearch;

  const filterPills: { id: PriceFilter; label: string }[] = [
    { id: 'near', label: 'Near me' },
    { id: 'budget', label: '₦ Budget' },
    { id: 'mid', label: '₦₦ Mid-range' },
    { id: 'premium', label: '₦₦₦ Premium' },
  ];

  return (
    <section id='discover' className='bg-[#FDFBF7] dark:bg-[#0D0E11] py-24 transition-colors duration-300'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
        {/* Header */}
        <div className='text-center max-w-3xl mx-auto mb-12'>
          <Reveal direction='up' duration={0.6}>
            <h2 className='text-[#0A1E44] dark:text-white text-4xl md:text-5xl font-bold mb-4'>
              Find your next meal near you
            </h2>
            <p className='text-gray-600 dark:text-zinc-300 text-lg'>
              Discover local food, compare your options, and see what people are
              recommending.
            </p>
          </Reveal>
        </div>

        {/* Search Bar Container */}
        <Reveal
          direction='up'
          delay={0.1}
          duration={0.6}
          className='max-w-4xl mx-auto mb-8'
        >
          <form
            onSubmit={handleSearchSubmit}
            className='bg-white dark:bg-[#16171C] p-2 rounded-2xl shadow-sm border border-gray-200 dark:border-white/10 flex flex-col md:flex-row items-center gap-2'
          >
            {/* Search Input */}
            <div className='flex items-center flex-1 w-full px-4 py-2 border-b md:border-b-0 md:border-r border-gray-200 dark:border-white/10'>
              <Search className='text-gray-400 w-5 h-5 mr-3 shrink-0' />
              <label htmlFor='landing-meal-search' className='sr-only'>
                Search meals or restaurants
              </label>
              <input
                id='landing-meal-search'
                type='search'
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder='Search meals or spots, e.g. jollof, suya, shawarma...'
                className='w-full outline-none text-gray-700 dark:text-white placeholder:text-gray-400 dark:placeholder:text-zinc-500 bg-transparent text-sm'
              />
            </div>

            {/* Location Input */}
            <div className='flex items-center flex-1 w-full px-4 py-2'>
              <button
                type='button'
                onClick={handleUseMyLocation}
                title='Use my current location'
                aria-label='Use my current location'
                className='text-[#0A1E44] dark:text-[#FFC727] hover:text-[#FFC727] mr-3 shrink-0 cursor-pointer'
              >
                <LocateFixed className='w-5 h-5' />
              </button>
              <label htmlFor='landing-location-search' className='sr-only'>
                City or location
              </label>
              <input
                id='landing-location-search'
                type='text'
                value={locationInput}
                onChange={(e) => setLocationInput(e.target.value)}
                placeholder='Use my location or type a city (e.g. Lagos)'
                className='w-full outline-none text-gray-700 dark:text-white placeholder:text-gray-400 dark:placeholder:text-zinc-500 bg-transparent text-sm'
              />
            </div>

            {/* Search Button */}
            <button
              type='submit'
              className='w-full md:w-auto bg-[#FFC727] text-[#0A1E44] font-bold px-8 py-3 rounded-xl hover:bg-yellow-400 transition-colors cursor-pointer'
            >
              Search
            </button>
          </form>
        </Reveal>

        {/* Filter Pills */}
        <Reveal
          direction='up'
          delay={0.2}
          duration={0.6}
          className='flex flex-wrap justify-center gap-3 mb-12'
        >
          {filterPills.map((filter) => {
            const isActive = activeFilter === filter.id;
            return (
              <button
                key={filter.id}
                type='button'
                onClick={() => setActiveFilter(filter.id)}
                className={`px-6 py-2 rounded-full border font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#0A1E44] border-[#0A1E44] text-white dark:bg-[#FFC727] dark:border-[#FFC727] dark:text-[#0A1E44]'
                    : 'bg-white dark:bg-[#16171C] border-gray-300 dark:border-white/15 text-gray-700 dark:text-zinc-200 hover:border-[#0A1E44] dark:hover:border-[#FFC727] hover:text-[#0A1E44] dark:hover:text-[#FFC727]'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
          {(submittedQuery || submittedCity) && (
            <button
              type='button'
              onClick={() => {
                setQueryInput('');
                setLocationInput('');
                setSubmittedQuery('');
                setSubmittedCity('');
              }}
              className='px-5 py-2 rounded-full border border-dashed border-gray-400 dark:border-zinc-600 text-gray-600 dark:text-zinc-300 hover:text-[#0A1E44] dark:hover:text-white text-sm font-medium bg-transparent cursor-pointer'
            >
              Clear search
            </button>
          )}
        </Reveal>

        {/* Popular Near You Live Grid */}
        <div>
          <div className='flex justify-between items-center mb-6'>
            <h3 className='text-2xl font-bold text-[#0A1E44] dark:text-white'>
              {submittedQuery
                ? `Results for "${submittedQuery}"`
                : 'Popular near you'}
            </h3>
            <Link
              href={
                submittedQuery
                  ? `/buka/restaurant?q=${encodeURIComponent(submittedQuery)}`
                  : '/buka'
              }
              className='text-[#0A1E44] dark:text-[#FFC727] font-semibold flex items-center gap-1 hover:underline'
            >
              View all <ArrowRight className='w-4 h-4' />
            </Link>
          </div>

          {isLoading ? (
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6'>
              {[0, 1, 2, 3, 4, 5, 6, 7].map((slot) => (
                <div
                  key={slot}
                  className='bg-white dark:bg-[#16171C] rounded-2xl overflow-hidden border border-gray-100 dark:border-white/10 shadow-sm animate-pulse'
                >
                  <div className='h-48 w-full bg-gray-200 dark:bg-zinc-800' />
                  <div className='p-4 space-y-2.5'>
                    <div className='h-5 w-3/4 bg-gray-200 dark:bg-zinc-800 rounded' />
                    <div className='h-3.5 w-1/2 bg-gray-100 dark:bg-zinc-800 rounded' />
                    <div className='h-3.5 w-2/3 bg-gray-100 dark:bg-zinc-800 rounded pt-2' />
                  </div>
                </div>
              ))}
            </div>
          ) : liveRestaurants.length === 0 ? (
            <div className='bg-white dark:bg-[#16171C] border border-gray-200 dark:border-white/10 rounded-2xl p-12 text-center space-y-3'>
              <UtensilsCrossed className='w-10 h-10 text-[#FFC727] mx-auto' />
              <h4 className='text-lg font-bold text-[#0A1E44] dark:text-white'>
                No spots matched that search
              </h4>
              <p className='text-sm text-gray-500 dark:text-zinc-400 max-w-md mx-auto'>
                Try another dish or browse all verified restaurants and local
                bukas on LocalBuka.
              </p>
              <Link
                href='/buka'
                className='inline-flex items-center gap-2 bg-[#FFC727] text-[#0A1E44] font-bold text-sm px-6 py-2.5 rounded-xl hover:bg-yellow-400 transition-colors mt-2'
              >
                Explore all spots <ArrowRight className='w-4 h-4' />
              </Link>
            </div>
          ) : (
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6'>
              {liveRestaurants.map((restaurant, index) => {
                const key =
                  restaurant.id || restaurant.googlePlaceId || `${restaurant.name}-${index}`;
                const isWishlisted = Boolean(
                  (restaurant.id && savedIds.has(restaurant.id)) ||
                    (restaurant.googlePlaceId &&
                      savedIds.has(restaurant.googlePlaceId))
                );
                return (
                  <LiveSpotCard
                    key={key}
                    restaurant={restaurant}
                    index={index}
                    userLat={effectiveLat}
                    userLng={effectiveLng}
                    isWishlisted={isWishlisted}
                    onToggleWishlist={handleToggleWishlist}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
