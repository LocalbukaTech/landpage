'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import {
  ImageIcon,
  Calendar,
  Link2,
  Copy,
  Check,
  Clock,
  Plus,
  X,
  Building2,
  ShieldCheck,
  AlertCircle,
  TrendingUp,
  Loader2,
  LogIn,
  LayoutDashboard,
} from 'lucide-react';

const PRESET_AVATARS = [
  { src: '/images/community/avatar-1.png', bg: 'bg-[#f7c9d4]' },
  { src: '/images/community/avatar-2.png', bg: 'bg-[#d8c7f7]' },
  { src: '/images/community/avatar-3.png', bg: 'bg-[#cde8f6]' },
  { src: '/images/community/avatar-4.png', bg: 'bg-[#f7c9d4]' },
];

export const COST_BRACKETS = [
  {
    id: 'base_2k',
    name: 'Base Plan',
    price: 2000,
    rangeLabel: '₦2,000 / mo',
    tag: 'Minimum Base',
    description: 'Entry paid tier for community recipes, tips & member discussions.',
  },
  {
    id: 'standard_3_5k',
    name: 'Growth Plan',
    price: 3500,
    rangeLabel: '₦3,500 / mo',
    tag: 'Popular',
    description: 'Weekly exclusive dishes, video guides & priority creator Q&A.',
  },
  {
    id: 'pro_5k',
    name: 'Pro Chef Plan',
    price: 5000,
    rangeLabel: '₦5,000 / mo',
    tag: 'Masterclass',
    description: 'Live monthly cook-alongs, secret menu spots & full recipe vault.',
  },
  {
    id: 'vip_10k',
    name: 'VIP Club Plan',
    price: 10000,
    rangeLabel: '₦10,000+ / mo',
    tag: 'All-Access VIP',
    description: '1-on-1 culinary coaching, private tasting invites & restaurant perks.',
  },
] as const;

export type CostBracketId = (typeof COST_BRACKETS)[number]['id'] | 'custom';

import { usePaymentGatewayStatus, useNigerianBanks } from '@/lib/api/services/community.hooks';
import { communityService } from '@/lib/api/services/community.service';

export const NIGERIAN_BANKS = [
  { code: '057', name: 'Zenith Bank PLC' },
  { code: '058', name: 'Guaranty Trust Bank (GTBank)' },
  { code: '044', name: 'Access Bank' },
  { code: '011', name: 'First Bank of Nigeria' },
  { code: '033', name: 'United Bank for Africa (UBA)' },
  { code: '50211', name: 'Kuda Microfinance Bank' },
  { code: '50515', name: 'Moniepoint MFB' },
  { code: '999992', name: 'OPay (PayCom)' },
  { code: '999991', name: 'PalmPay' },
  { code: '214', name: 'First City Monument Bank (FCMB)' },
  { code: '070', name: 'Fidelity Bank' },
  { code: '232', name: 'Sterling Bank' },
  { code: '032', name: 'Union Bank of Nigeria' },
  { code: '035', name: 'Wema Bank (ALAT)' },
  { code: '221', name: 'Stanbic IBTC Bank' },
  { code: '050', name: 'Ecobank Nigeria' },
] as const;

export const PAYMENT_PLATFORMS = [
  { id: 'paystack', label: 'Paystack (Recommended)', badge: 'Default NGN Gateway' },
  { id: 'flutterwave', label: 'Flutterwave', badge: 'Multi-currency Cards & Bank' },
  { id: 'card', label: 'Direct Card (Visa / Mastercard)', badge: 'Instant Checkout' },
  { id: 'bank_transfer', label: 'Pay with Bank Transfer / USSD', badge: 'Virtual Account' },
  { id: 'stripe', label: 'Stripe', badge: 'International Members' },
  { id: 'paypal', label: 'PayPal', badge: 'Global Wallet' },
] as const;

export interface CreatorCommunityFormData {
  name: string;
  bio: string;
  category: 'free' | 'paid';
  avatar: string;
  coverImage?: string;
  costBracket: CostBracketId;
  pricePerMonth: number;
  yearlyPrice: number;
  billingSchedule: 'monthly' | 'quarterly' | 'yearly';
  payoutSchedule: '7_day_hold' | 'weekly' | 'biweekly' | 'monthly';
  scheduledLaunchDate: string;
  primaryPaymentMethod: string;
  paymentPlatforms: string[];
  payoutAccount: {
    bankCode: string;
    bankName: string;
    accountNumber: string;
    accountName: string;
  };
  paymentLinks: {
    paystack: string;
    flutterwave: string;
    stripe: string;
    custom: string;
  };
  benefits: string[];
}

interface CreatorCommunityFormProps {
  initialData?: Partial<CreatorCommunityFormData>;
  onSelectPaidPlan: (formData: CreatorCommunityFormData) => void;
  onSelectFreePlan: (formData: CreatorCommunityFormData) => void;
  isSubmitting?: boolean;
  isAuthenticated?: boolean;
  onRequireAuth?: () => void;
  existingCommunity?: { name: string; slug: string } | null;
  onGoToDashboard?: () => void;
}

export const MIN_PAID_PRICE = 2000;
/**
 * Toggle to true once live Paystack/Korapay keys are connected.
 * While false, Paid Communities show "Coming Soon" and creators launch Free communities.
 */
export const PAID_COMMUNITIES_ENABLED = false;

async function compressCoverImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected photo.'));
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        reject(new Error('Could not read the selected photo.'));
        return;
      }
      const img = new window.Image();
      img.onerror = () => reject(new Error('Invalid image file. Please select a JPG, PNG, or WebP photo.'));
      img.onload = () => {
        const maxDim = 800;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function CreatorCommunityForm({
  initialData,
  onSelectPaidPlan,
  onSelectFreePlan,
  isSubmitting = false,
  isAuthenticated = true,
  onRequireAuth,
  existingCommunity = null,
  onGoToDashboard,
}: CreatorCommunityFormProps) {
  const { data: gatewayStatus } = usePaymentGatewayStatus();
  const { data: liveBanks } = useNigerianBanks();
  const isPaidEnabled =
    PAID_COMMUNITIES_ENABLED || Boolean(gatewayStatus?.paystackConfigured);
  const bankList =
    liveBanks && liveBanks.length > 0 ? liveBanks : NIGERIAN_BANKS;

  const [name, setName] = useState(initialData?.name || '');
  const [bio, setBio] = useState(initialData?.bio || '');
  const [category, setCategory] = useState<'free' | 'paid'>(
    isPaidEnabled ? initialData?.category || 'free' : 'free'
  );
  const [selectedAvatar, setSelectedAvatar] = useState(
    initialData?.avatar || PRESET_AVATARS[0].src
  );
  const [customAvatar, setCustomAvatar] = useState<string | null>(null);
  const [isProcessingImage, setIsProcessingImage] = useState(false);

  // Cost Bracket & Pricing state (Base plan starts at ₦2,000 minimum and moves upward)
  const [costBracket, setCostBracket] = useState<CostBracketId>(
    initialData?.costBracket || 'base_2k'
  );
  const [pricePerMonth, setPricePerMonth] = useState<number>(
    Math.max(MIN_PAID_PRICE, initialData?.pricePerMonth ?? 2000)
  );
  const [priceInputRaw, setPriceInputRaw] = useState<string>(
    String(Math.max(MIN_PAID_PRICE, initialData?.pricePerMonth ?? 2000))
  );

  // Schedule state
  const [billingSchedule, setBillingSchedule] = useState<
    'monthly' | 'quarterly' | 'yearly'
  >(initialData?.billingSchedule || 'monthly');
  const [payoutSchedule, setPayoutSchedule] = useState<
    '7_day_hold' | 'weekly' | 'biweekly' | 'monthly'
  >(initialData?.payoutSchedule || '7_day_hold');
  const [scheduledLaunchDate, setScheduledLaunchDate] = useState<string>(
    initialData?.scheduledLaunchDate || ''
  );

  useEffect(() => {
    if (!scheduledLaunchDate) {
      setScheduledLaunchDate(new Date().toISOString().split('T')[0]);
    }
  }, [scheduledLaunchDate]);

  // Payment Method & Payout Bank Account state
  const [primaryPaymentMethod, setPrimaryPaymentMethod] = useState<string>(
    initialData?.primaryPaymentMethod || 'paystack'
  );
  const [paymentPlatforms, setPaymentPlatforms] = useState<string[]>(
    initialData?.paymentPlatforms || ['paystack', 'card', 'bank_transfer']
  );
  const [bankCode, setBankCode] = useState<string>(
    initialData?.payoutAccount?.bankCode || '057'
  );
  const [accountNumber, setAccountNumber] = useState<string>(
    initialData?.payoutAccount?.accountNumber || ''
  );
  const [accountName, setAccountName] = useState<string>(
    initialData?.payoutAccount?.accountName || ''
  );

  useEffect(() => {
    if (category !== 'paid' || accountNumber.length !== 10 || !bankCode) return;
    let cancelled = false;
    communityService
      .resolveBankAccount(accountNumber, bankCode)
      .then((res) => {
        if (!cancelled && res?.data?.verified && res.data.accountName) {
          setAccountName(res.data.accountName);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [category, accountNumber, bankCode]);

  // Payment Links state
  const [paymentLinks] = useState({
    paystack:
      initialData?.paymentLinks?.paystack &&
      initialData.paymentLinks.paystack !== 'https://paystack.com/pay/localbuka-creator'
        ? initialData.paymentLinks.paystack
        : '',
    flutterwave:
      initialData?.paymentLinks?.flutterwave ||
      'https://flutterwave.com/pay/localbuka-vip',
    stripe:
      initialData?.paymentLinks?.stripe ||
      'https://buy.stripe.com/localbuka-creator',
    custom: initialData?.paymentLinks?.custom || '',
  });

  const [benefits, setBenefits] = useState<string[]>(
    initialData?.benefits || [
      'Exclusive recipes and weekly cook-along sessions',
      'Private food spot recommendations & tasting invites',
      'Direct Q&A and priority community badge',
    ]
  );
  const [newBenefit, setNewBenefit] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const slugPreview =
    (name || 'my-food-community')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'my-food-community';

  const originUrl =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'http://localhost:3000';
  const generatedCheckoutLink = `${originUrl}/community/${slugPreview}/subscribe`;

  const cycleSuffix =
    billingSchedule === 'monthly'
      ? '/mo'
      : billingSchedule === 'quarterly'
      ? '/qtr'
      : '/yr';

  // PRD Revenue split: 92% Creator, 8% LocalBuka commission
  const creatorShare = Math.round((pricePerMonth || 0) * 0.92);
  const platformFee = Math.round((pricePerMonth || 0) * 0.08);
  const isBelowMinPrice = category === 'paid' && pricePerMonth < MIN_PAID_PRICE;

  const handleSelectBracket = (bracket: (typeof COST_BRACKETS)[number]) => {
    setCostBracket(bracket.id);
    setPricePerMonth(bracket.price);
    setPriceInputRaw(String(bracket.price));
    setFormError(null);
  };

  const handleCustomPriceChange = (val: string) => {
    setPriceInputRaw(val);
    const num = Number(val);
    setPricePerMonth(num);
    const matched = COST_BRACKETS.find((b) => b.price === num);
    setCostBracket(matched ? matched.id : 'custom');
  };

  const handleCustomImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError(null);
    if (!file.type.startsWith('image/')) {
      setFormError('Please select a JPG, PNG, or WebP image file.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setFormError('Cover image must be under 10MB.');
      return;
    }
    setIsProcessingImage(true);
    try {
      const compressed = await compressCoverImage(file);
      setCustomAvatar(compressed);
      setSelectedAvatar(compressed);
    } catch (err: any) {
      setFormError(err?.message || 'Could not process image. Please try another photo.');
    } finally {
      setIsProcessingImage(false);
    }
  };

  const togglePlatform = (id: string) => {
    setPaymentPlatforms((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const handleAddBenefit = () => {
    if (!newBenefit.trim()) return;
    setBenefits((prev) => [...prev, newBenefit.trim()]);
    setNewBenefit('');
  };

  const handleCopyGeneratedLink = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(generatedCheckoutLink);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const selectedBankName =
    bankList.find((b) => b.code === bankCode)?.name || 'Zenith Bank PLC';

  const buildFormData = (selectedCategory: 'free' | 'paid'): CreatorCommunityFormData => {
    const finalName = name.trim();
    const finalBio =
      bio.trim() ||
      'A focused space where food lovers connect, share authentic recipes, and discover hidden culinary gems.';
    const effectivePrice =
      selectedCategory === 'free'
        ? 0
        : Math.max(MIN_PAID_PRICE, pricePerMonth || MIN_PAID_PRICE);
    return {
      name: finalName,
      bio: finalBio,
      category: selectedCategory,
      avatar: selectedAvatar,
      coverImage: selectedAvatar,
      costBracket,
      pricePerMonth: effectivePrice,
      yearlyPrice: effectivePrice * 10,
      billingSchedule,
      payoutSchedule,
      scheduledLaunchDate,
      primaryPaymentMethod,
      paymentPlatforms:
        paymentPlatforms.length > 0 ? paymentPlatforms : ['paystack', 'card'],
      payoutAccount: {
        bankCode,
        bankName: selectedBankName,
        accountNumber: accountNumber.trim(),
        accountName: accountName.trim() || finalName,
      },
      paymentLinks: {
        ...paymentLinks,
        paystack: paymentLinks.paystack.trim() || generatedCheckoutLink,
        custom: paymentLinks.custom.trim() || generatedCheckoutLink,
      },
      benefits,
    };
  };

  const handleFreeSubmit = () => {
    if (isSubmitting) return;
    setFormError(null);
    if (!name.trim() || name.trim().length < 3) {
      setFormError('Please enter a community name (at least 3 characters).');
      return;
    }
    if (bio.trim().length > 0 && bio.trim().length < 20) {
      setFormError(
        'Please write at least 20 characters in your community bio (or leave blank to use our default) so your community passes instant approval.'
      );
      return;
    }
    setCategory('free');
    onSelectFreePlan(buildFormData('free'));
  };

  const handlePaidSubmit = () => {
    if (isSubmitting) return;
    setFormError(null);
    if (!name.trim() || name.trim().length < 3) {
      setFormError('Please enter a community name (at least 3 characters).');
      return;
    }
    if (bio.trim().length > 0 && bio.trim().length < 20) {
      setFormError(
        'Please write at least 20 characters in your community bio so your community passes instant approval.'
      );
      return;
    }
    if (!pricePerMonth || pricePerMonth < MIN_PAID_PRICE) {
      setFormError(
        `Paid community base plan starts at ₦${MIN_PAID_PRICE.toLocaleString('en-NG')}/month. Prices below ₦2,000 are not allowed.`
      );
      return;
    }
    if (accountNumber.replace(/\D/g, '').length !== 10) {
      setFormError(
        'Please enter a valid 10-digit Nigerian bank account number for your creator payouts.'
      );
      return;
    }
    if (!accountName.trim()) {
      setFormError('Please enter the account holder name for your payout bank account.');
      return;
    }
    setCategory('paid');
    onSelectPaidPlan(buildFormData('paid'));
  };

  return (
    <div className="h-full flex flex-col justify-start px-3 sm:px-8 lg:px-10 py-5 sm:py-7 lg:py-8 text-white bg-[#1a1a1a]">
      {/* ── Centered Header (Matches Mobile & Desktop Figma) ── */}
      <div className="mb-5 text-center">
        <h2 className="text-[22px] sm:text-[26px] font-bold leading-snug text-white mb-1">
          Welcome to Localbuka
          <br />
          Creator Community!
        </h2>
        <p className="text-xs sm:text-sm text-zinc-400">
          Please enter your details
        </p>
      </div>

      {/* ── Unauthenticated Sign-in Prompt Banner ── */}
      {!isAuthenticated && (
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-2xl bg-[#FFC533]/10 border border-[#FFC533]/30 px-4 py-3">
          <div className="flex items-start gap-2.5 text-xs text-zinc-200">
            <LogIn className="w-4 h-4 text-[#FFC533] shrink-0 mt-0.5" />
            <span>Sign in with your LocalBuka account to publish and manage your community.</span>
          </div>
          {onRequireAuth && (
            <button
              type="button"
              onClick={onRequireAuth}
              className="shrink-0 rounded-full bg-[#FFC533] px-4 py-1.5 text-xs font-bold text-black hover:bg-[#e6b12d] transition-colors cursor-pointer self-start sm:self-auto"
            >
              Sign In
            </button>
          )}
        </div>
      )}

      {/* ── Already Owns Active Community Banner ── */}
      {isAuthenticated && existingCommunity && (
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-2xl bg-[#22c55e]/10 border border-[#22c55e]/30 px-4 py-3">
          <div className="flex items-start gap-2.5 text-xs text-zinc-200">
            <LayoutDashboard className="w-4 h-4 text-[#4ade80] shrink-0 mt-0.5" />
            <span>
              You already manage <strong className="text-white">{existingCommunity.name}</strong>. Each creator manages 1 active community at a time.
            </span>
          </div>
          {onGoToDashboard && (
            <button
              type="button"
              onClick={onGoToDashboard}
              className="shrink-0 rounded-full bg-[#4ade80] px-4 py-1.5 text-xs font-bold text-black hover:bg-[#22c55e] transition-colors cursor-pointer self-start sm:self-auto"
            >
              Open Dashboard
            </button>
          )}
        </div>
      )}

      {formError && (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl bg-red-500/15 border border-red-500/40 px-4 py-3 text-xs text-red-300">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <span>{formError}</span>
        </div>
      )}

      {/* ── Step 1: Community Identity (Name & Bio) ── */}
      <div className="space-y-3 mb-7">
        <div>
          <input
            id="community-name-input"
            aria-label="Community Name"
            type="text"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={80}
            className="w-full px-4 py-3 bg-[#242424] border border-white/10 rounded-xl text-white placeholder-zinc-500 text-base sm:text-sm focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/40 transition-all min-h-[46px]"
          />
        </div>
        <div>
          <textarea
            id="community-bio-input"
            aria-label="Community Bio"
            placeholder="Bio"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={3}
            className="w-full px-4 py-3 bg-[#242424] border border-white/10 rounded-xl text-white placeholder-zinc-500 text-base sm:text-sm focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/40 transition-all resize-none min-h-[84px]"
          />
          {bio.trim().length > 0 && bio.trim().length < 20 && (
            <p className="mt-1 text-[11px] text-[#FFC533] text-right">
              {20 - bio.trim().length} more chars for instant approval
            </p>
          )}
        </div>
      </div>

      {/* ── Step 2: Select Category (Matches Figma Stacked Centered Cards) ── */}
      <div className="mb-8">
        <p className="text-base font-bold text-white text-center mb-4">
          Select Category
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-[340px] sm:max-w-none mx-auto">
          {/* Free Card */}
          <div
            onClick={() => {
              setCategory('free');
              setFormError(null);
            }}
            className={`cursor-pointer px-5 py-6 border transition-all duration-200 flex flex-col items-center justify-between text-center rounded-[18px] ${
              category === 'free'
                ? 'bg-[#222222] border-[#FFC533]/60 shadow-[0_0_0_1px_rgba(255,197,51,0.35)]'
                : 'bg-[#202020] border-white/8 hover:border-white/15'
            }`}
          >
            <div className="flex flex-col items-center w-full">
              <span className="inline-flex items-center justify-center text-xs font-bold bg-[#FFC533] text-black px-6 py-1.5 rounded-full mb-5">
                Free
              </span>
              <ol className="space-y-3 text-xs text-zinc-300 leading-relaxed max-w-[240px] mx-auto">
                <li>1. Gain unlimited access to free localbuka communities</li>
                <li>2. View and participate using approved community engagement features.</li>
                <li>3. Return to community activity and receive relevant notifications where supported.</li>
              </ol>
            </div>

            <div className="pt-6 w-full flex justify-center">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={(e) => {
                  e.stopPropagation();
                  handleFreeSubmit();
                }}
                className="inline-flex items-center justify-center gap-1.5 bg-[#FFC533] hover:bg-[#e6b12d] disabled:opacity-60 text-black font-bold text-xs px-9 py-2.5 rounded-full transition-all active:scale-95 cursor-pointer min-w-[120px]"
              >
                {isSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                <span>{isSubmitting ? 'Creating...' : 'Select'}</span>
              </button>
            </div>
          </div>

          {/* Paid Card */}
          <div
            onClick={() => {
              if (isPaidEnabled) {
                setCategory('paid');
                setFormError(null);
              }
            }}
            className={`px-5 py-6 border transition-all duration-200 flex flex-col items-center justify-between text-center rounded-[18px] ${
              !isPaidEnabled
                ? 'bg-[#202020] border-white/8'
                : category === 'paid'
                ? 'bg-[#222222] border-[#FFC533]/60 shadow-[0_0_0_1px_rgba(255,197,51,0.35)] cursor-pointer'
                : 'bg-[#202020] border-white/8 hover:border-white/15 cursor-pointer'
            }`}
          >
            <div className="flex flex-col items-center w-full">
              <span className="inline-flex items-center justify-center text-xs font-bold bg-[#7ccf8e] text-[#0b2312] px-6 py-1.5 rounded-full mb-5">
                Paid
              </span>
              <ol className="space-y-2.5 text-xs text-zinc-300 leading-relaxed max-w-[240px] mx-auto">
                <li>1. Accesses the community creation experience.</li>
                <li>2. Configure community identity and description.</li>
                <li>3. Select the applicable membership model, sets price where paid, and define member value.</li>
                <li>4. Review the community before publishing.</li>
                <li>5. Manage community information, content and relevant membership information.</li>
              </ol>
            </div>

            <div className="pt-6 w-full flex flex-col items-center gap-2">
              <div className="flex items-center justify-center gap-2.5 flex-wrap">
                <span className="inline-flex items-center justify-center bg-[#f6e08b] text-black px-4 py-2 rounded-full text-xs font-semibold">
                  ₦2,500/mo
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isPaidEnabled) {
                      if (category !== 'paid') {
                        setCategory('paid');
                        setFormError(null);
                      } else {
                        handlePaidSubmit();
                      }
                    } else {
                      setFormError(
                        'Paid creator communities are launching soon. Tap "Select" on Free to create and launch your community right now!'
                      );
                    }
                  }}
                  className="inline-flex items-center justify-center bg-[#FFC533] hover:bg-[#e6b12d] text-black font-bold text-xs px-7 py-2 rounded-full transition-all active:scale-95 cursor-pointer"
                >
                  {isPaidEnabled && category !== 'paid' ? 'Select' : 'Pay'}
                </button>
              </div>
              {!isPaidEnabled && (
                <span className="inline-flex items-center gap-1 text-[10px] text-zinc-400">
                  <Clock className="w-3 h-3 text-[#FFC533]" />
                  <span>Paid tier launching soon</span>
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Step 3: Cost Bracket (₦2,000 Base Plan Upward) + Payment Method & Bank Account ── */}
      {isPaidEnabled && category === 'paid' && (
        <div className="mb-6 rounded-2xl bg-[#222222] border border-[#FFC533]/30 p-4 sm:p-5 space-y-6 animate-in fade-in duration-200">
          {/* Section A: Cost Bracket Selector (Base ₦2,000 upward) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#FFC533]" />
                <h3 className="text-sm font-bold text-white">
                  1. Select Subscription Cost Bracket
                </h3>
              </div>
              <span className="text-[10.5px] text-[#FFC533] font-semibold bg-[#FFC533]/10 px-2.5 py-0.5 rounded-full">
                Min Base Plan: ₦2,000/mo
              </span>
            </div>

            <p className="text-[11px] text-gray-400">
              Choose a recommended cost bracket starting from the ₦2,000 base plan and moving upward, or enter a custom price (₦2,000 minimum).
            </p>

            {/* 4 Upward Cost Bracket Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {COST_BRACKETS.map((bracket) => {
                const isSelected =
                  costBracket === bracket.id && pricePerMonth === bracket.price;
                return (
                  <button
                    key={bracket.id}
                    type="button"
                    onClick={() => handleSelectBracket(bracket)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                      isSelected
                        ? 'bg-[#FFC533]/15 border-[#FFC533] shadow-[0_0_0_1px_#FFC533]'
                        : 'bg-[#181818] border-white/8 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="text-xs font-bold text-white">
                        {bracket.name}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isSelected
                            ? 'bg-[#FFC533] text-black'
                            : 'bg-white/10 text-gray-300'
                        }`}
                      >
                        {bracket.tag}
                      </span>
                    </div>
                    <div className="text-base font-extrabold text-[#FFC533]">
                      {bracket.rangeLabel}
                    </div>
                    <p className="text-[10.5px] text-gray-400 leading-snug">
                      {bracket.description}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Custom Price Input (Enforcing >= ₦2,000) */}
            <div className="pt-2 space-y-2">
              <label className="block text-xs font-semibold text-gray-300">
                Custom Subscription Price (₦2,000 minimum base plan and upward)
              </label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[#FFC533]">
                    ₦
                  </span>
                  <input
                    type="number"
                    min={MIN_PAID_PRICE}
                    step={500}
                    value={priceInputRaw}
                    onChange={(e) => handleCustomPriceChange(e.target.value)}
                    onBlur={() => {
                      if (!pricePerMonth || pricePerMonth < MIN_PAID_PRICE) {
                        setPricePerMonth(MIN_PAID_PRICE);
                        setPriceInputRaw(String(MIN_PAID_PRICE));
                        setCostBracket('base_2k');
                      }
                    }}
                    className={`w-full pl-8 pr-4 py-2.5 bg-[#181818] border rounded-xl text-sm font-bold text-white focus:outline-none ${
                      isBelowMinPrice
                        ? 'border-red-500 focus:border-red-500'
                        : 'border-white/10 focus:border-[#FFC533]'
                    }`}
                  />
                </div>
                <select
                  value={billingSchedule}
                  onChange={(e) =>
                    setBillingSchedule(
                      e.target.value as 'monthly' | 'quarterly' | 'yearly'
                    )
                  }
                  className="px-3 py-2.5 bg-[#181818] border border-white/10 rounded-xl text-xs font-semibold text-white focus:outline-none focus:border-[#FFC533]"
                >
                  <option value="monthly">Per Month</option>
                  <option value="quarterly">Per Quarter</option>
                  <option value="yearly">Per Year</option>
                </select>
              </div>

              {isBelowMinPrice ? (
                <p className="text-[11px] text-red-400 font-medium flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    Plans below ₦2,000 do not exist. The minimum Base Plan is ₦2,000/month.
                  </span>
                </p>
              ) : (
                /* PRD 92% / 8% Revenue Split Preview Box */
                <div className="rounded-xl bg-[#181818] border border-white/8 p-3 grid grid-cols-3 gap-2 text-center">
                  <div>
                    <span className="block text-[10px] text-gray-400">
                      Member Pays
                    </span>
                    <span className="text-xs font-bold text-white">
                      ₦{(pricePerMonth || 0).toLocaleString('en-NG')}
                    </span>
                  </div>
                  <div className="border-x border-white/8">
                    <span className="block text-[10px] text-[#4ade80]">
                      Your Earnings (92%)
                    </span>
                    <span className="text-xs font-bold text-[#4ade80]">
                      ₦{creatorShare.toLocaleString('en-NG')}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-gray-400">
                      LocalBuka Fee (8%)
                    </span>
                    <span className="text-xs font-semibold text-gray-300">
                      ₦{platformFee.toLocaleString('en-NG')}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Section B: Payment Method & Payout Bank Account Setup */}
          <div className="space-y-4 pt-3 border-t border-white/10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#FFC533]" />
                <h3 className="text-sm font-bold text-white">
                  2. Payment Method &amp; Payout Bank Account
                </h3>
              </div>
              <span className="text-[10px] text-[#4ade80] font-semibold bg-[#4ade80]/10 px-2 py-0.5 rounded-full">
                7-Day Holding SLA
              </span>
            </div>

            {/* Select Primary Payment Method / Gateway */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-2">
                Select Member Payment Method &amp; Gateway
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {PAYMENT_PLATFORMS.map((platform) => {
                  const active =
                    paymentPlatforms.includes(platform.id) ||
                    primaryPaymentMethod === platform.id;
                  return (
                    <button
                      key={platform.id}
                      type="button"
                      onClick={() => {
                        setPrimaryPaymentMethod(platform.id);
                        togglePlatform(platform.id);
                      }}
                      className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-[#FFC533]/15 border-[#FFC533] text-white'
                          : 'bg-[#181818] border-white/8 text-gray-400 hover:border-white/20'
                      }`}
                    >
                      <div>
                        <span className="block text-xs font-bold">
                          {platform.label}
                        </span>
                        <span className="block text-[10px] text-gray-400">
                          {platform.badge}
                        </span>
                      </div>
                      {active && (
                        <Check className="w-4 h-4 text-[#FFC533] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Enter Creator Payout Bank Account */}
            <div className="rounded-xl bg-[#181818] border border-white/10 p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">
                  Creator Settlement Bank Account (Where you get paid)
                </span>
                <span className="text-[10px] text-gray-400">92% Payout</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-gray-400 mb-1">
                    Select Bank
                  </label>
                  <select
                    value={bankCode}
                    onChange={(e) => setBankCode(e.target.value)}
                    className="w-full px-3 py-2.5 bg-[#222222] border border-white/10 rounded-xl text-xs font-semibold text-white focus:outline-none focus:border-[#FFC533]"
                  >
                    {bankList.map((bank) => (
                      <option key={bank.code} value={bank.code}>
                        {bank.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-gray-400 mb-1">
                    10-Digit Account Number
                  </label>
                  <input
                    type="text"
                    maxLength={10}
                    value={accountNumber}
                    onChange={(e) =>
                      setAccountNumber(e.target.value.replace(/\D/g, ''))
                    }
                    placeholder="0123456789"
                    className="w-full px-3 py-2.5 bg-[#222222] border border-white/10 rounded-xl text-xs font-semibold tracking-wider text-white focus:outline-none focus:border-[#FFC533]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-gray-400 mb-1">
                  Account Holder Name
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={accountName}
                    onChange={(e) => setAccountName(e.target.value)}
                    placeholder="Enter verified account holder name"
                    className="w-full px-3 py-2.5 bg-[#222222] border border-white/10 rounded-xl text-xs font-semibold text-white focus:outline-none focus:border-[#FFC533]"
                  />
                  {accountNumber.length === 10 && accountName.trim() && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#4ade80]">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Verified</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Section C: Schedule & Payment Links */}
          <div className="space-y-3 pt-3 border-t border-white/10">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-300 mb-1">
                  <Clock className="w-3.5 h-3.5 text-[#FFC533]" />
                  <span>Payout Schedule</span>
                </label>
                <select
                  value={payoutSchedule}
                  onChange={(e) =>
                    setPayoutSchedule(
                      e.target.value as
                        | '7_day_hold'
                        | 'weekly'
                        | 'biweekly'
                        | 'monthly'
                    )
                  }
                  className="w-full px-3 py-2 bg-[#181818] border border-white/10 rounded-xl text-xs font-semibold text-white focus:outline-none focus:border-[#FFC533]"
                >
                  <option value="7_day_hold">
                    Standard (Available after 7-day hold)
                  </option>
                  <option value="weekly">Weekly Auto-Payout (Fridays)</option>
                  <option value="biweekly">Bi-Weekly (1st &amp; 15th)</option>
                  <option value="monthly">Monthly (15th of Month)</option>
                </select>
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-300 mb-1">
                  <Calendar className="w-3.5 h-3.5 text-[#FFC533]" />
                  <span>Scheduled Launch Date</span>
                </label>
                <input
                  type="date"
                  value={scheduledLaunchDate}
                  onChange={(e) => setScheduledLaunchDate(e.target.value)}
                  className="w-full px-3 py-2 bg-[#181818] border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-[#FFC533]"
                />
              </div>
            </div>

            {/* Auto-generated LocalBuka Paystack Checkout Link + Optional External Link */}
            <div className="rounded-xl bg-[#181818] border border-white/10 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-gray-400 font-medium flex items-center gap-1">
                  <Link2 className="w-3.5 h-3.5 text-[#FFC533]" />
                  <span>Live Member Paystack Checkout Link</span>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyGeneratedLink}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#FFC533] hover:underline cursor-pointer"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-3 h-3" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>
                  <span className="inline-flex items-center gap-1 rounded-md bg-white/10 border border-white/15 px-2 py-0.5 text-[10.5px] font-semibold text-gray-300">
                    <span>Coming Soon</span>
                  </span>
                </div>
              </div>
              <p className="text-xs font-mono text-white/60 truncate">
                https://paystack.com/pay/localbuka-creator (Activates on live deploy)
              </p>

              <div className="pt-1">
                <label className="block text-[10.5px] text-gray-400 mb-1">
                  Paystack Payment Link (Coming Soon)
                </label>
                <input
                  type="url"
                  disabled
                  value="https://paystack.com/pay/localbuka-creator"
                  placeholder="Coming soon"
                  className="w-full px-3 py-2 bg-[#161616] border border-white/10 rounded-xl text-xs text-gray-500 cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          {/* Section D: Subscriber Benefits */}
          <div className="space-y-2 pt-3 border-t border-white/10">
            <label className="block text-xs font-semibold text-gray-300">
              3. Member Value &amp; Benefits
            </label>
            <div className="space-y-1.5">
              {benefits.map((b, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-2 bg-[#181818] px-3 py-1.5 rounded-lg text-xs text-gray-200"
                >
                  <span className="truncate">• {b}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setBenefits(benefits.filter((_, idx) => idx !== i))
                    }
                    className="text-gray-500 hover:text-red-400"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newBenefit}
                onChange={(e) => setNewBenefit(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddBenefit();
                  }
                }}
                placeholder="Add another subscriber perk..."
                className="flex-1 px-3 py-2 bg-[#181818] border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#FFC533]"
              />
              <button
                type="button"
                onClick={handleAddBenefit}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Step 4: Choose your Avatar (Matches Figma Centered Avatar Row + Gallery Card) ── */}
      <div className="mb-6 flex flex-col items-center">
        <p className="text-sm font-bold text-white text-center mb-4">
          Choose your Avatar
        </p>

        <div className="flex items-center justify-center gap-3.5 mb-5 flex-wrap">
          {PRESET_AVATARS.map((avatar, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setSelectedAvatar(avatar.src);
                setCustomAvatar(null);
              }}
              className={`relative w-12 h-12 rounded-full overflow-hidden transition-all duration-200 cursor-pointer ${avatar.bg} ${
                selectedAvatar === avatar.src && !customAvatar
                  ? 'ring-2 ring-[#FFC533] ring-offset-2 ring-offset-[#1a1a1a] scale-105'
                  : 'opacity-85 hover:opacity-100 ring-1 ring-white/15 hover:scale-105'
              }`}
            >
              <Image
                src={avatar.src}
                alt={`Avatar ${idx + 1}`}
                fill
                className="object-cover"
                sizes="48px"
              />
            </button>
          ))}

          {customAvatar && (
            <div className="relative w-12 h-12 rounded-full overflow-hidden ring-2 ring-[#FFC533] ring-offset-2 ring-offset-[#1a1a1a] scale-105">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={customAvatar}
                alt="Custom avatar"
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleCustomImageUpload}
        />
        <button
          type="button"
          disabled={isProcessingImage || isSubmitting}
          onClick={() => fileInputRef.current?.click()}
          className="w-full max-w-[300px] sm:max-w-none py-7 px-5 bg-[#1e1e1e] hover:bg-[#252525] disabled:opacity-60 border border-white/15 rounded-2xl text-sm text-zinc-200 flex flex-col items-center justify-center gap-2.5 transition-colors group cursor-pointer"
        >
          {isProcessingImage ? (
            <Loader2 className="w-7 h-7 text-[#FFC533] animate-spin" />
          ) : (
            <ImageIcon className="w-7 h-7 text-white/90 group-hover:text-white transition-colors stroke-[1.75]" />
          )}
          <span className="text-xs sm:text-sm font-medium text-center leading-snug">
            {isProcessingImage ? (
              'Optimizing cover photo...'
            ) : customAvatar ? (
              'Change your photo from gallery'
            ) : (
              <>
                Choose your photo
                <br />
                from gallery
              </>
            )}
          </span>
        </button>
      </div>

      {/* ── Primary Submit CTA ───────────────────────── */}
      <button
        type="button"
        disabled={isSubmitting || isProcessingImage}
        onClick={() =>
          category === 'free' ? handleFreeSubmit() : handlePaidSubmit()
        }
        className="w-full max-w-[300px] sm:max-w-none mx-auto py-3.5 px-6 rounded-full bg-[#FFC533] hover:bg-[#e6b12d] disabled:opacity-60 text-black font-bold text-sm transition-all shadow-lg active:scale-[0.99] cursor-pointer inline-flex items-center justify-center gap-2 min-h-[48px]"
      >
        {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
        <span>
          {isSubmitting
            ? 'Creating Community...'
            : category === 'free'
            ? 'Create Free Community →'
            : `Save Payout Account & Continue to Payment (₦${Math.max(MIN_PAID_PRICE, pricePerMonth || MIN_PAID_PRICE).toLocaleString('en-NG')}${cycleSuffix}) →`}
        </span>
      </button>
    </div>
  );
}
