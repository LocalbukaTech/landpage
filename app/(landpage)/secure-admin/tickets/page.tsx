'use client';

import { useState } from 'react';
import {
  Ticket,
  Search,
  Plus,
  Send,
  Loader2,
  Trash2,
  Mail,
  CheckCircle2,
  Clock,
  AlertCircle,
  X,
  RefreshCw,
} from 'lucide-react';
import {
  useAdminTicketsQuery,
  useCreateTicketMutation,
  useDeleteTicketMutation,
  useReplyTicketMutation,
  useUpdateTicketStatusMutation,
} from '@/lib/api/services/tickets.hooks';
import type {
  SupportTicket,
  TicketPriority,
  TicketStatus,
} from '@/lib/api/services/tickets.service';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

const STATUS_LABELS: Record<TicketStatus, string> = {
  open: 'Open',
  in_progress: 'In Progress',
  answered: 'Answered',
  closed: 'Closed',
};

const STATUS_STYLES: Record<TicketStatus, string> = {
  open: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  in_progress:
    'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  answered:
    'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
  closed: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
};

const PRIORITY_STYLES: Record<TicketPriority, string> = {
  low: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  normal: 'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300',
  high: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
  urgent: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

const CATEGORIES = [
  { value: 'payment', label: 'Payment / Billing' },
  { value: 'account', label: 'Account / Login' },
  { value: 'restaurant', label: 'Restaurant / Listing' },
  { value: 'community', label: 'Community / Creator' },
  { value: 'bug', label: 'Technical / Bug' },
  { value: 'support', label: 'General Support' },
];

export default function AdminTicketsPage() {
  const { toast } = useToast();

  const [statusFilter, setStatusFilter] = useState<TicketStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [notifyByEmail, setNotifyByEmail] = useState(true);
  const [showNewModal, setShowNewModal] = useState(false);

  const [newTicket, setNewTicket] = useState({
    user_email: '',
    user_name: '',
    category: 'support',
    priority: 'normal' as TicketPriority,
    subject: '',
    message: '',
  });

  const { data, isLoading, isError, refetch, isFetching } = useAdminTicketsQuery({
    page: 1,
    size: 50,
    status: statusFilter === 'all' ? undefined : statusFilter,
    q: searchQuery.trim() || undefined,
  });

  const createMutation = useCreateTicketMutation();
  const statusMutation = useUpdateTicketStatusMutation();
  const replyMutation = useReplyTicketMutation();
  const deleteMutation = useDeleteTicketMutation();

  const tickets: SupportTicket[] = data?.data?.docs ?? [];
  const counts = data?.data?.counts ?? {
    all: 0,
    open: 0,
    in_progress: 0,
    answered: 0,
    closed: 0,
  };

  const selectedTicket =
    tickets.find((t) => t.id === selectedId) ?? tickets[0] ?? null;

  const handleStatusChange = (nextStatus: TicketStatus) => {
    if (!selectedTicket) return;
    statusMutation.mutate(
      { id: selectedTicket.id, status: nextStatus },
      {
        onSuccess: () => {
          toast({
            title: 'Status updated',
            description: `${selectedTicket.ticket_code} is now ${STATUS_LABELS[nextStatus]}.`,
            variant: 'success',
          });
        },
        onError: () => {
          toast({
            title: 'Update failed',
            description: 'Could not update ticket status.',
            variant: 'destructive',
          });
        },
      }
    );
  };

  const handlePriorityChange = (nextPriority: TicketPriority) => {
    if (!selectedTicket) return;
    statusMutation.mutate(
      { id: selectedTicket.id, priority: nextPriority },
      {
        onSuccess: () => {
          toast({
            title: 'Priority updated',
            description: `${selectedTicket.ticket_code} priority set to ${nextPriority}.`,
            variant: 'success',
          });
        },
      }
    );
  };

  const handleReply = () => {
    if (!replyText.trim() || !selectedTicket) return;

    replyMutation.mutate(
      {
        id: selectedTicket.id,
        data: {
          message: replyText.trim(),
          status: 'answered',
          notify_user: notifyByEmail,
        },
      },
      {
        onSuccess: (res) => {
          setReplyText('');
          toast({
            title: res.emailDelivered
              ? 'Reply sent & emailed'
              : 'Reply saved to ticket',
            description: res.emailDelivered
              ? `Branded reply emailed to ${selectedTicket.user_email}.`
              : res.message || 'Reply recorded in ticket history.',
            variant: 'success',
          });
        },
        onError: () => {
          toast({
            title: 'Reply failed',
            description: 'Could not send reply. Please try again.',
            variant: 'destructive',
          });
        },
      }
    );
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTicket.user_email.trim() || !newTicket.subject.trim() || !newTicket.message.trim()) {
      return;
    }

    createMutation.mutate(
      {
        user_email: newTicket.user_email.trim(),
        user_name: newTicket.user_name.trim() || undefined,
        category: newTicket.category,
        priority: newTicket.priority,
        subject: newTicket.subject.trim(),
        message: newTicket.message.trim(),
      },
      {
        onSuccess: (res) => {
          const created = res.data;
          if (created?.id) setSelectedId(created.id);
          setShowNewModal(false);
          setNewTicket({
            user_email: '',
            user_name: '',
            category: 'support',
            priority: 'normal',
            subject: '',
            message: '',
          });
          toast({
            title: `Ticket ${created?.ticket_code ?? ''} created`,
            description: 'The ticket is now open in the support desk.',
            variant: 'success',
          });
        },
        onError: () => {
          toast({
            title: 'Could not create ticket',
            description: 'Please verify the email and required fields.',
            variant: 'destructive',
          });
        },
      }
    );
  };

  const handleDelete = (ticket: SupportTicket) => {
    if (!window.confirm(`Delete ticket ${ticket.ticket_code}?`)) return;
    deleteMutation.mutate(ticket.id, {
      onSuccess: () => {
        if (selectedId === ticket.id) setSelectedId(null);
        toast({
          title: 'Ticket deleted',
          description: `${ticket.ticket_code} was removed.`,
          variant: 'success',
        });
      },
      onError: () => {
        toast({
          title: 'Delete failed',
          description: 'Could not delete ticket.',
          variant: 'destructive',
        });
      },
    });
  };

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return iso;
    }
  };

  const filterTabs: { id: TicketStatus | 'all'; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: counts.all },
    { id: 'open', label: 'Open', count: counts.open },
    { id: 'in_progress', label: 'In Progress', count: counts.in_progress },
    { id: 'answered', label: 'Answered', count: counts.answered },
    { id: 'closed', label: 'Closed', count: counts.closed },
  ];

  return (
    <div className='p-4 sm:p-6 max-w-6xl mx-auto space-y-5'>
      {/* Header */}
      <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
        <div>
          <h1 className='text-2xl sm:text-3xl font-bold text-foreground flex items-center gap-2'>
            <Ticket className='w-6 h-6 text-[#FBBE15]' />
            Support Tickets
          </h1>
          <p className='text-xs sm:text-sm text-muted-foreground mt-1'>
            Track user issues by ticket ID, manage resolution status, and send branded email replies.
          </p>
        </div>

        <div className='flex items-center gap-2'>
          <Button
            variant='outline'
            size='sm'
            onClick={() => refetch()}
            disabled={isFetching}
            className='flex items-center gap-1.5'
          >
            <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button
            size='sm'
            onClick={() => setShowNewModal(true)}
            className='bg-[#FBBE15] hover:bg-[#e5ac10] text-[#0A1E44] font-semibold flex items-center gap-1.5'
          >
            <Plus className='w-4 h-4' />
            New Ticket
          </Button>
        </div>
      </div>

      {/* Filter Tabs + Search */}
      <div className='bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-3 flex flex-col md:flex-row md:items-center justify-between gap-3'>
        <div className='flex flex-wrap gap-1.5'>
          {filterTabs.map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type='button'
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                  active
                    ? 'bg-primary text-white shadow-xs'
                    : 'text-muted-foreground hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[11px] font-semibold ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-gray-100 dark:bg-gray-800 text-foreground'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className='relative w-full md:w-72'>
          <Search className='w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2' />
          <input
            type='text'
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder='Search ID, email, or subject...'
            className='w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-foreground'
          />
        </div>
      </div>

      {isError && (
        <div className='p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm flex items-center gap-2'>
          <AlertCircle className='w-4 h-4 shrink-0' />
          Could not load support tickets. Please click Refresh.
        </div>
      )}

      {/* Split Pane: Left Ticket List + Right Detail & Reply */}
      <div className='flex flex-col lg:flex-row gap-6'>
        {/* TICKET LIST */}
        <div className='w-full lg:w-1/3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden'>
          <div className='p-3.5 bg-gray-50 dark:bg-gray-800/80 border-b border-gray-200 dark:border-gray-700 font-semibold text-sm flex items-center justify-between'>
            <span>Tickets ({tickets.length})</span>
            <span className='text-[11px] font-normal text-muted-foreground'>
              Newest first
            </span>
          </div>

          {isLoading ? (
            <div className='p-10 text-center'>
              <Loader2 className='w-7 h-7 animate-spin text-primary mx-auto mb-2' />
              <p className='text-xs text-muted-foreground'>Loading tickets...</p>
            </div>
          ) : tickets.length === 0 ? (
            <div className='p-10 text-center space-y-2'>
              <Ticket className='w-10 h-10 text-muted-foreground/50 mx-auto' />
              <p className='text-sm font-medium text-foreground'>No tickets yet</p>
              <p className='text-xs text-muted-foreground'>
                Support requests from Contact Us appear here automatically, or click{' '}
                <strong>New Ticket</strong> to log one.
              </p>
            </div>
          ) : (
            <ul className='max-h-[620px] overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800'>
              {tickets.map((ticket) => {
                const isSelected = selectedTicket?.id === ticket.id;
                return (
                  <li
                    key={ticket.id}
                    onClick={() => setSelectedId(ticket.id)}
                    className={`p-4 cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/60 ${
                      isSelected
                        ? 'bg-amber-50/70 dark:bg-amber-950/20 border-l-3 border-l-[#FBBE15]'
                        : ''
                    }`}
                  >
                    <div className='flex justify-between items-center gap-2 mb-1'>
                      <span className='font-mono font-bold text-xs text-foreground'>
                        {ticket.ticket_code}
                      </span>
                      <span
                        className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                          STATUS_STYLES[ticket.status] || STATUS_STYLES.open
                        }`}
                      >
                        {STATUS_LABELS[ticket.status] || ticket.status}
                      </span>
                    </div>
                    <p className='text-sm font-semibold text-foreground truncate'>
                      {ticket.subject}
                    </p>
                    <div className='flex items-center justify-between gap-2 mt-1.5 text-xs text-muted-foreground'>
                      <span className='truncate'>{ticket.user_email}</span>
                      <span className='shrink-0'>{formatDate(ticket.created_at)}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* TICKET DETAILS & REPLY */}
        <div className='w-full lg:w-2/3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 sm:p-6 min-h-[520px] flex flex-col justify-between'>
          {selectedTicket ? (
            <>
              <div>
                {/* Ticket Header */}
                <div className='flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-4 mb-5'>
                  <div className='space-y-1 min-w-0'>
                    <div className='flex flex-wrap items-center gap-2'>
                      <span className='font-mono text-xs font-bold px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-foreground'>
                        {selectedTicket.ticket_code}
                      </span>
                      <span
                        className={`text-[11px] font-semibold uppercase px-2 py-0.5 rounded-full ${
                          PRIORITY_STYLES[selectedTicket.priority] ||
                          PRIORITY_STYLES.normal
                        }`}
                      >
                        {selectedTicket.priority}
                      </span>
                      <span className='text-[11px] capitalize px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-muted-foreground'>
                        {selectedTicket.category}
                      </span>
                    </div>

                    <h2 className='text-xl font-bold text-foreground pt-1'>
                      {selectedTicket.subject}
                    </h2>
                    <p className='text-xs sm:text-sm text-muted-foreground'>
                      From:{' '}
                      <strong className='text-foreground'>
                        {selectedTicket.user_name
                          ? `${selectedTicket.user_name} (${selectedTicket.user_email})`
                          : selectedTicket.user_email}
                      </strong>{' '}
                      · {formatDate(selectedTicket.created_at)}
                    </p>
                  </div>

                  {/* Status + Priority + Delete */}
                  <div className='flex flex-wrap items-center gap-2 shrink-0'>
                    <select
                      aria-label='Ticket status'
                      value={selectedTicket.status}
                      disabled={statusMutation.isPending}
                      onChange={(e) =>
                        handleStatusChange(e.target.value as TicketStatus)
                      }
                      className='border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-lg px-2.5 py-1.5 text-xs font-medium text-foreground'
                    >
                      <option value='open'>Open</option>
                      <option value='in_progress'>In Progress</option>
                      <option value='answered'>Answered</option>
                      <option value='closed'>Closed</option>
                    </select>

                    <select
                      aria-label='Ticket priority'
                      value={selectedTicket.priority}
                      disabled={statusMutation.isPending}
                      onChange={(e) =>
                        handlePriorityChange(e.target.value as TicketPriority)
                      }
                      className='border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-lg px-2.5 py-1.5 text-xs font-medium text-foreground capitalize'
                    >
                      <option value='low'>Low</option>
                      <option value='normal'>Normal</option>
                      <option value='high'>High</option>
                      <option value='urgent'>Urgent</option>
                    </select>

                    <Button
                      variant='outline'
                      size='sm'
                      onClick={() => handleDelete(selectedTicket)}
                      disabled={deleteMutation.isPending}
                      className='text-red-600 border-red-200 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950/30 h-8 px-2.5'
                    >
                      <Trash2 className='w-3.5 h-3.5' />
                    </Button>
                  </div>
                </div>

                {/* Conversation Thread */}
                <div className='space-y-4 mb-6 max-h-[340px] overflow-y-auto pr-1'>
                  {/* Original User Message */}
                  <div className='bg-gray-50 dark:bg-gray-800/70 p-4 rounded-xl border border-gray-200 dark:border-gray-700'>
                    <div className='flex items-center justify-between mb-1.5'>
                      <p className='text-xs font-semibold text-muted-foreground'>
                        {selectedTicket.user_name || selectedTicket.user_email} wrote:
                      </p>
                      <span className='text-[11px] text-muted-foreground flex items-center gap-1'>
                        <Clock className='w-3 h-3' />
                        {formatDate(selectedTicket.created_at)}
                      </span>
                    </div>
                    <p className='text-sm text-foreground whitespace-pre-wrap leading-relaxed'>
                      {selectedTicket.message}
                    </p>
                  </div>

                  {/* Admin Responses */}
                  {(selectedTicket.responses ?? []).map((resp) => (
                    <div
                      key={resp.id}
                      className='bg-amber-50/70 dark:bg-amber-950/20 p-4 rounded-xl border border-amber-200/80 dark:border-amber-900/60 ml-4 sm:ml-8'
                    >
                      <div className='flex items-center justify-between gap-2 mb-1.5'>
                        <p className='text-xs font-semibold text-amber-900 dark:text-amber-300'>
                          {resp.senderName || 'LocalBuka Support'} replied:
                        </p>
                        <div className='flex items-center gap-2'>
                          {resp.emailDelivered && (
                            <span className='inline-flex items-center gap-1 text-[11px] text-green-700 dark:text-green-400 font-medium'>
                              <CheckCircle2 className='w-3 h-3' />
                              Emailed
                            </span>
                          )}
                          <span className='text-[11px] text-muted-foreground'>
                            {formatDate(resp.createdAt)}
                          </span>
                        </div>
                      </div>
                      <p className='text-sm text-foreground whitespace-pre-wrap leading-relaxed'>
                        {resp.message}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reply Composer */}
              <div className='border-t border-gray-200 dark:border-gray-800 pt-4 space-y-3'>
                <textarea
                  className='w-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-foreground rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#FBBE15]'
                  rows={3}
                  placeholder={`Reply to ${selectedTicket.user_email}...`}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                />
                <div className='flex flex-wrap items-center justify-between gap-3'>
                  <label className='inline-flex items-center gap-2 text-xs text-muted-foreground cursor-pointer select-none'>
                    <input
                      type='checkbox'
                      checked={notifyByEmail}
                      onChange={(e) => setNotifyByEmail(e.target.checked)}
                      className='accent-[#FBBE15] w-4 h-4 rounded'
                    />
                    <Mail className='w-3.5 h-3.5' />
                    Send branded email notification to customer
                  </label>

                  <Button
                    type='button'
                    onClick={handleReply}
                    disabled={!replyText.trim() || replyMutation.isPending}
                    className='bg-[#FBBE15] hover:bg-[#e5ac10] text-[#0A1E44] font-semibold px-5 flex items-center gap-2'
                  >
                    {replyMutation.isPending ? (
                      <>
                        <Loader2 className='w-4 h-4 animate-spin' />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className='w-4 h-4' />
                        Send Reply
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className='h-full flex flex-col items-center justify-center text-center text-muted-foreground py-16 space-y-2'>
              <Ticket className='w-10 h-10 opacity-40' />
              <p className='text-sm'>Select a ticket from the list to view and reply</p>
            </div>
          )}
        </div>
      </div>

      {/* Create New Ticket Modal */}
      {showNewModal && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4'>
          <div className='bg-white dark:bg-gray-900 rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto'>
            <form onSubmit={handleCreateTicket} className='p-6 space-y-4'>
              <div className='flex items-center justify-between'>
                <div>
                  <h2 className='text-lg font-bold text-foreground'>
                    Create Support Ticket
                  </h2>
                  <p className='text-xs text-muted-foreground'>
                    Log a customer issue manually to track and reply via email.
                  </p>
                </div>
                <button
                  type='button'
                  onClick={() => setShowNewModal(false)}
                  className='p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800'
                >
                  <X className='w-5 h-5' />
                </button>
              </div>

              <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
                <div>
                  <label className='block text-xs font-medium mb-1'>
                    Customer Email <span className='text-red-500'>*</span>
                  </label>
                  <input
                    type='email'
                    required
                    value={newTicket.user_email}
                    onChange={(e) =>
                      setNewTicket({ ...newTicket, user_email: e.target.value })
                    }
                    placeholder='customer@example.com'
                    className='w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700'
                  />
                </div>
                <div>
                  <label className='block text-xs font-medium mb-1'>
                    Customer Name
                  </label>
                  <input
                    type='text'
                    value={newTicket.user_name}
                    onChange={(e) =>
                      setNewTicket({ ...newTicket, user_name: e.target.value })
                    }
                    placeholder='Adeola Johnson'
                    className='w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700'
                  />
                </div>
              </div>

              <div className='grid grid-cols-2 gap-3'>
                <div>
                  <label className='block text-xs font-medium mb-1'>
                    Category
                  </label>
                  <select
                    value={newTicket.category}
                    onChange={(e) =>
                      setNewTicket({ ...newTicket, category: e.target.value })
                    }
                    className='w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700'
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className='block text-xs font-medium mb-1'>
                    Priority
                  </label>
                  <select
                    value={newTicket.priority}
                    onChange={(e) =>
                      setNewTicket({
                        ...newTicket,
                        priority: e.target.value as TicketPriority,
                      })
                    }
                    className='w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700'
                  >
                    <option value='low'>Low</option>
                    <option value='normal'>Normal</option>
                    <option value='high'>High</option>
                    <option value='urgent'>Urgent</option>
                  </select>
                </div>
              </div>

              <div>
                <label className='block text-xs font-medium mb-1'>
                  Subject <span className='text-red-500'>*</span>
                </label>
                <input
                  type='text'
                  required
                  value={newTicket.subject}
                  onChange={(e) =>
                    setNewTicket({ ...newTicket, subject: e.target.value })
                  }
                  placeholder='e.g. Issue with Paystack subscription payment'
                  className='w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700'
                />
              </div>

              <div>
                <label className='block text-xs font-medium mb-1'>
                  Issue Description <span className='text-red-500'>*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  value={newTicket.message}
                  onChange={(e) =>
                    setNewTicket({ ...newTicket, message: e.target.value })
                  }
                  placeholder='Describe the customer issue...'
                  className='w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 resize-none'
                />
              </div>

              <div className='flex gap-3 pt-2'>
                <Button
                  type='button'
                  variant='outline'
                  className='flex-1'
                  onClick={() => setShowNewModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  type='submit'
                  disabled={createMutation.isPending}
                  className='flex-1 bg-[#FBBE15] hover:bg-[#e5ac10] text-[#0A1E44] font-semibold'
                >
                  {createMutation.isPending ? 'Creating...' : 'Create Ticket'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
