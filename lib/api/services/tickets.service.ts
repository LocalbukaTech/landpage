import { api } from '../client';
import type { ApiResponse } from '../types';

export type TicketStatus = 'open' | 'in_progress' | 'answered' | 'closed';
export type TicketPriority = 'low' | 'normal' | 'high' | 'urgent';

export interface TicketResponseItem {
  id: string;
  sender: 'admin' | 'user';
  senderName: string;
  message: string;
  createdAt: string;
  emailDelivered?: boolean;
}

export interface SupportTicket {
  id: string;
  ticket_code: string;
  user_email: string;
  user_name: string | null;
  user_id: string | null;
  category: string;
  priority: TicketPriority;
  subject: string;
  message: string;
  status: TicketStatus;
  responses: TicketResponseItem[];
  contact_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface TicketsListData {
  total_docs: number;
  current_page: number;
  total_pages: number;
  page_size: number;
  counts: {
    all: number;
    open: number;
    in_progress: number;
    answered: number;
    closed: number;
  };
  docs: SupportTicket[];
}

export interface TicketsQueryParams {
  page?: number;
  size?: number;
  status?: TicketStatus;
  priority?: TicketPriority;
  q?: string;
}

export interface CreateTicketPayload {
  user_email: string;
  user_name?: string;
  category?: string;
  priority?: TicketPriority;
  subject: string;
  message: string;
}

export interface ReplyTicketPayload {
  message: string;
  sender_name?: string;
  status?: TicketStatus;
  notify_user?: boolean;
}

/**
 * Safely unwraps either `{ message, data: T }` or double-wrapped
 * `{ message, data: { message, data: T } }` responses from NestJS TransformInterceptor.
 */
function unwrapEnvelope<T>(raw: any): ApiResponse<T> & {
  emailDelivered?: boolean;
  emailReason?: string;
} {
  const outer = raw ?? {};
  const inner = outer?.data;
  if (inner && typeof inner === 'object' && 'data' in inner && !('docs' in inner) && !('ticket_code' in inner)) {
    return {
      success: true,
      message: inner.message ?? outer.message ?? '',
      data: inner.data as T,
      emailDelivered: inner.emailDelivered ?? outer.emailDelivered,
      emailReason: inner.emailReason ?? outer.emailReason,
    };
  }
  return {
    success: true,
    message: outer.message ?? '',
    data: inner as T,
    emailDelivered: outer.emailDelivered ?? inner?.emailDelivered,
    emailReason: outer.emailReason ?? inner?.emailReason,
  };
}

export const ticketsService = {
  create: async (data: CreateTicketPayload) => {
    const res = await api.post<any>('/tickets', data);
    return unwrapEnvelope<SupportTicket>(res);
  },

  listAdmin: async (params?: TicketsQueryParams) => {
    const res = await api.get<any>('/tickets', { params });
    return unwrapEnvelope<TicketsListData>(res);
  },

  getById: async (id: string) => {
    const res = await api.get<any>(`/tickets/${id}`);
    return unwrapEnvelope<SupportTicket>(res);
  },

  updateStatus: async (
    id: string,
    data: { status?: TicketStatus; priority?: TicketPriority }
  ) => {
    const res = await api.patch<any>(`/tickets/${id}/status`, data);
    return unwrapEnvelope<SupportTicket>(res);
  },

  reply: async (id: string, data: ReplyTicketPayload) => {
    const res = await api.post<any>(`/tickets/${id}/reply`, data);
    return unwrapEnvelope<SupportTicket>(res);
  },

  delete: (id: string) =>
    api.delete<{ message: string }>(`/tickets/${id}`),
};
