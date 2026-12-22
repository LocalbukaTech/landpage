'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence, useInView, useReducedMotion } from 'framer-motion';
import { FooterMew } from '@/components/layout/footermew';
import { api } from '@/lib/api/client';
import { useSiteSettingsQuery } from '@/lib/api/services/contact.hooks';
import { DEFAULT_CONTACT_INFO_CONTENT } from '@/lib/api/services/contact.service';
import { CheckCircle2, AlertCircle, Loader2, Menu, X } from 'lucide-react';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const TOPIC_OPTIONS = [
  {
    value: 'general',
    label: 'General',
    pillClass: 'min-w-[89px] px-[19.61px]',
    placeholder: 'How can we help?',
  },
  {
    value: 'restaurant',
    label: 'List My Restaurant',
    pillClass: 'min-w-[110px] px-3.5',
    placeholder:
      'Tell us your restaurant name, location, and how we can help get you listed...',
  },
  {
    value: 'creator',
    label: 'Creators',
    pillClass: 'min-w-[76px] px-3.5',
    placeholder:
      'Tell us about your food community, channel, or collaboration idea...',
  },
  {
    value: 'support',
    label: 'Support',
    pillClass: 'min-w-[73px] px-3.5',
    placeholder:
      'Describe the issue you are experiencing and we will help sort it out...',
  },
  {
    value: 'press',
    label: 'Press',
    pillClass: 'min-w-[73px] px-[13px]',
    placeholder: 'Share your publication, inquiry, or media deadline...',
  },
] as const;

type TopicValue = (typeof TOPIC_OPTIONS)[number]['value'];

const isPlaceholderPhone = (phone?: string) =>
  !phone || /8012345678$/.test(phone.replace(/\D/g, '')) || /[a-z]/i.test(phone);

export default function ContactPage() {
  const prefersReducedMotion = useReducedMotion();
  const faqBannerRef = useRef<HTMLElement | null>(null);
  const faqInView = useInView(faqBannerRef, { once: true, amount: 0.1 });
  const { data: settingsRes } = useSiteSettingsQuery();
  const info = {
    ...DEFAULT_CONTACT_INFO_CONTENT,
    ...(settingsRes?.data?.contactInfo ?? {}),
  };
  // Sample numbers from the original template: never show them as real contacts
  const primaryPhone = isPlaceholderPhone(info.primaryPhone)
    ? ''
    : info.primaryPhone;
  const tollFreePhone = isPlaceholderPhone(info.tollFreePhone)
    ? ''
    : info.tollFreePhone;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [formData, setFormData] = useState<{
    name: string;
    email: string;
    phone: string;
    subject: TopicValue;
    message: string;
    website: string;
  }>({
    name: '',
    email: '',
    phone: '',
    subject: 'general',
    message: '',
    website: '', // Anti-spam honeypot
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    document.title = isSubmitted
      ? 'Message Sent | LocalBuka'
      : 'Contact Us | LocalBuka';
  }, [isSubmitted]);

  const activeTopic =
    TOPIC_OPTIONS.find((t) => t.value === formData.subject) ?? TOPIC_OPTIONS[0];

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await api.post('/contact', {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim() || undefined,
        subject: formData.subject,
        message: formData.message.trim(),
        website: formData.website || undefined,
      });
      setIsSubmitted(true);
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: { data?: { message?: string | string[] } };
      };
      const apiMsg = axiosErr?.response?.data?.message;
      setErrorMessage(
        Array.isArray(apiMsg)
          ? apiMsg.join(', ')
          : apiMsg ||
              'Unable to send your message right now. Please check your connection and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const heroImage =
    info.heroImageUrl &&
    info.heroImageUrl !== '/images/contactHero.jpg' &&
    info.heroImageUrl.startsWith('http')
      ? info.heroImageUrl
      : '/contact/contact-support-hero.jpg';

  const phoneHref = `tel:${primaryPhone.replace(/[^+\d]/g, '')}`;

  const contactSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ContactPage',
        '@id': 'https://www.localbuka.com/contact#webpage',
        url: 'https://www.localbuka.com/contact',
        name: 'Contact LocalBuka - Customer Support & Restaurant Partnerships',
        description:
          'Questions, listings or partnerships? Tell us what you need and we will reply as soon as we can.',
        isPartOf: { '@id': 'https://www.localbuka.com/#website' },
        mainEntity: {
          '@type': 'Organization',
          name: 'LocalBuka',
          url: 'https://www.localbuka.com',
          email: info.supportEmail,
          ...(primaryPhone ? { telephone: primaryPhone } : {}),
          address: {
            '@type': 'PostalAddress',
            addressLocality: info.locationCity,
            addressCountry: 'NG',
          },
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: 'https://www.localbuka.com',
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Contact Us',
            item: 'https://www.localbuka.com/contact',
          },
        ],
      },
    ],
  };

  const fieldAnim = (delay: number) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.45, delay, ease: EDITORIAL_EASE },
        };

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#0A1E44] font-[family-name:var(--font-plus-jakarta-sans)] flex flex-col overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactSchema) }}
      />

      {/* Skip link for keyboard navigation */}
      <a
        href="#contact-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#0A1E44] focus:text-white focus:text-sm focus:font-semibold"
      >
        Skip to main content
      </a>

      {/* Clean Light Contact Header matching Figma with uploaded LocalBuka pot emblem */}
      <header className="w-full bg-white/95 backdrop-blur-md sticky top-0 z-50 border-b border-gray-100/80">
        <div className="max-w-[1204px] mx-auto px-4 sm:px-6 xl:px-0 h-[84px] flex items-center justify-between">
          <Link
            href="/"
            className="group inline-flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-[#0A1E44] focus-visible:outline-offset-4 rounded-lg"
          >
            <span className="font-display text-2xl font-bold tracking-tight text-[#0A1E44]">
              LocalBuka
            </span>
            <span className="w-8 h-8 rounded-full bg-[#FFC727] flex items-center justify-center p-1 shadow-xs transition-transform duration-300 group-hover:scale-105">
              <Image
                src="/contact/localbuka-pot.png"
                alt="LocalBuka logo"
                width={24}
                height={24}
                className="w-full h-full object-contain"
                priority
              />
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-9 text-[15px] font-medium"
          >
            <Link
              href="/about-us"
              className="text-[#111827] hover:text-[#FFC727] transition-colors focus-visible:outline-2 focus-visible:outline-[#0A1E44] focus-visible:outline-offset-4 rounded"
            >
              About Us
            </Link>
            <Link
              href="/contact"
              aria-current="page"
              className="text-[#EAB308] font-semibold focus-visible:outline-2 focus-visible:outline-[#0A1E44] focus-visible:outline-offset-4 rounded"
            >
              Contact us
            </Link>
            <Link
              href="/blog"
              className="text-[#111827] hover:text-[#FFC727] transition-colors focus-visible:outline-2 focus-visible:outline-[#0A1E44] focus-visible:outline-offset-4 rounded"
            >
              Blog
            </Link>
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden p-2.5 rounded-lg text-[#0A1E44] hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-[#0A1E44]"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Nav Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
              aria-label="Mobile"
              className="md:hidden overflow-hidden border-t border-gray-100 bg-white px-4 py-4 flex flex-col gap-3"
            >
              <Link
                href="/about-us"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 text-base font-medium text-[#111827] hover:text-[#EAB308]"
              >
                About Us
              </Link>
              <Link
                href="/contact"
                aria-current="page"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 text-base font-semibold text-[#EAB308]"
              >
                Contact us
              </Link>
              <Link
                href="/blog"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 text-base font-medium text-[#111827] hover:text-[#EAB308]"
              >
                Blog
              </Link>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content — Overall Card Container: 1204px width, top offset 162px (84px header + 78px pt), gap 118px */}
      <main
        id="contact-main"
        className="flex-1 w-full max-w-[1204px] mx-auto px-4 sm:px-6 xl:px-0 pt-8 sm:pt-12 lg:pt-[78px] pb-16 lg:pb-[118px] flex flex-col gap-16 lg:gap-[118px]"
      >
        {/* SECTION 1: Editorial Hero Card (567×893) + Tactile Questionnaire Card (602×893) */}
        <section className="grid grid-cols-1 lg:grid-cols-[567fr_602fr] gap-6 lg:gap-[35px] items-stretch">
          {/* Left Hero Photo Card — Editorial scale-settle (1.07 -> 1.0) + masked headline reveal */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
            className="group relative w-full min-h-[460px] sm:min-h-[560px] lg:h-[893px] rounded-[32px] lg:rounded-[41.75px] overflow-hidden bg-[#1a1a1d] shadow-xs hover:shadow-xl transition-shadow duration-500"
          >
            <motion.div
              initial={prefersReducedMotion ? false : { scale: 1.07 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.95, ease: EDITORIAL_EASE }}
              className="absolute inset-0"
            >
              <Image
                src={heroImage}
                alt="LocalBuka customer support specialist smiling with headset at desk"
                fill
                sizes="(max-width: 1024px) 100vw, 567px"
                className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                priority
              />
            </motion.div>

            {/* Bottom gradient overlay for crisp legibility */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/15"
            />

            {/* Top-left Pill Badge */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.18, ease: EDITORIAL_EASE }}
              className="absolute top-6 left-6 sm:top-8 sm:left-8 z-10"
            >
              <span className="inline-flex items-center px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium text-white bg-black/30 backdrop-blur-md border border-white/25">
                Taste the world
              </span>
            </motion.div>

            {/* Bottom Masked Headline & Subtitle */}
            <div className="absolute inset-x-0 bottom-0 z-10 p-6 sm:p-9 lg:p-11">
              <div className="overflow-hidden mb-3.5">
                <motion.h1
                  initial={prefersReducedMotion ? false : { y: '100%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 0.7, delay: 0.2, ease: EDITORIAL_EASE }}
                  className="text-white text-2xl sm:text-3xl lg:text-[36px] font-bold leading-[1.2] tracking-[-0.02em] max-w-[460px]"
                >
                  From hidden gems to local favourites, we&apos;re here to help.
                </motion.h1>
              </div>
              <div className="overflow-hidden">
                <motion.p
                  initial={prefersReducedMotion ? false : { y: '100%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 0.65, delay: 0.32, ease: EDITORIAL_EASE }}
                  className="text-white/90 text-sm sm:text-base leading-relaxed max-w-[440px]"
                >
                  Questions, listings or partnerships? Tell us what you need and
                  we&apos;ll reply as soon as we can.
                </motion.p>
              </div>
            </div>
          </motion.div>

          {/* Right Question / Form Card: 602 × 893, border-radius: 41.75px */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08, ease: EDITORIAL_EASE }}
            className="w-full lg:min-h-[893px] rounded-[32px] lg:rounded-[41.75px] bg-[#E9ECEF] p-6 sm:p-10 lg:px-[46.5px] lg:py-[48px] flex flex-col"
          >
            <AnimatePresence mode="wait">
              {isSubmitted ? (
                <motion.div
                  key="submitted"
                  initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                  role="status"
                  aria-live="polite"
                  className="my-auto text-center py-12 px-4 space-y-5"
                >
                  <div className="w-16 h-16 rounded-full bg-[#FFC727]/25 border border-[#FFC727] text-[#0A1E44] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#111827]">
                    Thank you for reaching out!
                  </h2>
                  <p className="text-sm sm:text-base text-[#4B5563] max-w-md mx-auto leading-relaxed">
                    We&apos;ve received your message and will get back to you at{' '}
                    <span className="font-semibold text-[#111827]">
                      {formData.email || 'your email'}
                    </span>{' '}
                    within one business day.
                  </p>
                  <motion.button
                    type="button"
                    whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.02 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                    onClick={() => {
                      setIsSubmitted(false);
                      setFormData({
                        name: '',
                        email: '',
                        phone: '',
                        subject: 'general',
                        message: '',
                        website: '',
                      });
                    }}
                    className="inline-flex items-center justify-center px-7 py-3 min-h-[48px] rounded-full bg-[#FFC727] hover:bg-[#f2b811] text-[#111827] font-semibold text-sm transition-colors cursor-pointer shadow-xs hover:shadow-md focus-visible:outline-2 focus-visible:outline-[#0A1E44] focus-visible:outline-offset-2"
                  >
                    Send Another Message
                  </motion.button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onSubmit={handleSubmit}
                  method="POST"
                  aria-labelledby="contact-topic-legend"
                  className="flex flex-col flex-1 gap-6 lg:gap-[32px]"
                >
                  {/* Accessible Honeypot Field */}
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="contact-website-hp">Website</label>
                    <input
                      id="contact-website-hp"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={formData.website}
                      onChange={(e) =>
                        setFormData({ ...formData, website: e.target.value })
                      }
                    />
                  </div>

                  {/* Topic Radio Pills — gliding layoutId yellow spring highlight */}
                  <motion.fieldset
                    {...fieldAnim(0.12)}
                    className="border-0 p-0 m-0"
                  >
                    <legend
                      id="contact-topic-legend"
                      className="text-xl sm:text-[22px] font-semibold text-[#111827] mb-5 block"
                    >
                      What&apos;s this about
                    </legend>
                    <div className="flex flex-wrap lg:flex-nowrap items-center gap-2.5 lg:gap-3">
                      {TOPIC_OPTIONS.map((topic) => {
                        const isSelected = formData.subject === topic.value;
                        const radioId = `topic-${topic.value}`;
                        return (
                          <div key={topic.value} className="relative">
                            <input
                              type="radio"
                              id={radioId}
                              name="subject"
                              value={topic.value}
                              checked={isSelected}
                              onChange={() =>
                                setFormData({
                                  ...formData,
                                  subject: topic.value,
                                })
                              }
                              className="peer sr-only"
                            />
                            <label
                              htmlFor={radioId}
                              className={`relative inline-flex items-center justify-center ${topic.pillClass} h-[37.07px] py-[11.53px] rounded-[100px] border text-[11px] sm:text-xs leading-[14px] whitespace-nowrap cursor-pointer transition-colors duration-200 select-none peer-focus-visible:outline-2 peer-focus-visible:outline-[#0A1E44] peer-focus-visible:outline-offset-2 ${
                                isSelected
                                  ? 'border-transparent text-[#111827] font-semibold'
                                  : 'border-[#111827]/75 text-[#111827] font-medium hover:bg-white/70'
                              }`}
                            >
                              {isSelected && (
                                <motion.span
                                  layoutId="contact-active-topic-pill"
                                  transition={
                                    prefersReducedMotion
                                      ? { duration: 0 }
                                      : {
                                          type: 'spring',
                                          stiffness: 420,
                                          damping: 32,
                                        }
                                  }
                                  aria-hidden="true"
                                  className="absolute inset-0 rounded-[100px] bg-[#FFC727] shadow-xs"
                                />
                              )}
                              <span className="relative z-10">{topic.label}</span>
                            </label>
                          </div>
                        );
                      })}
                    </div>
                  </motion.fieldset>

                  {/* Inline Error Banner */}
                  <AnimatePresence>
                    {errorMessage && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                        role="alert"
                        aria-live="assertive"
                        className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2.5"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{errorMessage}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Full Name — 509 × 48.34, border-radius: 69.06px */}
                  <motion.div {...fieldAnim(0.17)} className="flex flex-col gap-2.5">
                    <label
                      htmlFor="contact-name"
                      className="text-sm font-medium text-[#111827]"
                    >
                      Enter your full name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      maxLength={100}
                      autoComplete="name"
                      enterKeyHint="next"
                      value={formData.name}
                      onChange={(e) => {
                        setErrorMessage(null);
                        setFormData({ ...formData, name: e.target.value });
                      }}
                      placeholder="your full name"
                      className="w-full lg:max-w-[509px] h-[48.34px] px-[17.27px] py-[6.91px] rounded-[69.06px] bg-white text-base sm:text-sm text-[#111827] placeholder:text-[#9CA3AF] border border-transparent shadow-[0_1px_2px_rgba(0,0,0,0.03)] focus-visible:outline-2 focus-visible:outline-[#0A1E44] focus-visible:outline-offset-1 focus-visible:shadow-[0_8px_20px_rgba(10,30,68,0.08)] transition-all duration-200"
                    />
                  </motion.div>

                  {/* Email — 509 × 48.34, border-radius: 69.06px */}
                  <motion.div {...fieldAnim(0.22)} className="flex flex-col gap-2.5">
                    <label
                      htmlFor="contact-email"
                      className="text-sm font-medium text-[#111827]"
                    >
                      Enter your email
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      maxLength={150}
                      autoComplete="email"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      enterKeyHint="next"
                      value={formData.email}
                      onChange={(e) => {
                        setErrorMessage(null);
                        setFormData({ ...formData, email: e.target.value });
                      }}
                      placeholder="you@example.com"
                      className="w-full lg:max-w-[509px] h-[48.34px] px-[17.27px] py-[6.91px] rounded-[69.06px] bg-white text-base sm:text-sm text-[#111827] placeholder:text-[#9CA3AF] border border-transparent shadow-[0_1px_2px_rgba(0,0,0,0.03)] focus-visible:outline-2 focus-visible:outline-[#0A1E44] focus-visible:outline-offset-1 focus-visible:shadow-[0_8px_20px_rgba(10,30,68,0.08)] transition-all duration-200"
                    />
                  </motion.div>

                  {/* Phone (Optional) — 509 × 48.34, border-radius: 69.06px */}
                  <motion.div {...fieldAnim(0.27)} className="flex flex-col gap-2.5">
                    <label
                      htmlFor="contact-phone"
                      className="text-sm font-medium text-[#111827]"
                    >
                      Phone (optional)
                    </label>
                    <input
                      id="contact-phone"
                      name="phone"
                      type="tel"
                      maxLength={30}
                      autoComplete="tel"
                      enterKeyHint="next"
                      value={formData.phone}
                      onChange={(e) => {
                        setErrorMessage(null);
                        setFormData({ ...formData, phone: e.target.value });
                      }}
                      placeholder="+234 800 000 0000"
                      className="w-full lg:max-w-[509px] h-[48.34px] px-[17.27px] py-[6.91px] rounded-[69.06px] bg-white text-base sm:text-sm text-[#111827] placeholder:text-[#9CA3AF] border border-transparent shadow-[0_1px_2px_rgba(0,0,0,0.03)] focus-visible:outline-2 focus-visible:outline-[#0A1E44] focus-visible:outline-offset-1 focus-visible:shadow-[0_8px_20px_rgba(10,30,68,0.08)] transition-all duration-200"
                    />
                  </motion.div>

                  {/* Message — 509 × 227, border-radius: 15px, topic-aware placeholder */}
                  <motion.div {...fieldAnim(0.32)} className="flex flex-col gap-2.5">
                    <label
                      htmlFor="contact-message"
                      className="text-sm font-medium text-[#111827]"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      required
                      maxLength={5000}
                      rows={6}
                      value={formData.message}
                      onChange={(e) => {
                        setErrorMessage(null);
                        setFormData({ ...formData, message: e.target.value });
                      }}
                      placeholder={activeTopic.placeholder}
                      className="w-full lg:max-w-[509px] h-[227px] min-h-[227px] p-5 rounded-[15px] bg-white text-base sm:text-sm text-[#111827] placeholder:text-[#9CA3AF] border border-transparent shadow-[0_1px_2px_rgba(0,0,0,0.03)] focus-visible:outline-2 focus-visible:outline-[#0A1E44] focus-visible:outline-offset-1 focus-visible:shadow-[0_8px_20px_rgba(10,30,68,0.08)] transition-all duration-200 resize-y"
                    />
                  </motion.div>

                  {/* Submit Row */}
                  <motion.div
                    {...fieldAnim(0.37)}
                    className="flex flex-wrap items-center gap-4 pt-1"
                  >
                    <motion.button
                      type="submit"
                      disabled={isSubmitting}
                      whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.02 }}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                      className="inline-flex items-center justify-center gap-2 px-7 py-3 min-h-[48px] rounded-full bg-[#FFC727] hover:bg-[#f2b811] text-[#111827] font-semibold text-sm transition-colors duration-200 cursor-pointer shadow-xs hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[#0A1E44] focus-visible:outline-offset-2"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          <span>Sending...</span>
                        </>
                      ) : (
                        <span>Send Message</span>
                      )}
                    </motion.button>

                    <p className="text-xs sm:text-sm text-[#374151]">
                      We usually reply within{' '}
                      <strong className="font-semibold text-[#111827]">
                        one business day.
                      </strong>
                    </p>
                  </motion.div>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </section>

        {/* SECTION 2: 3 Contact Info Channels — 1001 × 195 centered, staggered editorial scale-in */}
        <section
          aria-label="Direct contact channels"
          className="w-full max-w-[1001px] min-h-[195px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-y-10 md:gap-x-12 lg:gap-x-[316px] text-center"
        >
          {[
            {
              key: 'write',
              icon: '/contact/icon-write.png',
              title: 'Write to us',
              content: (
                <>
                  <p>
                    <a
                      href={`mailto:${info.supportEmail}`}
                      className="hover:text-[#0A1E44] hover:underline focus-visible:outline-2 focus-visible:outline-[#0A1E44] rounded"
                    >
                      {info.supportEmail}
                    </a>
                  </p>
                  <p>
                    <a
                      href={`mailto:${info.generalEmail}`}
                      className="hover:text-[#0A1E44] hover:underline focus-visible:outline-2 focus-visible:outline-[#0A1E44] rounded"
                    >
                      {info.generalEmail}
                    </a>
                  </p>
                </>
              ),
            },
            {
              key: 'call',
              icon: '/contact/icon-phone.png',
              title: 'Call us',
              content: !primaryPhone ? (
                <>
                  <p>Send us a message with the form above</p>
                  <p>and ask for a call back.</p>
                </>
              ) : (
                <>
                  <p>
                    <a
                      href={phoneHref}
                      className="hover:text-[#0A1E44] hover:underline focus-visible:outline-2 focus-visible:outline-[#0A1E44] rounded"
                    >
                      {primaryPhone}
                    </a>
                  </p>
                  {tollFreePhone && <p>Toll-Free: {tollFreePhone}</p>}
                </>
              ),
            },
            {
              key: 'hours',
              icon: '/contact/icon-hours.png',
              title: 'Hours (WAT)',
              content: (
                <>
                  <p>{info.weekdayHours}</p>
                  <p>{info.weekendHours}</p>
                </>
              ),
            },
          ].map((item, idx) => (
            <motion.div
              key={item.key}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.94 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{
                duration: 0.55,
                delay: idx * 0.1,
                ease: EDITORIAL_EASE,
              }}
              className="group flex flex-col items-center gap-[26px]"
            >
              <motion.div
                whileHover={prefersReducedMotion ? undefined : { y: -5, scale: 1.05 }}
                transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                className="w-[111px] h-[109px] pt-[28px] pr-[29px] pb-[29px] pl-[28px] gap-[10px] rounded-[54.5px] bg-[#ECEFF3] flex items-center justify-center shrink-0 shadow-xs group-hover:shadow-md transition-shadow"
              >
                <Image
                  src={item.icon}
                  alt=""
                  width={54}
                  height={52}
                  className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </motion.div>
              <div className="flex flex-col items-center">
                <h2 className="text-sm font-bold text-[#111827] mb-1 leading-tight whitespace-nowrap">
                  {item.title}
                </h2>
                <div className="space-y-0.5 text-[13px] leading-[1.35] text-[#374151] whitespace-nowrap">
                  {item.content}
                </div>
              </div>
            </motion.div>
          ))}
        </section>

        {/* SECTION 3: Dark FAQ / List Your Buka Banner — 1204 × 287, single useInView trigger so heading never clips */}
        <motion.section
          ref={faqBannerRef}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          animate={faqInView || prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
          className="group relative w-full lg:h-[287px] rounded-[32px] lg:rounded-[40px] bg-[#1C1C1C] text-white overflow-hidden px-6 py-8 sm:px-9 sm:py-9 lg:px-[38px] lg:pt-[27px] lg:pb-[35px] flex flex-col justify-between shadow-md hover:shadow-xl transition-shadow duration-500"
        >
          {/* Exact Traced Yellow Lightning Bolt SVG (404×287, #FDC00E) */}
          <motion.div
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, x: 28, y: -16 }
            }
            animate={
              faqInView || prefersReducedMotion
                ? { opacity: 1, x: 0, y: 0 }
                : { opacity: 0, x: 28, y: -16 }
            }
            transition={{ duration: 0.7, delay: 0.15, ease: EDITORIAL_EASE }}
            aria-hidden="true"
            className="pointer-events-none select-none hidden sm:block absolute right-0 top-0 h-full w-[260px] md:w-[340px] lg:w-[404px]"
          >
            <svg
              viewBox="0 0 404 287"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-full h-full transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              preserveAspectRatio="xMaxYMid slice"
            >
              <path
                d="M187 0L404 0L254 117L376 177L91 287L34 287L151 170L80 135L187 0Z"
                fill="#FDC00E"
              />
            </svg>
          </motion.div>

          <div className="relative z-10 flex flex-col justify-between h-full max-w-[820px]">
            <div>
              {/* Need A Faster Answer? — 132 × 37, border-radius: 100px, border: 1px */}
              <motion.span
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={
                  faqInView || prefersReducedMotion
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 10 }
                }
                transition={{ duration: 0.45, delay: 0.08, ease: EDITORIAL_EASE }}
                className="font-[family-name:var(--font-plus-jakarta-sans)] inline-flex items-center justify-center min-w-[132px] h-[37px] px-4 rounded-[100px] text-[11px] font-semibold text-white/95 border border-white/70 mb-5"
              >
                Need A Faster Answer?
              </motion.span>

              <motion.h2
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                animate={
                  faqInView || prefersReducedMotion
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 14 }
                }
                transition={{ duration: 0.55, delay: 0.14, ease: EDITORIAL_EASE }}
                className="font-[family-name:var(--font-plus-jakarta-sans)] font-bold text-2xl sm:text-3xl lg:text-[36px] leading-[1.2] lg:leading-[40px] tracking-[-0.3px] capitalize text-white mb-2.5"
              >
                Check the FAQs or list your buka in 5 minutes.
              </motion.h2>

              <motion.p
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={
                  faqInView || prefersReducedMotion
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 10 }
                }
                transition={{ duration: 0.5, delay: 0.22, ease: EDITORIAL_EASE }}
                className="font-[family-name:var(--font-plus-jakarta-sans)] font-medium text-sm sm:text-[18px] leading-[1.4] tracking-[-0.03em] text-white/80 mb-6 lg:mb-0 max-w-[740px]"
              >
                Most questions about listings, accounts and community programs are
                answered there.
              </motion.p>
            </div>

            {/* Action Buttons — List Restaurant (#FBBE15, 121×36, ExtraBold 12px) + 11px gap + Visit FAQs (121×36, ExtraBold 12px) */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={
                faqInView || prefersReducedMotion
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 12 }
              }
              transition={{ duration: 0.5, delay: 0.28, ease: EDITORIAL_EASE }}
              className="flex flex-wrap items-center gap-[11px]"
            >
              <Link
                href="/buka/my-restaurant"
                className="font-[family-name:var(--font-plus-jakarta-sans)] inline-flex items-center justify-center w-[121px] h-[36px] rounded-[112.5px] border-[1.3px] border-[#FBBE15] bg-[#FBBE15] hover:bg-[#eab010] text-[#0A1E44] font-extrabold text-[12px] leading-[14.92px] tracking-[-0.34px] text-center capitalize whitespace-nowrap transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
              >
                List Restaurant
              </Link>
              <Link
                href="/faqs"
                className="font-[family-name:var(--font-plus-jakarta-sans)] inline-flex items-center justify-center w-[121px] h-[36px] rounded-[112.5px] border border-white/70 hover:bg-white/10 text-white font-extrabold text-[12px] leading-[14.92px] tracking-[-0.34px] text-center capitalize whitespace-nowrap transition-all duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
              >
                Visit FAQs
              </Link>
            </motion.div>
          </div>
        </motion.section>
      </main>

      <FooterMew />
    </div>
  );
}
