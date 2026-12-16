'use client';

import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Handshake,
  Loader2,
  Mail,
  RefreshCw,
  Search,
  XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import {
  useAdminAmbassadorApplicationsQuery,
  useUpdateAmbassadorStatusMutation,
} from '@/lib/api/services/ambassadorship.hooks';
import {
  ambassadorErrorMessage,
  type AmbassadorApplication,
  type AmbassadorApplicationStatus,
} from '@/lib/api/services/ambassadorship.service';
import { AMBASSADORSHIP_DEPARTMENTS } from '@/components/ambassadorship/ambassadorship-data';

const STATUS_LABELS: Record<AmbassadorApplicationStatus, string> = {
  under_review: 'Under review',
  accepted: 'Approved',
  rejected: 'Not selected',
};

const STATUS_STYLES: Record<AmbassadorApplicationStatus, string> = {
  under_review: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  accepted: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
  rejected: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

const formatDate = (iso?: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

function Detail({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <div>
      <dt className='text-[11px] uppercase tracking-wide text-muted-foreground'>{label}</dt>
      <dd className='text-sm text-foreground whitespace-pre-line break-words'>{value}</dd>
    </div>
  );
}

function LinkDetail({ label, href }: { label: string; href?: string | null }) {
  if (!href) return null;
  return (
    <a
      href={href}
      target='_blank'
      rel='noopener noreferrer'
      className='inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline'
    >
      {label}
      <ExternalLink className='w-3.5 h-3.5' />
    </a>
  );
}

export default function AdminAmbassadorsPage() {
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState<AmbassadorApplicationStatus | 'all'>('all');
  const [department, setDepartment] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [note, setNote] = useState<{ id: string; text: string } | null>(null);
  const [notifyApplicant, setNotifyApplicant] = useState(true);

  const { data, isLoading, isError, refetch, isFetching } =
    useAdminAmbassadorApplicationsQuery({
      page: 1,
      size: 100,
      status: statusFilter === 'all' ? undefined : statusFilter,
      department: department || undefined,
      q: searchQuery.trim() || undefined,
    });
  const statusMutation = useUpdateAmbassadorStatusMutation();

  const applications: AmbassadorApplication[] = data?.docs ?? [];
  const counts = data?.counts ?? { all: 0, under_review: 0, accepted: 0, rejected: 0 };
  const selected = applications.find((a) => a.id === selectedId) ?? applications[0] ?? null;
  const noteText =
    selected && note?.id === selected.id ? note.text : (selected?.review_note ?? '');

  const decide = (status: AmbassadorApplicationStatus) => {
    if (!selected) return;
    const willEmail = notifyApplicant && status !== 'under_review' && status !== selected.status;
    statusMutation.mutate(
      {
        id: selected.id,
        status,
        review_note: noteText,
        notify_applicant: notifyApplicant,
      },
      {
        onSuccess: (res) => {
          const emailLine = !willEmail
            ? ''
            : res?.email?.delivered
              ? ' The applicant has been emailed.'
              : ` The email was not sent${res?.email?.reason ? ` (${res.email.reason})` : ''}.`;
          toast({
            title: `${selected.reference_code}: ${STATUS_LABELS[status]}`,
            description: `Saved.${emailLine}`,
            variant: willEmail && !res?.email?.delivered ? 'destructive' : 'success',
          });
          setNote(null);
        },
        onError: (error) => {
          toast({
            title: 'Update failed',
            description: ambassadorErrorMessage(error, 'Could not update the application.'),
            variant: 'destructive',
          });
        },
      },
    );
  };

  const filterTabs: { id: AmbassadorApplicationStatus | 'all'; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: counts.all },
    { id: 'under_review', label: 'Under review', count: counts.under_review },
    { id: 'accepted', label: 'Approved', count: counts.accepted },
    { id: 'rejected', label: 'Not selected', count: counts.rejected },
  ];

  return (
    <div className='p-4 sm:p-6 max-w-6xl mx-auto space-y-5'>
      <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
        <div>
          <h1 className='text-2xl sm:text-3xl font-bold text-foreground flex items-center gap-2'>
            <Handshake className='w-6 h-6 text-[#FBBE15]' />
            Ambassador Applications
          </h1>
          <p className='text-xs sm:text-sm text-muted-foreground mt-1'>
            Review applications to the Ambassadorship &amp; Talent Development Program, then approve
            or decline. The applicant is emailed the decision.
          </p>
        </div>
        <Button
          variant='outline'
          size='sm'
          onClick={() => refetch()}
          disabled={isFetching}
          className='flex items-center gap-1.5 self-start sm:self-auto'
        >
          <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <div className='bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3'>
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
                    active ? 'bg-white/20 text-white' : 'bg-gray-100 dark:bg-gray-800 text-foreground'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className='flex flex-col sm:flex-row gap-2 w-full lg:w-auto'>
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            aria-label='Filter by department'
            className='py-1.5 px-2 text-xs sm:text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-foreground'
          >
            <option value=''>All departments</option>
            {AMBASSADORSHIP_DEPARTMENTS.map((d) => (
              <option key={d.department} value={d.department}>
                {d.department}
              </option>
            ))}
          </select>
          <div className='relative w-full sm:w-72'>
            <Search className='w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2' />
            <input
              type='text'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder='Search code, name, email or role...'
              aria-label='Search applications'
              className='w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-foreground'
            />
          </div>
        </div>
      </div>

      {isError && (
        <div className='p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm flex items-center gap-2'>
          <AlertCircle className='w-4 h-4 shrink-0' />
          Could not load ambassador applications. Please click Refresh.
        </div>
      )}

      <div className='flex flex-col lg:flex-row gap-6'>
        <div className='w-full lg:w-1/3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden'>
          <div className='p-3.5 bg-gray-50 dark:bg-gray-800/80 border-b border-gray-200 dark:border-gray-700 font-semibold text-sm flex items-center justify-between'>
            <span>Applications ({applications.length})</span>
            <span className='text-[11px] font-normal text-muted-foreground'>Newest first</span>
          </div>

          {isLoading ? (
            <div className='p-10 text-center'>
              <Loader2 className='w-7 h-7 animate-spin text-primary mx-auto mb-2' />
              <p className='text-xs text-muted-foreground'>Loading applications...</p>
            </div>
          ) : applications.length === 0 ? (
            <div className='p-10 text-center space-y-2'>
              <Handshake className='w-10 h-10 text-muted-foreground/50 mx-auto' />
              <p className='text-sm font-medium text-foreground'>No applications found</p>
              <p className='text-xs text-muted-foreground'>
                Applications submitted at /ambassadorship/apply appear here.
              </p>
            </div>
          ) : (
            <ul className='max-h-[680px] overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800'>
              {applications.map((app) => {
                const isSelected = selected?.id === app.id;
                return (
                  <li key={app.id}>
                    <button
                      type='button'
                      onClick={() => setSelectedId(app.id)}
                      className={`w-full text-left p-4 cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/60 ${
                        isSelected
                          ? 'bg-amber-50/70 dark:bg-amber-950/20 border-l-3 border-l-[#FBBE15]'
                          : ''
                      }`}
                    >
                      <div className='flex justify-between items-center gap-2 mb-1'>
                        <span className='font-mono font-bold text-xs text-foreground'>
                          {app.reference_code}
                        </span>
                        <span
                          className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${STATUS_STYLES[app.status]}`}
                        >
                          {STATUS_LABELS[app.status]}
                        </span>
                      </div>
                      <p className='text-sm font-semibold text-foreground truncate'>
                        {app.first_name} {app.last_name}
                      </p>
                      <div className='flex items-center justify-between gap-2 mt-1.5 text-xs text-muted-foreground'>
                        <span className='truncate'>{app.role}</span>
                        <span className='shrink-0'>{formatDate(app.created_at)}</span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className='w-full lg:w-2/3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 sm:p-6 min-h-[520px]'>
          {selected ? (
            <div className='space-y-6'>
              <div className='flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-gray-200 dark:border-gray-800 pb-4'>
                <div className='space-y-1 min-w-0'>
                  <div className='flex flex-wrap items-center gap-2'>
                    <span className='font-mono text-xs font-bold px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-foreground'>
                      {selected.reference_code}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${STATUS_STYLES[selected.status]}`}
                    >
                      {STATUS_LABELS[selected.status]}
                    </span>
                    {selected.notify_next_intake && (
                      <span className='text-[11px] px-2 py-0.5 rounded-full bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300'>
                        Wants next-intake email
                      </span>
                    )}
                  </div>
                  <h2 className='text-xl font-bold text-foreground pt-1'>
                    {selected.first_name} {selected.last_name}
                  </h2>
                  <p className='text-xs sm:text-sm text-muted-foreground'>
                    {selected.role} · {selected.department} · applied{' '}
                    {formatDate(selected.created_at)}
                  </p>
                  {selected.reviewed_at && (
                    <p className='text-xs text-muted-foreground'>
                      Last reviewed {formatDate(selected.reviewed_at)}
                      {selected.reviewed_by ? ` by ${selected.reviewed_by}` : ''}
                    </p>
                  )}
                </div>
                <a
                  href={`mailto:${selected.email}`}
                  className='inline-flex items-center gap-1.5 text-sm text-primary hover:underline shrink-0'
                >
                  <Mail className='w-4 h-4' />
                  {selected.email}
                </a>
              </div>

              <dl className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                <Detail label='Phone' value={selected.phone} />
                <Detail label='Preferred contact' value={selected.preferred_contact_method} />
                <Detail
                  label='Location'
                  value={[selected.state_region, selected.country].filter(Boolean).join(', ')}
                />
                <Detail label='Current status' value={selected.current_status} />
                <Detail label='Highest education' value={selected.highest_education} />
                <Detail label='Experience' value={selected.years_experience} />
                <Detail label='Availability' value={selected.hours_per_week} />
                <Detail label='Work arrangement' value={selected.work_arrangement} />
              </dl>

              {selected.skills?.length > 0 && (
                <div>
                  <p className='text-[11px] uppercase tracking-wide text-muted-foreground mb-1.5'>
                    Skills
                  </p>
                  <div className='flex flex-wrap gap-1.5'>
                    {selected.skills.map((skill) => (
                      <span
                        key={skill}
                        className='text-xs px-2 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-foreground'
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <dl className='space-y-4'>
                <Detail label='Practical experience' value={selected.practical_experience} />
                <Detail label='Why they want to join' value={selected.motivation} />
              </dl>

              {(selected.linkedin_url || selected.portfolio_url || selected.cv_url) && (
                <div className='flex flex-wrap gap-4'>
                  <LinkDetail label='LinkedIn' href={selected.linkedin_url} />
                  <LinkDetail label='Portfolio' href={selected.portfolio_url} />
                  <LinkDetail label='CV' href={selected.cv_url} />
                </div>
              )}

              <div className='border-t border-gray-200 dark:border-gray-800 pt-5 space-y-3'>
                <label htmlFor='ambassador-review-note' className='text-sm font-semibold text-foreground'>
                  Internal note <span className='font-normal text-muted-foreground'>(not sent to the applicant)</span>
                </label>
                <textarea
                  id='ambassador-review-note'
                  rows={3}
                  value={noteText}
                  onChange={(e) => setNote({ id: selected.id, text: e.target.value })}
                  placeholder='Why approve or decline? Interview notes...'
                  className='w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-3 text-sm text-foreground'
                />
                <label className='flex items-center gap-2 text-sm text-foreground cursor-pointer'>
                  <input
                    type='checkbox'
                    checked={notifyApplicant}
                    onChange={(e) => setNotifyApplicant(e.target.checked)}
                    className='w-4 h-4 accent-[#FBBE15]'
                  />
                  Email the applicant about the decision
                </label>
                <div className='flex flex-wrap gap-2 pt-1'>
                  <Button
                    onClick={() => decide('accepted')}
                    disabled={statusMutation.isPending}
                    className='bg-green-600 hover:bg-green-700 text-white flex items-center gap-1.5'
                  >
                    <CheckCircle2 className='w-4 h-4' />
                    Approve
                  </Button>
                  <Button
                    onClick={() => decide('rejected')}
                    disabled={statusMutation.isPending}
                    variant='outline'
                    className='border-red-300 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center gap-1.5'
                  >
                    <XCircle className='w-4 h-4' />
                    Decline
                  </Button>
                  {selected.status !== 'under_review' && (
                    <Button
                      onClick={() => decide('under_review')}
                      disabled={statusMutation.isPending}
                      variant='ghost'
                      className='text-muted-foreground'
                    >
                      Move back to review
                    </Button>
                  )}
                  {statusMutation.isPending && (
                    <Loader2 className='w-5 h-5 animate-spin text-primary self-center' />
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className='h-full flex flex-col items-center justify-center text-center gap-2 py-20'>
              <Handshake className='w-10 h-10 text-muted-foreground/50' />
              <p className='text-sm text-muted-foreground'>Select an application to review it.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
