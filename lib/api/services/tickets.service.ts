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

export const ticketsService = {
  create: (data: CreateTicketPayload) =>
    api.post<ApiResponse<SupportTicket>>('/tickets', data),

  listAdmin: (params?: TicketsQueryParams) =>
    api.get<ApiResponse<TicketsListData>>('/tickets', { params }),

  getById: (id: string) =>
    api.get<ApiResponse<SupportTicket>>(`/tickets/${id}`),

  updateStatus: (
    id: string,
    data: { status?: TicketStatus; priority?: TicketPriority }
  ) => api.patch<ApiResponse<SupportTicket>>(`/tickets/${id}/status`, data),

  reply: (id: string, data: ReplyTicketPayload) =>
    api.post<
      ApiResponse<SupportTicket> & {
        emailDelivered?: boolean;
        emailReason?: string;
      }
    >(`/tickets/${id}/reply`, data),

  delete: (id: string) =>
    api.delete<{ message: string }>(`/tickets/${id}`),
};
