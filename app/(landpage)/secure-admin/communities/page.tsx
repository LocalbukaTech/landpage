'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Loader2,
  Users,
  Search,
  MessageSquare,
  Trash2,
  Building2,
  Send,
  CreditCard,
} from 'lucide-react';
import {
  useAdminCommunities,
  useAdminReviewCommunity,
  useDeleteCommunity,
  useAdminPayouts,
  useAdminCommunityTransactions,
  useAdminReviewPayout,
} from '@/lib/api/services/community.hooks';

type AdminSectionTab = 'approvals' | 'payouts' | 'transactions';

type ReviewStatusFilter =
  | undefined
  | 'pending'
  | 'approved'
  | 'changes_requested'
  | 'rejected';

const STATUS_BADGES: Record<string, { label: string; cls: string }> = {
  pending: {
    label: 'Pending Review',
    cls: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-800',
  },
  in_review: {
    label: 'In Review',
    cls: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border border-blue-200 dark:border-blue-800',
  },
  approved: {
    label: 'Approved & Live',
    cls: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border border-green-200 dark:border-green-800',
  },
  changes_requested: {
    label: 'Changes Requested',
    cls: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400 border border-orange-200 dark:border-orange-800',
  },
  rejected: {
    label: 'Not Approved',
    cls: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border border-red-200 dark:border-red-800',
  },
};

export default function AdminCommunitiesApprovalPage() {
  const [sectionTab, setSectionTab] = useState<AdminSectionTab>('approvals');
  const [statusFilter, setStatusFilter] =
    useState<ReviewStatusFilter>(undefined);
  const [payoutStatusFilter, setPayoutStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [feedbackModal, setFeedbackModal] = useState<{
    id: string;
    name: string;
    decision: 'changes_requested' | 'rejected';
  } | null>(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const { data: communities = [], isLoading } =
    useAdminCommunities(statusFilter);
  const { data: payoutsData, isLoading: isLoadingPayouts } =
    useAdminPayouts(payoutStatusFilter);
  const { data: transactions = [], isLoading: isLoadingTx } =
    useAdminCommunityTransactions();
  const reviewMutation = useAdminReviewCommunity();
  const reviewPayoutMutation = useAdminReviewPayout();
  const deleteMutation = useDeleteCommunity();

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const handleDelete = async (id: string, name: string) => {
    if (
      !window.confirm(
        `Permanently delete "${name}"? This removes the community, its posts, and memberships.`
      )
    ) {
      return;
    }
    try {
      await deleteMutation.mutateAsync(id);
      showToast(`"${name}" has been permanently deleted.`);
    } catch (err: any) {
      showToast(
        err?.response?.data?.message || `Failed to delete "${name}".`
      );
    }
  };

  const filtered = communities.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.creator.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.description || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleApprove = (id: string, name: string) => {
    reviewMutation.mutate(
      { id, data: { status: 'approved' } },
      {
        onSuccess: () =>
          showToast(`"${name}" approved and is now live on Explore!`),
      }
    );
  };

  const handleSubmitDecision = () => {
    if (!feedbackModal) return;
    reviewMutation.mutate(
      {
        id: feedbackModal.id,
        data: {
          status: feedbackModal.decision,
          adminFeedback:
            feedbackText.trim() ||
            (feedbackModal.decision === 'changes_requested'
              ? 'Please update your community details and resubmit.'
              : 'Community did not meet LocalBuka guidelines.'),
        },
      },
      {
        onSuccess: () => {
          showToast(
            feedbackModal.decision === 'changes_requested'
              ? `Changes requested for "${feedbackModal.name}". Creator notified.`
              : `"${feedbackModal.name}" marked as Not Approved. Creator notified.`
          );
          setFeedbackModal(null);
          setFeedbackText('');
        },
      }
    );
  };

  const handlePayoutAction = async (
    id: string,
    action: 'trigger_paystack_transfer' | 'mark_paid' | 'reject',
    reference: string,
  ) => {
    let adminNote: string | undefined;
    if (action === 'reject') {
      const reason = window.prompt(
        `Reason for rejecting payout ${reference} (funds return to creator balance):`,
        'Please verify your settlement bank details.'
      );
      if (reason === null) return;
      adminNote = reason;
    } else if (action === 'mark_paid') {
      const note = window.prompt(
        `Optional bank/Paystack transfer reference for ${reference}:`,
        ''
      );
      if (note === null) return;
      adminNote = note || undefined;
    }

    try {
      const res = await reviewPayoutMutation.mutateAsync({
        id,
        data: { action, adminNote },
      });
      showToast(res?.data?.message || `Payout ${reference} updated.`);
    } catch (err: any) {
      showToast(
        err?.response?.data?.message ||
          err?.message ||
          `Unable to update payout ${reference}.`
      );
    }
  };

  const payoutSummary = payoutsData?.summary;
  const payoutItems = payoutsData?.items ?? [];

  return (
    <div className="space-y-6">
      {toastMsg && (
        <div className="fixed top-20 right-6 z-50 rounded-xl bg-[#fbbe15] px-4 py-2.5 text-xs font-bold text-[#1a1a1a] shadow-xl">
          {toastMsg}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-1">
            Communities &amp; Creator Payouts
          </h1>
          <p className="text-muted-foreground text-xs sm:text-sm">
            Approve creator communities, disburse 7-day-hold Paystack withdrawals, and audit 92%/8% subscription splits
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {(
            [
              { id: 'approvals', label: `Approvals (${communities.length})` },
              {
                id: 'payouts',
                label: `Payout Queue (${payoutSummary?.pendingCount ?? 0})`,
              },
              {
                id: 'transactions',
                label: `Paystack Ledger (${transactions.length})`,
              },
            ] as { id: AdminSectionTab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSectionTab(t.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                sectionTab === t.id
                  ? 'bg-[#fbbe15] text-[#1a1a1a] shadow-sm'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── SECTION 1: COMMUNITY APPROVALS ── */}
      {sectionTab === 'approvals' && (
        <>
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search by community name, creator, or description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-foreground text-xs focus:ring-2 focus:ring-[#fbbe15] focus:border-transparent"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto">
              {(
                [
                  { label: 'All', value: undefined },
                  { label: 'Pending', value: 'pending' },
                  { label: 'Approved', value: 'approved' },
                  { label: 'Changes Requested', value: 'changes_requested' },
                  { label: 'Rejected', value: 'rejected' },
                ] as { label: string; value: ReviewStatusFilter }[]
              ).map((tab) => (
                <button
                  key={tab.label}
                  type="button"
                  onClick={() => setStatusFilter(tab.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    statusFilter === tab.value
                      ? 'bg-[#fbbe15] text-[#1a1a1a]'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center min-h-[35vh]">
              <Loader2 className="w-8 h-8 animate-spin text-[#fbbe15]" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-12 text-center space-y-2">
              <Users className="w-10 h-10 text-muted-foreground mx-auto opacity-60" />
              <h3 className="text-base font-semibold text-foreground">
                No communities in this review queue
              </h3>
              <p className="text-xs text-muted-foreground">
                When creators submit new communities, they will appear here for Admin approval.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filtered.map((comm) => {
                const badge =
                  STATUS_BADGES[comm.status] || STATUS_BADGES.pending;
                return (
                  <div
                    key={comm.id}
                    className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5"
                  >
                    <div className="flex items-start gap-4 min-w-0 flex-1">
                      <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-gray-200 dark:bg-gray-800 shrink-0">
                        <Image
                          src={comm.coverImage || comm.image || '/images/community/cover-1.jpg'}
                          alt={comm.name}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-foreground">
                            {comm.name}
                          </h3>
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${badge.cls}`}
                          >
                            {badge.label}
                          </span>
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-muted-foreground">
                            {comm.price}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {comm.description}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          Creator: <strong className="text-foreground">{comm.creator}</strong>
                          {comm.creatorEmail ? ` (${comm.creatorEmail})` : ''} · Slug:{' '}
                          <code>{comm.slug}</code>
                        </p>
                        {comm.adminFeedback && (
                          <div className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/30 px-2.5 py-1 rounded-lg">
                            <MessageSquare className="w-3 h-3 shrink-0" />
                            <span>Feedback: {comm.adminFeedback}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={
                          reviewMutation.isPending || comm.status === 'approved'
                        }
                        onClick={() => handleApprove(comm.id, comm.name)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white font-semibold text-xs transition-all cursor-pointer disabled:opacity-40"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Approve</span>
                      </button>

                      <button
                        type="button"
                        disabled={reviewMutation.isPending}
                        onClick={() => {
                          setFeedbackModal({
                            id: comm.id,
                            name: comm.name,
                            decision: 'changes_requested',
                          });
                          setFeedbackText(comm.adminFeedback || '');
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-semibold text-xs transition-all cursor-pointer disabled:opacity-40"
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Request Changes</span>
                      </button>

                      <button
                        type="button"
                        disabled={reviewMutation.isPending}
                        onClick={() => {
                          setFeedbackModal({
                            id: comm.id,
                            name: comm.name,
                            decision: 'rejected',
                          });
                          setFeedbackText(comm.adminFeedback || '');
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold text-xs transition-all cursor-pointer disabled:opacity-40"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>

                      <button
                        type="button"
                        disabled={deleteMutation.isPending}
                        onClick={() => handleDelete(comm.id, comm.name)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-600 hover:text-white font-semibold text-xs transition-all cursor-pointer disabled:opacity-40"
                        title="Permanently delete community"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ── SECTION 2: CREATOR PAYOUT QUEUE ── */}
      {sectionTab === 'payouts' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4">
              <span className="text-xs text-muted-foreground block">Pending Payouts</span>
              <span className="text-xl font-bold text-foreground">
                ₦{(payoutSummary?.pendingAmount ?? 0).toLocaleString('en-NG')}
              </span>
              <span className="text-[11px] text-muted-foreground block mt-0.5">
                {payoutSummary?.pendingCount ?? 0} request(s)
              </span>
            </div>
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4">
              <span className="text-xs text-muted-foreground block">Total Disbursed</span>
              <span className="text-xl font-bold text-green-600">
                ₦{(payoutSummary?.paidAmount ?? 0).toLocaleString('en-NG')}
              </span>
            </div>
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4">
              <span className="text-xs text-muted-foreground block">LocalBuka 8% Fees</span>
              <span className="text-xl font-bold text-[#d97706]">
                ₦{(payoutSummary?.totalPlatformFees ?? 0).toLocaleString('en-NG')}
              </span>
            </div>
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4">
              <span className="text-xs text-muted-foreground block">Paystack Mode</span>
              <span className="text-base font-bold uppercase text-foreground">
                {payoutSummary?.paystackMode || 'unconfigured'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto">
            {['all', 'pending', 'processing', 'paid', 'rejected', 'failed'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setPayoutStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                  payoutStatusFilter === st
                    ? 'bg-[#fbbe15] text-[#1a1a1a]'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {isLoadingPayouts ? (
            <div className="flex items-center justify-center min-h-[25vh]">
              <Loader2 className="w-7 h-7 animate-spin text-[#fbbe15]" />
            </div>
          ) : payoutItems.length === 0 ? (
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-10 text-center space-y-2">
              <Building2 className="w-9 h-9 text-muted-foreground mx-auto opacity-60" />
              <h3 className="text-sm font-semibold text-foreground">
                No creator withdrawal requests in this view
              </h3>
              <p className="text-xs text-muted-foreground">
                Once creator earnings clear the 7-day hold and creators request withdrawals, they appear here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {payoutItems.map((p) => (
                <div
                  key={p.id}
                  className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-foreground">
                        ₦{p.netAmount.toLocaleString('en-NG')} net
                      </span>
                      <span className="text-xs text-muted-foreground">
                        (₦{p.amount.toLocaleString('en-NG')} gross · ₦{p.transferFee} fee)
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold uppercase bg-gray-100 dark:bg-gray-800 text-foreground">
                        {p.status}
                      </span>
                      <code className="text-[11px] text-muted-foreground">{p.reference}</code>
                    </div>
                    <p className="text-xs text-foreground">
                      <strong>{p.bankName}</strong> · <code>{p.accountNumber}</code> ({p.accountName})
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Creator: {p.creatorName}
                      {p.creatorEmail ? ` (${p.creatorEmail})` : ''} · Requested{' '}
                      {new Date(p.createdAt).toLocaleString()}
                    </p>
                    {p.adminNote && (
                      <p className="text-[11px] text-orange-600 dark:text-orange-400">
                        Note: {p.adminNote}
                      </p>
                    )}
                  </div>

                  {p.status !== 'paid' && p.status !== 'rejected' && (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={reviewPayoutMutation.isPending}
                        onClick={() =>
                          handlePayoutAction(
                            p.id,
                            'trigger_paystack_transfer',
                            p.reference
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#fbbe15] hover:bg-[#eab308] text-[#1a1a1a] font-bold text-xs cursor-pointer disabled:opacity-40"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Paystack Transfer</span>
                      </button>
                      <button
                        type="button"
                        disabled={reviewPayoutMutation.isPending}
                        onClick={() =>
                          handlePayoutAction(p.id, 'mark_paid', p.reference)
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white font-semibold text-xs cursor-pointer disabled:opacity-40"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Mark Paid</span>
                      </button>
                      <button
                        type="button"
                        disabled={reviewPayoutMutation.isPending}
                        onClick={() =>
                          handlePayoutAction(p.id, 'reject', p.reference)
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold text-xs cursor-pointer disabled:opacity-40"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── SECTION 3: PAYSTACK SUBSCRIPTION TRANSACTIONS ── */}
      {sectionTab === 'transactions' && (
        <div className="space-y-3">
          {isLoadingTx ? (
            <div className="flex items-center justify-center min-h-[25vh]">
              <Loader2 className="w-7 h-7 animate-spin text-[#fbbe15]" />
            </div>
          ) : transactions.length === 0 ? (
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-10 text-center space-y-2">
              <CreditCard className="w-9 h-9 text-muted-foreground mx-auto opacity-60" />
              <h3 className="text-sm font-semibold text-foreground">
                No Paystack subscription transactions recorded yet
              </h3>
              <p className="text-xs text-muted-foreground">
                Verified member payments and 7-day hold unlock dates appear here automatically.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5">
              {transactions.map((tx) => (
                <div
                  key={tx.id}
                  className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <strong className="text-foreground">{tx.communityName}</strong>
                      <span className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold uppercase bg-gray-100 dark:bg-gray-800">
                        {tx.status}
                      </span>
                      <code className="text-[11px] text-muted-foreground">{tx.reference}</code>
                    </div>
                    <p className="text-muted-foreground">
                      Member: {tx.subscriberName} · Plan: {tx.billingPeriod}
                      {tx.availableAt
                        ? ` · 7-Day Hold unlocks ${new Date(tx.availableAt).toLocaleDateString()}`
                        : ''}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-bold text-foreground">
                      ₦{tx.amount.toLocaleString('en-NG')}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      Creator 92%: ₦{tx.creatorShare.toLocaleString('en-NG')} · Fee 8%: ₦
                      {tx.platformFee.toLocaleString('en-NG')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Feedback Modal for Request Changes / Reject */}
      {feedbackModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-2">
              {feedbackModal.decision === 'rejected' ? (
                <XCircle className="w-5 h-5 text-red-500" />
              ) : (
                <Clock className="w-5 h-5 text-orange-500" />
              )}
              <h2 className="text-base font-bold text-foreground">
                {feedbackModal.decision === 'rejected'
                  ? `Reject "${feedbackModal.name}"`
                  : `Request Changes on "${feedbackModal.name}"`}
              </h2>
            </div>

            <p className="text-xs text-muted-foreground">
              Write clear feedback for the creator. This message will appear directly on their community review screen and in their Notifications.
            </p>

            <textarea
              rows={4}
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              placeholder="Explain what needs to be updated or why it was not approved..."
              className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs text-foreground focus:ring-2 focus:ring-[#fbbe15] focus:border-transparent"
            />

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setFeedbackModal(null)}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-muted-foreground hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={reviewMutation.isPending}
                onClick={handleSubmitDecision}
                className={`px-4 py-2 rounded-lg text-xs font-bold text-white cursor-pointer disabled:opacity-50 ${
                  feedbackModal.decision === 'rejected'
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-orange-500 hover:bg-orange-600'
                }`}
              >
                {reviewMutation.isPending ? 'Saving...' : 'Send Decision'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
