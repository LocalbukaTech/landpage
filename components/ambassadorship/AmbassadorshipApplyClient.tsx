'use client';

import { useState, useRef, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ChevronDown, Check } from 'lucide-react';
import { AMBASSADORSHIP_DEPARTMENTS } from './ambassadorship-data';
import {
  ambassadorErrorMessage,
  ambassadorshipService,
} from '@/lib/api/services/ambassadorship.service';

const COUNTRIES = [
  'Nigeria',
  'Ghana',
  'Kenya',
  'South Africa',
  'United Kingdom',
  'United States',
  'Canada',
  'Germany',
  'Other',
];

const CONTACT_METHODS = ['Email', 'WhatsApp', 'Phone Call'];

const CURRENT_STATUS_OPTIONS = [
  'Student',
  'Recent graduate',
  'Early-career professional',
  'Career switcher',
  'Self-taught / Freelancer',
];

const EDUCATION_OPTIONS = [
  'Secondary / High School',
  'OND / NCE',
  "HND / Bachelor's Degree",
  "Master's Degree",
  'Doctorate (PhD)',
  'Self-taught / Vocational',
];

const EXPERIENCE_OPTIONS = [
  'Less than 1 year',
  '1 - 2 years',
  '2 - 4 years',
  '5+ years',
];

const SKILL_OPTIONS = [
  'Writing & communication',
  'Social media & marketing',
  'Graphic design / video editing',
  'Research & data analysis',
  'Software development',
];

const WEEKLY_HOURS_OPTIONS = [
  '5 - 10 hours / week',
  '10 - 15 hours / week',
  '15 - 20 hours / week',
  '20+ hours / week',
];

const WORK_ARRANGEMENT_OPTIONS = ['Remote', 'Hybrid', 'Onsite'];

interface FormState {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  country: string;
  stateRegion: string;
  preferredContactMethod: string;
  currentStatus: string;
  highestEducation: string;
  yearsExperience: string;
  practicalExperience: string;
  primaryInterestValue: string;
  skills: string[];
  motivation: string;
  hoursPerWeek: string;
  workArrangement: string;
  linkedinUrl: string;
  portfolioUrl: string;
  cvUrl: string;
  confirmAccurate: boolean;
  understandNotEmployment: boolean;
}

type FieldErrors = Partial<Record<keyof FormState, string>>;

interface StepMeta {
  number: number;
  title: string;
  subtitle: string;
}

const STEP_META: StepMeta[] = [
  {
    number: 1,
    title: 'Personal information',
    subtitle: 'Provide your contact details so we can communicate regarding your application.',
  },
  {
    number: 2,
    title: 'Background and Experience',
    subtitle: 'Tell us where you are in your educational or professional journey.',
  },
  {
    number: 3,
    title: 'Area of interest & skills',
    subtitle: 'Select where you can contribute and what you want to learn.',
  },
  {
    number: 4,
    title: 'Motivation & availability',
    subtitle: 'Help us understand your drive and commitment level.',
  },
  {
    number: 5,
    title: 'Portfolio & links',
    subtitle: 'Provide links to showcase your work or professional background (optional).',
  },
  {
    number: 6,
    title: 'Declarations & final review',
    subtitle: 'Review your application details and accept program terms before submitting.',
  },
];

function encodeRoleSelection(department: string, role: string): string {
  return `${department}::${role}`;
}

function decodeRoleSelection(value: string): { department: string; role: string } {
  const [department = '', role = ''] = value.split('::');
  return { department, role };
}

function isValidOptionalUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function AmbassadorshipApplyClient() {
  const searchParams = useSearchParams();
  const initialRoleParam = searchParams.get('role') || '';
  const initialDeptParam = searchParams.get('department') || '';
  const stepParam = (searchParams.get('step') || '').toLowerCase();

  const initialStepNum = (() => {
    const parsed = Number.parseInt(stepParam, 10);
    return Number.isFinite(parsed) && parsed >= 1 && parsed <= 6 ? parsed : 1;
  })();

  const initialPrimaryInterest = useMemo(() => {
    if (!initialRoleParam) return '';
    if (initialDeptParam) {
      const deptGroup = AMBASSADORSHIP_DEPARTMENTS.find(
        (d) => d.department.toLowerCase() === initialDeptParam.toLowerCase()
      );
      const exactRole = deptGroup?.roles.find(
        (r) => r.toLowerCase() === initialRoleParam.toLowerCase()
      );
      if (deptGroup && exactRole) {
        return encodeRoleSelection(deptGroup.department, exactRole);
      }
    }
    for (const group of AMBASSADORSHIP_DEPARTMENTS) {
      const match = group.roles.find(
        (r) => r.toLowerCase() === initialRoleParam.toLowerCase()
      );
      if (match) {
        return encodeRoleSelection(group.department, match);
      }
    }
    return '';
  }, [initialRoleParam, initialDeptParam]);

  const [step, setStep] = useState<number>(initialStepNum);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof FormState, boolean>>>({});
  const headingRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const [form, setForm] = useState<FormState>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    country: '',
    stateRegion: '',
    preferredContactMethod: '',
    currentStatus: '',
    highestEducation: '',
    yearsExperience: '',
    practicalExperience: '',
    primaryInterestValue: initialPrimaryInterest,
    skills: [],
    motivation: '',
    hoursPerWeek: '',
    workArrangement: '',
    linkedinUrl: '',
    portfolioUrl: '',
    cvUrl: '',
    confirmAccurate: false,
    understandNotEmployment: false,
  });

  const updateField = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validateSingleField = (field: keyof FormState, state: FormState): string | undefined => {
    switch (field) {
      case 'firstName':
        return state.firstName.trim() ? undefined : 'Please enter your first name.';
      case 'lastName':
        return state.lastName.trim() ? undefined : 'Please enter your last name.';
      case 'email': {
        const val = state.email.trim();
        if (!val) return 'Please enter your email address.';
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)
          ? undefined
          : 'Enter an email address in the format you@example.com.';
      }
      case 'phone':
        return state.phone.trim() ? undefined : 'Please enter your phone number.';
      case 'country':
        return state.country ? undefined : 'Please select your country.';
      case 'stateRegion':
        return state.stateRegion.trim() ? undefined : 'Please enter your state or region.';
      case 'preferredContactMethod':
        return state.preferredContactMethod
          ? undefined
          : 'Please select a preferred contact method.';
      case 'currentStatus':
        return state.currentStatus ? undefined : 'Please select your current status.';
      case 'highestEducation':
        return state.highestEducation
          ? undefined
          : 'Please select your highest level of education.';
      case 'yearsExperience':
        return state.yearsExperience
          ? undefined
          : 'Please select your years of relevant experience.';
      case 'practicalExperience':
        return state.practicalExperience.trim()
          ? undefined
          : 'Please share your previous practical experience or initiatives.';
      case 'primaryInterestValue':
        return state.primaryInterestValue
          ? undefined
          : 'Please select your primary area of interest.';
      case 'skills':
        return state.skills.length > 0
          ? undefined
          : 'Please choose at least one skill you can contribute.';
      case 'motivation':
        return state.motivation.trim()
          ? undefined
          : 'Please tell us why you want to join the program.';
      case 'hoursPerWeek':
        return state.hoursPerWeek
          ? undefined
          : 'Please select your available hours per week.';
      case 'workArrangement':
        return state.workArrangement
          ? undefined
          : 'Please select your preferred work arrangement.';
      case 'linkedinUrl':
        return isValidOptionalUrl(state.linkedinUrl)
          ? undefined
          : 'Enter a valid URL starting with https:// or http://.';
      case 'portfolioUrl':
        return isValidOptionalUrl(state.portfolioUrl)
          ? undefined
          : 'Enter a valid URL starting with https:// or http://.';
      case 'cvUrl':
        return isValidOptionalUrl(state.cvUrl)
          ? undefined
          : 'Enter a valid URL starting with https:// or http://.';
      case 'confirmAccurate':
        return state.confirmAccurate
          ? undefined
          : 'Please confirm that your application details are accurate and complete.';
      case 'understandNotEmployment':
        return state.understandNotEmployment
          ? undefined
          : 'Please acknowledge the program terms before submitting.';
      default:
        return undefined;
    }
  };

  const handleFieldBlur = (field: keyof FormState) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const err = validateSingleField(field, form);
    setErrors((prev) => {
      const next = { ...prev };
      if (err) next[field] = err;
      else delete next[field];
      return next;
    });
  };

  const stepFields = (targetStep: number): (keyof FormState)[] => {
    switch (targetStep) {
      case 1:
        return [
          'firstName',
          'lastName',
          'email',
          'phone',
          'country',
          'stateRegion',
          'preferredContactMethod',
        ];
      case 2:
        return [
          'currentStatus',
          'highestEducation',
          'yearsExperience',
          'practicalExperience',
        ];
      case 3:
        return ['primaryInterestValue', 'skills'];
      case 4:
        return ['motivation', 'hoursPerWeek', 'workArrangement'];
      case 5:
        return ['linkedinUrl', 'portfolioUrl', 'cvUrl'];
      case 6:
        return ['confirmAccurate', 'understandNotEmployment'];
      default:
        return [];
    }
  };

  const validateCurrentStep = (): boolean => {
    const fields = stepFields(step);
    const nextErrors: FieldErrors = {};
    const nextTouched: Partial<Record<keyof FormState, boolean>> = { ...touched };

    for (const f of fields) {
      nextTouched[f] = true;
      const err = validateSingleField(f, form);
      if (err) nextErrors[f] = err;
    }

    setTouched(nextTouched);
    setErrors((prev) => ({ ...prev, ...nextErrors }));

    if (Object.keys(nextErrors).length > 0) {
      const firstInvalidKey = Object.keys(nextErrors)[0];
      requestAnimationFrame(() => {
        const el = formRef.current?.querySelector<HTMLElement>(
          `[data-field="${firstInvalidKey}"]`
        );
        el?.focus();
      });
      return false;
    }

    return true;
  };

  const moveToStep = (nextStep: number) => {
    setStep(nextStep);
    requestAnimationFrame(() => {
      headingRef.current?.focus();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  const handleContinueSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || !validateCurrentStep()) return;

    if (step < 6) {
      moveToStep(step + 1);
      return;
    }

    const { department, role } = decodeRoleSelection(form.primaryInterestValue);
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const saved = await ambassadorshipService.submit({
        first_name: form.firstName.trim(),
        last_name: form.lastName.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        country: form.country,
        state_region: form.stateRegion.trim(),
        preferred_contact_method: form.preferredContactMethod,
        current_status: form.currentStatus,
        highest_education: form.highestEducation,
        years_experience: form.yearsExperience,
        practical_experience: form.practicalExperience.trim(),
        department,
        role,
        skills: form.skills,
        motivation: form.motivation.trim(),
        hours_per_week: form.hoursPerWeek,
        work_arrangement: form.workArrangement,
        linkedin_url: form.linkedinUrl.trim() || undefined,
        portfolio_url: form.portfolioUrl.trim() || undefined,
        cv_url: form.cvUrl.trim() || undefined,
        confirm_accurate: form.confirmAccurate,
        understand_not_employment: form.understandNotEmployment,
      });
      setSubmittedCode(saved.reference_code);
      requestAnimationFrame(() => {
        headingRef.current?.focus();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    } catch (error) {
      setSubmitError(
        ambassadorErrorMessage(
          error,
          "We couldn't submit your application. Please try again."
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleSkill = (skill: string) => {
    const exists = form.skills.includes(skill);
    const updated = exists
      ? form.skills.filter((s) => s !== skill)
      : [...form.skills, skill];
    updateField('skills', updated);
  };

  const currentMeta = STEP_META[step - 1] ?? STEP_META[0];
  const progressPercent = (step / 6) * 100;
  const decodedInterest = decodeRoleSelection(form.primaryInterestValue);
  const reviewApplicant = `${form.firstName.trim()} ${form.lastName.trim()}`.trim();
  const reviewContact = [
    form.email.trim(),
    form.phone.trim(),
    form.preferredContactMethod ? `via ${form.preferredContactMethod}` : '',
  ]
    .filter(Boolean)
    .join(' · ');
  const reviewFocusArea = decodedInterest.role
    ? `${decodedInterest.role} (${decodedInterest.department})`
    : '';

  return (
    <main className='relative min-h-screen w-full overflow-x-hidden flex items-center justify-center py-10 sm:py-16 lg:py-24 px-4 sm:px-6 font-[family-name:var(--font-plus-jakarta-sans)]'>
      {/* Full-bleed Studio Photo Background */}
      <div className='fixed inset-0 pointer-events-none' aria-hidden='true'>
        <Image
          src='/images/ambassadorship/application-bg.webp'
          alt=''
          fill
          priority
          sizes='100vw'
          className='object-cover object-center'
        />
        <div className='absolute inset-0 bg-black/15' />
      </div>

      {/* Centered Application Card */}
      <div className='relative z-10 w-full max-w-[1142px] rounded-[14px] sm:rounded-[18px] bg-white shadow-[0_24px_60px_rgba(0,0,0,0.25)] overflow-hidden'>
        {submittedCode ? (
          <section
            aria-labelledby='submission-heading'
            className='px-6 sm:px-12 lg:px-20 py-12 sm:py-16 lg:py-20 text-center flex flex-col items-center'
          >
            {/* Scalloped Green Seal Checkmark Badge */}
            <div className='mb-6' aria-hidden='true'>
              <svg
                width='124'
                height='124'
                viewBox='0 0 120 120'
                fill='none'
                xmlns='http://www.w3.org/2000/svg'
              >
                <path
                  d='M60 4L70.8 11.4L83.7 8.4L89.6 20.1L102.6 22.8L102.9 36L113.5 44L108.1 55.9L114.4 67.4L104.5 76.2L105.2 89.4L92.5 93.1L87.5 105.3L74.4 103.3L64.3 111.5L53 104.6L40.3 108L33.9 96.5L20.8 94.3L20.1 81.1L9.2 73.6L14.1 61.5L7.4 50.2L17 41L15.8 27.8L28.4 23.6L32.9 11.2L46 12.7L60 4Z'
                  fill='#81CC7B'
                />
                <path
                  d='M43.5 60.5L55 72L78.5 48.5'
                  stroke='#469B42'
                  strokeWidth='9'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                />
              </svg>
            </div>

            <h1
              ref={headingRef}
              id='submission-heading'
              tabIndex={-1}
              className='text-[22px] sm:text-[28px] font-extrabold text-[#111827] leading-[1.2] tracking-[-0.015em] max-w-[420px] focus:outline-none'
            >
              Your application has been submitted
            </h1>

            <p className='mt-4 text-xs sm:text-[15px] text-[#374151] leading-[1.6] max-w-[540px]'>
              Thank you for applying to the LocalBuka Ambassadorship &amp; Talent
              Development Program. We have received your submission and sent a
              confirmation email.
            </p>

            {/* Reference Code Pill */}
            <div className='mt-7 inline-flex items-center justify-center rounded-[6px] bg-[#FCE082] px-7 sm:px-9 py-4 shadow-xs'>
              <span className='text-[11px] sm:text-[13px] font-extrabold tracking-[0.04em] text-[#111827] uppercase select-all'>
                REFERENCE CODE: {submittedCode}
              </span>
            </div>

            {/* Next Steps Note */}
            <p className='mt-6 text-[11px] sm:text-[13px] text-[#374151] leading-[1.65] max-w-[560px]'>
              <strong className='font-bold text-[#111827]'>Next Steps:</strong>{' '}
              Our Team Will Review Applications Based On Current Capacity And Role Fit.
              Shortlisted Candidates Will Be Contacted Via Email Or WhatsApp Regarding
              Assessment Schedules.
            </p>

            {/* Divider & Return Button */}
            <div className='mt-9 pt-8 border-t border-[#E5E7EB] w-full flex justify-center'>
              <Link
                href='/ambassadorship'
                className='inline-flex items-center justify-center rounded-[6px] bg-[#FFCA28] hover:bg-[#eab308] active:scale-[0.98] text-white font-extrabold text-xs uppercase tracking-[0.05em] px-10 py-3.5 transition-all shadow-sm'
              >
                RETURN TO HOME
              </Link>
            </div>
          </section>
        ) : (
          <>
            {/* Header Section */}
            <div className='px-6 sm:px-10 lg:px-14 pt-7 sm:pt-9 pb-6'>
              <p className='text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.06em] text-[#FFC727]'>
                STEP {currentMeta.number} OF 6
              </p>
              <h1
                ref={headingRef}
                tabIndex={-1}
                className='mt-1.5 text-[22px] sm:text-[28px] font-extrabold text-[#111827] leading-[1.2] tracking-[-0.015em] focus:outline-none'
              >
                {currentMeta.title}
              </h1>
              <p className='mt-1.5 text-xs sm:text-[14px] text-[#6B7280] leading-[1.5]'>
                {currentMeta.subtitle}
              </p>
            </div>

            {/* Edge-to-edge Step Progress Bar */}
            <div
              role='progressbar'
              aria-valuenow={step}
              aria-valuemin={1}
              aria-valuemax={6}
              aria-label={`Application step ${step} of 6: ${currentMeta.title}`}
              className='w-full h-[5px] sm:h-[6px] bg-[#E5E7EB] overflow-hidden'
            >
              <div
                className='h-full bg-[#FFCA28] transition-all duration-300 ease-out'
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {/* Active Step Form */}
            <form
              ref={formRef}
              onSubmit={handleContinueSubmit}
              noValidate
              aria-label={currentMeta.title}
              className='px-6 sm:px-10 lg:px-14 pt-7 sm:pt-9 pb-8 sm:pb-11 space-y-6'
            >
              {step === 1 && (
                <div className='space-y-5'>
                  <FormField
                    id='first-name'
                    label='First name'
                    required
                    error={errors.firstName}
                  >
                    <input
                      id='first-name'
                      name='firstName'
                      data-field='firstName'
                      type='text'
                      required
                      autoComplete='given-name'
                      enterKeyHint='next'
                      value={form.firstName}
                      onChange={(e) => updateField('firstName', e.target.value)}
                      onBlur={() => handleFieldBlur('firstName')}
                      aria-invalid={Boolean(errors.firstName)}
                      aria-describedby={errors.firstName ? 'first-name-error' : undefined}
                      className={inputClass(Boolean(errors.firstName))}
                    />
                  </FormField>

                  <FormField
                    id='last-name'
                    label='Last name'
                    required
                    error={errors.lastName}
                  >
                    <input
                      id='last-name'
                      name='lastName'
                      data-field='lastName'
                      type='text'
                      required
                      autoComplete='family-name'
                      enterKeyHint='next'
                      value={form.lastName}
                      onChange={(e) => updateField('lastName', e.target.value)}
                      onBlur={() => handleFieldBlur('lastName')}
                      aria-invalid={Boolean(errors.lastName)}
                      aria-describedby={errors.lastName ? 'last-name-error' : undefined}
                      className={inputClass(Boolean(errors.lastName))}
                    />
                  </FormField>

                  <FormField
                    id='email'
                    label='Email address'
                    required
                    error={errors.email}
                  >
                    <input
                      id='email'
                      name='email'
                      data-field='email'
                      type='email'
                      required
                      autoComplete='email'
                      autoCorrect='off'
                      autoCapitalize='none'
                      spellCheck={false}
                      enterKeyHint='next'
                      value={form.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      onBlur={() => handleFieldBlur('email')}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'email-error' : undefined}
                      className={inputClass(Boolean(errors.email))}
                    />
                  </FormField>

                  <FormField
                    id='phone'
                    label='Phone number'
                    required
                    hint='Used for urgent updates regarding assessment schedules.'
                    error={errors.phone}
                  >
                    <input
                      id='phone'
                      name='phone'
                      data-field='phone'
                      type='tel'
                      required
                      autoComplete='tel'
                      enterKeyHint='next'
                      value={form.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      onBlur={() => handleFieldBlur('phone')}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={
                        errors.phone ? 'phone-hint phone-error' : 'phone-hint'
                      }
                      className={inputClass(Boolean(errors.phone))}
                    />
                  </FormField>

                  <FormField
                    id='country'
                    label='Country'
                    required
                    error={errors.country}
                  >
                    <div className='relative'>
                      <select
                        id='country'
                        name='country'
                        data-field='country'
                        required
                        autoComplete='country-name'
                        value={form.country}
                        onChange={(e) => updateField('country', e.target.value)}
                        onBlur={() => handleFieldBlur('country')}
                        aria-invalid={Boolean(errors.country)}
                        aria-describedby={errors.country ? 'country-error' : undefined}
                        className={selectClass(Boolean(errors.country), !form.country)}
                      >
                        <option value='' disabled>
                          Select...
                        </option>
                        {COUNTRIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className='pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#374151]'
                        aria-hidden='true'
                      />
                    </div>
                  </FormField>

                  <FormField
                    id='state-region'
                    label='State or region'
                    required
                    error={errors.stateRegion}
                  >
                    <input
                      id='state-region'
                      name='stateRegion'
                      data-field='stateRegion'
                      type='text'
                      required
                      autoComplete='address-level1'
                      enterKeyHint='next'
                      value={form.stateRegion}
                      onChange={(e) => updateField('stateRegion', e.target.value)}
                      onBlur={() => handleFieldBlur('stateRegion')}
                      aria-invalid={Boolean(errors.stateRegion)}
                      aria-describedby={
                        errors.stateRegion ? 'state-region-error' : undefined
                      }
                      className={inputClass(Boolean(errors.stateRegion))}
                    />
                  </FormField>

                  <FormField
                    id='contact-method'
                    label='Preferred contact method'
                    required
                    error={errors.preferredContactMethod}
                  >
                    <div className='relative'>
                      <select
                        id='contact-method'
                        name='preferredContactMethod'
                        data-field='preferredContactMethod'
                        required
                        value={form.preferredContactMethod}
                        onChange={(e) =>
                          updateField('preferredContactMethod', e.target.value)
                        }
                        onBlur={() => handleFieldBlur('preferredContactMethod')}
                        aria-invalid={Boolean(errors.preferredContactMethod)}
                        aria-describedby={
                          errors.preferredContactMethod
                            ? 'contact-method-error'
                            : undefined
                        }
                        className={selectClass(
                          Boolean(errors.preferredContactMethod),
                          !form.preferredContactMethod
                        )}
                      >
                        <option value='' disabled>
                          Select...
                        </option>
                        {CONTACT_METHODS.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className='pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#374151]'
                        aria-hidden='true'
                      />
                    </div>
                  </FormField>
                </div>
              )}

              {step === 2 && (
                <div className='space-y-5'>
                  <FormField
                    id='current-status'
                    label='Current status'
                    required
                    error={errors.currentStatus}
                  >
                    <div className='relative'>
                      <select
                        id='current-status'
                        name='currentStatus'
                        data-field='currentStatus'
                        required
                        value={form.currentStatus}
                        onChange={(e) => updateField('currentStatus', e.target.value)}
                        onBlur={() => handleFieldBlur('currentStatus')}
                        aria-invalid={Boolean(errors.currentStatus)}
                        aria-describedby={
                          errors.currentStatus ? 'current-status-error' : undefined
                        }
                        className={selectClass(
                          Boolean(errors.currentStatus),
                          !form.currentStatus
                        )}
                      >
                        <option value='' disabled>
                          Select
                        </option>
                        {CURRENT_STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className='pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#374151]'
                        aria-hidden='true'
                      />
                    </div>
                  </FormField>

                  <FormField
                    id='highest-education'
                    label='Highest level of education'
                    required
                    error={errors.highestEducation}
                  >
                    <div className='relative'>
                      <select
                        id='highest-education'
                        name='highestEducation'
                        data-field='highestEducation'
                        required
                        value={form.highestEducation}
                        onChange={(e) =>
                          updateField('highestEducation', e.target.value)
                        }
                        onBlur={() => handleFieldBlur('highestEducation')}
                        aria-invalid={Boolean(errors.highestEducation)}
                        aria-describedby={
                          errors.highestEducation
                            ? 'highest-education-error'
                            : undefined
                        }
                        className={selectClass(
                          Boolean(errors.highestEducation),
                          !form.highestEducation
                        )}
                      >
                        <option value='' disabled>
                          Select
                        </option>
                        {EDUCATION_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className='pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#374151]'
                        aria-hidden='true'
                      />
                    </div>
                  </FormField>

                  <FormField
                    id='years-experience'
                    label='Years of relevant experience'
                    required
                    error={errors.yearsExperience}
                  >
                    <div className='relative'>
                      <select
                        id='years-experience'
                        name='yearsExperience'
                        data-field='yearsExperience'
                        required
                        value={form.yearsExperience}
                        onChange={(e) =>
                          updateField('yearsExperience', e.target.value)
                        }
                        onBlur={() => handleFieldBlur('yearsExperience')}
                        aria-invalid={Boolean(errors.yearsExperience)}
                        aria-describedby={
                          errors.yearsExperience
                            ? 'years-experience-error'
                            : undefined
                        }
                        className={selectClass(
                          Boolean(errors.yearsExperience),
                          !form.yearsExperience
                        )}
                      >
                        <option value='' disabled>
                          Select
                        </option>
                        {EXPERIENCE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className='pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#374151]'
                        aria-hidden='true'
                      />
                    </div>
                  </FormField>

                  <FormField
                    id='practical-experience'
                    label='Previous practical experience or initiatives'
                    required
                    error={errors.practicalExperience}
                  >
                    <textarea
                      id='practical-experience'
                      name='practicalExperience'
                      data-field='practicalExperience'
                      required
                      rows={7}
                      value={form.practicalExperience}
                      onChange={(e) =>
                        updateField('practicalExperience', e.target.value)
                      }
                      onBlur={() => handleFieldBlur('practicalExperience')}
                      aria-invalid={Boolean(errors.practicalExperience)}
                      aria-describedby={
                        errors.practicalExperience
                          ? 'practical-experience-error'
                          : undefined
                      }
                      className={`${inputClass(Boolean(errors.practicalExperience))} min-h-[180px] resize-y`}
                    />
                  </FormField>
                </div>
              )}

              {step === 3 && (
                <div className='space-y-6'>
                  <FormField
                    id='primary-interest'
                    label='Primary area of interest'
                    required
                    error={errors.primaryInterestValue}
                  >
                    <div className='relative'>
                      <select
                        id='primary-interest'
                        name='primaryInterestValue'
                        data-field='primaryInterestValue'
                        required
                        value={form.primaryInterestValue}
                        onChange={(e) =>
                          updateField('primaryInterestValue', e.target.value)
                        }
                        onBlur={() => handleFieldBlur('primaryInterestValue')}
                        aria-invalid={Boolean(errors.primaryInterestValue)}
                        aria-describedby={
                          errors.primaryInterestValue
                            ? 'primary-interest-error'
                            : undefined
                        }
                        className={selectClass(
                          Boolean(errors.primaryInterestValue),
                          !form.primaryInterestValue
                        )}
                      >
                        <option value='' disabled>
                          Select
                        </option>
                        {AMBASSADORSHIP_DEPARTMENTS.map((group) => (
                          <optgroup key={group.department} label={group.department}>
                            {group.roles.map((role) => {
                              const val = encodeRoleSelection(group.department, role);
                              return (
                                <option key={val} value={val}>
                                  {role} ({group.department})
                                </option>
                              );
                            })}
                          </optgroup>
                        ))}
                      </select>
                      <ChevronDown
                        className='pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#374151]'
                        aria-hidden='true'
                      />
                    </div>
                  </FormField>

                  <fieldset className='space-y-3 border-none p-0 m-0'>
                    <legend className='text-[13px] sm:text-sm font-bold text-[#1F2937] mb-3'>
                      Skills you can contribute
                      <span className='text-[#EF4444] ml-0.5' aria-hidden='true'>
                        *
                      </span>
                    </legend>
                    <div className='space-y-2.5'>
                      {SKILL_OPTIONS.map((skill, idx) => {
                        const checked = form.skills.includes(skill);
                        const checkboxId = `skill-${idx}`;
                        return (
                          <div key={skill} className='flex items-center gap-3'>
                            <div className='relative flex items-center justify-center'>
                              <input
                                id={checkboxId}
                                name='skills'
                                data-field={idx === 0 ? 'skills' : undefined}
                                type='checkbox'
                                checked={checked}
                                onChange={() => handleToggleSkill(skill)}
                                className='peer h-[18px] w-[18px] cursor-pointer appearance-none rounded-[4px] border-[1.5px] border-[#FFC727] bg-white checked:bg-[#FFC727] checked:border-[#FFC727] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#001F3F] transition-colors'
                              />
                              <Check
                                className='pointer-events-none absolute w-3 h-3 text-white opacity-0 peer-checked:opacity-100 stroke-[3]'
                                aria-hidden='true'
                              />
                            </div>
                            <label
                              htmlFor={checkboxId}
                              className='text-sm text-[#1F2937] cursor-pointer select-none py-1'
                            >
                              {skill}
                            </label>
                          </div>
                        );
                      })}
                    </div>
                    {errors.skills && (
                      <p role='alert' className='text-xs font-medium text-[#DC2626]'>
                        {errors.skills}
                      </p>
                    )}
                  </fieldset>
                </div>
              )}

              {step === 4 && (
                <div className='space-y-5'>
                  <FormField
                    id='motivation'
                    label='Why do you want to join the LocalBuka Ambassadorship Program?'
                    required
                    error={errors.motivation}
                  >
                    <textarea
                      id='motivation'
                      name='motivation'
                      data-field='motivation'
                      required
                      rows={8}
                      value={form.motivation}
                      onChange={(e) => updateField('motivation', e.target.value)}
                      onBlur={() => handleFieldBlur('motivation')}
                      aria-invalid={Boolean(errors.motivation)}
                      aria-describedby={errors.motivation ? 'motivation-error' : undefined}
                      className={`${inputClass(Boolean(errors.motivation))} min-h-[200px] resize-y`}
                    />
                  </FormField>

                  <FormField
                    id='hours-per-week'
                    label='Hours available per week'
                    required
                    error={errors.hoursPerWeek}
                  >
                    <div className='relative'>
                      <select
                        id='hours-per-week'
                        name='hoursPerWeek'
                        data-field='hoursPerWeek'
                        required
                        value={form.hoursPerWeek}
                        onChange={(e) => updateField('hoursPerWeek', e.target.value)}
                        onBlur={() => handleFieldBlur('hoursPerWeek')}
                        aria-invalid={Boolean(errors.hoursPerWeek)}
                        aria-describedby={
                          errors.hoursPerWeek ? 'hours-per-week-error' : undefined
                        }
                        className={selectClass(
                          Boolean(errors.hoursPerWeek),
                          !form.hoursPerWeek
                        )}
                      >
                        <option value='' disabled>
                          Select
                        </option>
                        {WEEKLY_HOURS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className='pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#374151]'
                        aria-hidden='true'
                      />
                    </div>
                  </FormField>

                  <FormField
                    id='work-arrangement'
                    label='Preferred work arrangement'
                    required
                    error={errors.workArrangement}
                  >
                    <div className='relative'>
                      <select
                        id='work-arrangement'
                        name='workArrangement'
                        data-field='workArrangement'
                        required
                        value={form.workArrangement}
                        onChange={(e) => updateField('workArrangement', e.target.value)}
                        onBlur={() => handleFieldBlur('workArrangement')}
                        aria-invalid={Boolean(errors.workArrangement)}
                        aria-describedby={
                          errors.workArrangement ? 'work-arrangement-error' : undefined
                        }
                        className={selectClass(
                          Boolean(errors.workArrangement),
                          !form.workArrangement
                        )}
                      >
                        <option value='' disabled>
                          Select
                        </option>
                        {WORK_ARRANGEMENT_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className='pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#374151]'
                        aria-hidden='true'
                      />
                    </div>
                  </FormField>
                </div>
              )}

              {step === 5 && (
                <div className='space-y-5'>
                  <FormField
                    id='linkedin-url'
                    label='LinkedIn profile URL'
                    required
                    error={errors.linkedinUrl}
                  >
                    <input
                      id='linkedin-url'
                      name='linkedinUrl'
                      data-field='linkedinUrl'
                      type='url'
                      autoComplete='url'
                      autoCorrect='off'
                      autoCapitalize='none'
                      spellCheck={false}
                      enterKeyHint='next'
                      value={form.linkedinUrl}
                      onChange={(e) => updateField('linkedinUrl', e.target.value)}
                      onBlur={() => handleFieldBlur('linkedinUrl')}
                      aria-invalid={Boolean(errors.linkedinUrl)}
                      aria-describedby={
                        errors.linkedinUrl ? 'linkedin-url-error' : undefined
                      }
                      className={inputClass(Boolean(errors.linkedinUrl))}
                    />
                  </FormField>

                  <FormField
                    id='portfolio-url'
                    label='Portfolio or work sample link'
                    required
                    error={errors.portfolioUrl}
                  >
                    <input
                      id='portfolio-url'
                      name='portfolioUrl'
                      data-field='portfolioUrl'
                      type='url'
                      autoComplete='url'
                      autoCorrect='off'
                      autoCapitalize='none'
                      spellCheck={false}
                      enterKeyHint='next'
                      value={form.portfolioUrl}
                      onChange={(e) => updateField('portfolioUrl', e.target.value)}
                      onBlur={() => handleFieldBlur('portfolioUrl')}
                      aria-invalid={Boolean(errors.portfolioUrl)}
                      aria-describedby={
                        errors.portfolioUrl ? 'portfolio-url-error' : undefined
                      }
                      className={inputClass(Boolean(errors.portfolioUrl))}
                    />
                  </FormField>

                  <FormField
                    id='cv-url'
                    label='CV / resume link'
                    required
                    hint='Ensure document sharing permissions are set to public view.'
                    error={errors.cvUrl}
                  >
                    <input
                      id='cv-url'
                      name='cvUrl'
                      data-field='cvUrl'
                      type='url'
                      autoComplete='url'
                      autoCorrect='off'
                      autoCapitalize='none'
                      spellCheck={false}
                      enterKeyHint='next'
                      value={form.cvUrl}
                      onChange={(e) => updateField('cvUrl', e.target.value)}
                      onBlur={() => handleFieldBlur('cvUrl')}
                      aria-invalid={Boolean(errors.cvUrl)}
                      aria-describedby={
                        errors.cvUrl ? 'cv-url-hint cv-url-error' : 'cv-url-hint'
                      }
                      className={inputClass(Boolean(errors.cvUrl))}
                    />
                  </FormField>
                </div>
              )}

              {step === 6 && (
                <div className='space-y-6'>
                  <div className='space-y-5'>
                    <div className='space-y-1.5'>
                      <label
                        htmlFor='review-applicant'
                        className='block text-[13px] sm:text-sm font-bold text-[#1F2937]'
                      >
                        Applicant
                        <span className='text-[#EF4444] ml-0.5' aria-hidden='true'>
                          *
                        </span>
                      </label>
                      <input
                        id='review-applicant'
                        type='text'
                        readOnly
                        value={reviewApplicant}
                        className={`${inputClass(false)} bg-[#FAFAFA] text-[#111827]`}
                      />
                    </div>

                    <div className='space-y-1.5'>
                      <label
                        htmlFor='review-contact'
                        className='block text-[13px] sm:text-sm font-bold text-[#1F2937]'
                      >
                        Contact
                        <span className='text-[#EF4444] ml-0.5' aria-hidden='true'>
                          *
                        </span>
                      </label>
                      <input
                        id='review-contact'
                        type='text'
                        readOnly
                        value={reviewContact}
                        className={`${inputClass(false)} bg-[#FAFAFA] text-[#111827]`}
                      />
                    </div>

                    <div className='space-y-1.5'>
                      <label
                        htmlFor='review-focus'
                        className='block text-[13px] sm:text-sm font-bold text-[#1F2937]'
                      >
                        Primary focus area
                        <span className='text-[#EF4444] ml-0.5' aria-hidden='true'>
                          *
                        </span>
                      </label>
                      <input
                        id='review-focus'
                        type='text'
                        readOnly
                        value={reviewFocusArea}
                        className={`${inputClass(false)} bg-[#FAFAFA] text-[#111827]`}
                      />
                    </div>
                  </div>

                  <div className='space-y-3 pt-1'>
                    <div>
                      <div className='flex items-start gap-3'>
                        <div className='relative mt-0.5 flex items-center justify-center shrink-0'>
                          <input
                            id='confirm-accurate'
                            name='confirmAccurate'
                            data-field='confirmAccurate'
                            type='checkbox'
                            required
                            checked={form.confirmAccurate}
                            onChange={(e) =>
                              updateField('confirmAccurate', e.target.checked)
                            }
                            aria-invalid={Boolean(errors.confirmAccurate)}
                            aria-describedby={
                              errors.confirmAccurate ? 'confirm-accurate-error' : undefined
                            }
                            className='peer h-[18px] w-[18px] cursor-pointer appearance-none rounded-[4px] border-[1.5px] border-[#FFC727] bg-white checked:bg-[#FFC727] checked:border-[#FFC727] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#001F3F] transition-colors'
                          />
                          <Check
                            className='pointer-events-none absolute w-3 h-3 text-white opacity-0 peer-checked:opacity-100 stroke-[3]'
                            aria-hidden='true'
                          />
                        </div>
                        <label
                          htmlFor='confirm-accurate'
                          className='text-sm text-[#1F2937] leading-[1.45] cursor-pointer select-none'
                        >
                          I confirm that the information provided in this application is
                          accurate and complete.
                        </label>
                      </div>
                      {errors.confirmAccurate && (
                        <p
                          id='confirm-accurate-error'
                          role='alert'
                          className='mt-1 pl-7 text-xs font-medium text-[#DC2626]'
                        >
                          {errors.confirmAccurate}
                        </p>
                      )}
                    </div>

                    <div>
                      <div className='flex items-start gap-3'>
                        <div className='relative mt-0.5 flex items-center justify-center shrink-0'>
                          <input
                            id='understand-terms'
                            name='understandNotEmployment'
                            data-field='understandNotEmployment'
                            type='checkbox'
                            required
                            checked={form.understandNotEmployment}
                            onChange={(e) =>
                              updateField('understandNotEmployment', e.target.checked)
                            }
                            aria-invalid={Boolean(errors.understandNotEmployment)}
                            aria-describedby={
                              errors.understandNotEmployment
                                ? 'understand-terms-error'
                                : undefined
                            }
                            className='peer h-[18px] w-[18px] cursor-pointer appearance-none rounded-[4px] border-[1.5px] border-[#FFC727] bg-white checked:bg-[#FFC727] checked:border-[#FFC727] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#001F3F] transition-colors'
                          />
                          <Check
                            className='pointer-events-none absolute w-3 h-3 text-white opacity-0 peer-checked:opacity-100 stroke-[3]'
                            aria-hidden='true'
                          />
                        </div>
                        <label
                          htmlFor='understand-terms'
                          className='text-sm text-[#1F2937] leading-[1.45] cursor-pointer select-none'
                        >
                          I understand that this program is a talent development
                          opportunity, not a guarantee of employment.
                        </label>
                      </div>
                      {errors.understandNotEmployment && (
                        <p
                          id='understand-terms-error'
                          role='alert'
                          className='mt-1 pl-7 text-xs font-medium text-[#DC2626]'
                        >
                          {errors.understandNotEmployment}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Bottom Navigation Row */}
              <div className='pt-6 mt-4 border-t border-[#E5E7EB] flex items-center justify-between gap-4'>
                {step === 1 ? (
                  <Link
                    href='/ambassadorship'
                    className='inline-flex items-center justify-center min-h-[48px] min-w-[160px] sm:min-w-[200px] rounded-[6px] border border-[#1F2937] bg-white hover:bg-gray-50 px-5 py-3 text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.04em] text-[#111827] transition-colors'
                  >
                    BACK TO PROGRAM
                  </Link>
                ) : (
                  <button
                    type='button'
                    onClick={() => moveToStep(step - 1)}
                    className='inline-flex items-center justify-center min-h-[48px] min-w-[140px] sm:min-w-[180px] rounded-[6px] border border-[#1F2937] bg-white hover:bg-gray-50 px-5 py-3 text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.04em] text-[#111827] cursor-pointer transition-colors'
                  >
                    PREVIOUS
                  </button>
                )}

                <button
                  type='submit'
                  disabled={isSubmitting}
                  aria-busy={isSubmitting}
                  className='inline-flex items-center justify-center min-h-[48px] min-w-[130px] sm:min-w-[150px] rounded-[6px] bg-[#FFCA28] hover:bg-[#eab308] active:scale-[0.98] disabled:opacity-70 disabled:cursor-wait px-6 py-3 text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.04em] text-white cursor-pointer border-none shadow-xs transition-all'
                >
                  {step === 6 ? (isSubmitting ? 'SUBMITTING…' : 'SUBMIT') : 'CONTINUE'}
                </button>
              </div>
              {submitError && step === 6 && (
                <p
                  role='alert'
                  className='mt-4 rounded-[8px] border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]'
                >
                  {submitError}
                </p>
              )}
            </form>
          </>
        )}
      </div>
    </main>
  );
}

function inputClass(hasError: boolean): string {
  return [
    'w-full min-h-[48px] rounded-[8px] border bg-white px-4 py-3 text-base text-[#111827] transition-colors',
    'focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#001F3F]',
    hasError
      ? 'border-[#DC2626] bg-[#FEF2F2]'
      : 'border-[#E5E7EB] focus:border-[#9CA3AF]',
  ].join(' ');
}

function selectClass(hasError: boolean, isPlaceholder: boolean): string {
  return [
    inputClass(hasError),
    'appearance-none pr-10 cursor-pointer',
    isPlaceholder ? 'text-[#6B7280]' : 'text-[#111827]',
  ].join(' ');
}

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}

function FormField({
  id,
  label,
  required,
  hint,
  error,
  children,
}: FormFieldProps) {
  return (
    <div className='space-y-1.5'>
      <label
        htmlFor={id}
        className='block text-[13px] sm:text-sm font-bold text-[#1F2937]'
      >
        {label}
        {required && (
          <span className='text-[#EF4444] ml-0.5' aria-hidden='true'>
            *
          </span>
        )}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className='text-xs text-[#6B7280] pt-0.5'>
          {hint}
        </p>
      )}
      {error && (
        <p
          id={`${id}-error`}
          role='alert'
          className='text-xs font-medium text-[#DC2626] pt-0.5'
        >
          {error}
        </p>
      )}
    </div>
  );
}
