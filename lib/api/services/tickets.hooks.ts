import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  ticketsService,
  type CreateTicketPayload,
  type ReplyTicketPayload,
  type TicketPriority,
  type TicketStatus,
  type TicketsQueryParams,
} from './tickets.service';

export const ticketQueryKeys = {
  all: ['tickets'] as const,
  list: (params?: TicketsQueryParams) => ['tickets', 'list', params] as const,
  detail: (id: string) => ['tickets', 'detail', id] as const,
};

export function useAdminTicketsQuery(params?: TicketsQueryParams) {
  return useQuery({
    queryKey: ticketQueryKeys.list(params),
    queryFn: () => ticketsService.listAdmin(params),
  });
}

export function useCreateTicketMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateTicketPayload) => ticketsService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ticketQueryKeys.all });
    },
  });
}

export function useUpdateTicketStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
      priority,
    }: {
      id: string;
      status?: TicketStatus;
      priority?: TicketPriority;
    }) => ticketsService.updateStatus(id, { status, priority }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ticketQueryKeys.all });
    },
  });
}

export function useReplyTicketMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ReplyTicketPayload }) =>
      ticketsService.reply(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ticketQueryKeys.all });
    },
  });
}

export function useDeleteTicketMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => ticketsService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ticketQueryKeys.all });
    },
  });
}
