import { isAxiosError } from 'axios';
import { api } from '../client';

export type AmbassadorApplicationStatus = 'under_review' | 'accepted' | 'rejected';

/** What the public status checker returns (no contact details). */
export interface AmbassadorStatusView {
  reference_code: string;
  status: AmbassadorApplicationStatus;
  first_name: string;
  department: string;
  role: string;
  submitted_at: string;
  updated_at: string;
  notify_next_intake: boolean;
}

/** Full record, admin only. */
export interface AmbassadorApplication {
  id: string;
  reference_code: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  country: string;
  state_region: string;
  preferred_contact_method: string;
  current_status: string;
  highest_education: string;
  years_experience: string;
  practical_experience: string;
  department: string;
  role: string;
  skills: string[];
  motivation: string;
  hours_per_week: string;
  work_arrangement: string;
  linkedin_url: string | null;
  portfolio_url: string | null;
  cv_url: string | null;
  status: AmbassadorApplicationStatus;
  review_note: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  notify_next_intake: boolean;
  terms_accepted_at: string;
  created_at: string;
  updated_at: string;
}

export interface CreateAmbassadorApplicationPayload {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  country: string;
  state_region: string;
  preferred_contact_method: string;
  current_status: string;
  highest_education: string;
  years_experience: string;
  practical_experience: string;
  department: string;
  role: string;
  skills: string[];
  motivation: string;
  hours_per_week: string;
  work_arrangement: string;
  linkedin_url?: string;
  portfolio_url?: string;
  cv_url?: string;
  confirm_accurate: boolean;
  understand_not_employment: boolean;
}

export interface AmbassadorApplicationsList {
  total_docs: number;
  current_page: number;
  total_pages: number;
  page_size: number;
  counts: { all: number; under_review: number; accepted: number; rejected: number };
  docs: AmbassadorApplication[];
}

export interface AmbassadorApplicationsQuery {
  page?: number;
  size?: number;
  status?: AmbassadorApplicationStatus;
  department?: string;
  q?: string;
}

/** The API wraps every response as `{ message, data }`. */
const unwrap = <T>(res: { data?: T } | undefined): T => res?.data as T;

/** Turn an API error into one readable sentence for the applicant or admin. */
export function ambassadorErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error)) {
    if (!error.response) {
      return "We couldn't reach LocalBuka. Check your connection and try again.";
    }
    const message = (error.response.data as { message?: string | string[] })?.message;
    if (Array.isArray(message) && message.length) return message[0];
    if (typeof message === 'string' && message) return message;
  }
  return fallback;
}

export const isNotFoundError = (error: unknown) =>
  isAxiosError(error) && error.response?.status === 404;

export const ambassadorshipService = {
  submit: async (payload: CreateAmbassadorApplicationPayload) =>
    unwrap<AmbassadorStatusView>(
      await api.post('/ambassadorship/applications', payload),
    ),

  checkStatus: async (q: string) =>
    unwrap<AmbassadorStatusView>(
      await api.get('/ambassadorship/applications/status', { params: { q } }),
    ),

  notifyNextIntake: async (referenceCode: string) =>
    unwrap<AmbassadorStatusView>(
      await api.post(
        `/ambassadorship/applications/${encodeURIComponent(referenceCode)}/notify-next-intake`,
      ),
    ),

  listAdmin: async (params?: AmbassadorApplicationsQuery) =>
    unwrap<AmbassadorApplicationsList>(
      await api.get('/ambassadorship/applications', { params }),
    ),

  updateStatus: async (
    id: string,
    body: {
      status: AmbassadorApplicationStatus;
      review_note?: string;
      notify_applicant?: boolean;
    },
  ) =>
    unwrap<{
      application: AmbassadorApplication;
      email: { delivered: boolean; reason?: string } | null;
    }>(await api.patch(`/ambassadorship/applications/${id}/status`, body)),
};
