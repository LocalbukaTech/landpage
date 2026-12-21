'use client';

import {useState} from 'react';
import {
  Users,
  Briefcase,
  Phone,
  FileText,
  Search,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Trash2,
  X,
  CheckCircle,
  Clock,
  UserCheck,
  UserX,
  Plus,
  Upload,
  Link2,
  Check,
  CheckCheck,
  Mail,
} from 'lucide-react';
import Image from 'next/image';
import {useQueryClient} from '@tanstack/react-query';
import {
  useAdminTeamsQuery,
  useCreateTeamMutation,
  useDeleteTeamMutation,
  useUpdateTeamMutation,
  useUpdateTeamStatusMutation,
} from '@/lib/api/services/teams.hooks';
import {teamsService, type Team} from '@/lib/api/services/teams.service';
import {queryKeys} from '@/lib/api/types';
import {Button} from '@/components/ui/button';
import {useToast} from '@/hooks/use-toast';
import {RiLinkedinFill} from 'react-icons/ri';
import {formatExternalUrl} from '@/lib/utils';
import {
  TEAM_DEPARTMENTS,
  formatTeamName,
  formatTeamPosition,
  getDepartmentLabel,
  getTeamInitials,
  normalizeDept,
  normalizeTeamImageUrl,
} from '@/components/team/team-utils';
import {
  extractApiErrorMessage,
  normalizeLinkedInInput,
  prepareTeamImage,
} from '@/components/team/team-image-utils';

const PAGE_SIZE = 24;

type StatusFilter = 'all' | 'pending' | 'approved';

interface MemberFormState {
  first_name: string;
  last_name: string;
  phone: string;
  email: string;
  linkedin_url: string;
  department: string;
  position: string;
  description: string;
}

const EMPTY_FORM: MemberFormState = {
  first_name: '',
  last_name: '',
  phone: '',
  email: '',
  linkedin_url: '',
  department: 'engineering',
  position: '',
  description: '',
};

const TeamsPage = () => {
  const {toast} = useToast();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [copiedLink, setCopiedLink] = useState(false);

  // Per-card quick status loading state & bulk approve state
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [bulkApproving, setBulkApproving] = useState(false);

  // Modal states
  const [viewTeam, setViewTeam] = useState<Team | null>(null);
  const [editTeam, setEditTeam] = useState<Team | null>(null);
  const [deleteTeam, setDeleteTeam] = useState<Team | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);

  // Add form state
  const [addForm, setAddForm] = useState<MemberFormState>(EMPTY_FORM);
  const [addImage, setAddImage] = useState<File | null>(null);
  const [addImagePreview, setAddImagePreview] = useState<string>('');
  const [addImageProcessing, setAddImageProcessing] = useState(false);
  const [autoApproveOnCreate, setAutoApproveOnCreate] = useState(true);
  const [isCreating, setIsCreating] = useState(false);

  // Edit form state
  const [editForm, setEditForm] = useState<MemberFormState>(EMPTY_FORM);
  const [editImage, setEditImage] = useState<File | null>(null);
  const [editImagePreview, setEditImagePreview] = useState<string>('');
  const [editImageProcessing, setEditImageProcessing] = useState(false);

  // Build query params based on active tab
  const getQueryParams = () => {
    const params: {
      page: number;
      size: number;
      approved?: boolean;
    } = {
      page,
      size: PAGE_SIZE,
    };

    if (statusFilter === 'approved') {
      params.approved = true;
    } else if (statusFilter === 'pending') {
      params.approved = false;
    }

    return params;
  };

  const {data, isLoading, isError} = useAdminTeamsQuery(getQueryParams());
  // Lightweight count queries so tab badges always stay accurate
  const {data: pendingCountData} = useAdminTeamsQuery({
    page: 1,
    size: 1,
    approved: false,
  });
  const {data: approvedCountData} = useAdminTeamsQuery({
    page: 1,
    size: 1,
    approved: true,
  });

  const rawTeams: Team[] = data?.data.docs ?? [];
  const totalPages = data?.data.total_pages ?? 1;
  const totalDocs = data?.data.total_docs ?? 0;

  const pendingCount = pendingCountData?.data.total_docs ?? 0;
  const approvedCount = approvedCountData?.data.total_docs ?? 0;
  const allCount = pendingCount + approvedCount;

  const createMutation = useCreateTeamMutation();
  const deleteMutation = useDeleteTeamMutation();
  const updateMutation = useUpdateTeamMutation();
  const statusMutation = useUpdateTeamStatusMutation();

  const statusTabs = [
    {id: 'all' as const, label: 'All Members', icon: Users, count: allCount},
    {
      id: 'pending' as const,
      label: 'Pending Review',
      icon: Clock,
      count: pendingCount,
    },
    {
      id: 'approved' as const,
      label: 'Approved',
      icon: CheckCircle,
      count: approvedCount,
    },
  ];

  // Guard-filter by status + search + normalized department
  const filteredTeams = rawTeams.filter((member) => {
    if (statusFilter === 'pending' && member.approved) return false;
    if (statusFilter === 'approved' && !member.approved) return false;

    const q = searchQuery.trim().toLowerCase();
    const fullName = `${member.first_name ?? ''} ${member.last_name ?? ''}`.toLowerCase();
    const matchesSearch =
      !q ||
      fullName.includes(q) ||
      (member.position ?? '').toLowerCase().includes(q) ||
      getDepartmentLabel(member.department).toLowerCase().includes(q);

    const matchesDepartment =
      selectedDepartment === 'all' ||
      normalizeDept(member.department) === selectedDepartment;

    return matchesSearch && matchesDepartment;
  });

  const pendingInView = filteredTeams.filter((m) => !m.approved);

  const handleCopyFormLink = async () => {
    const url =
      typeof window !== 'undefined'
        ? `${window.location.origin}/team-form`
        : 'https://www.localbuka.com/team-form';
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      toast({
        title: 'Team form link copied',
        description: url,
        variant: 'success',
      });
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      toast({
        title: 'Copy failed',
        description: `Share this link manually: ${url}`,
        variant: 'destructive',
      });
    }
  };

  // One-click approve / unapprove (no extra confirmation modal friction)
  const handleQuickStatusToggle = (member: Team, approved: boolean) => {
    setProcessingId(member.id);
    statusMutation.mutate(
      {id: member.id, approved},
      {
        onSuccess: () => {
          const name = formatTeamName(member.first_name, member.last_name);
          toast({
            title: approved ? 'Member approved & live' : 'Moved to pending',
            description: approved
              ? `${name} is now visible on the public Meet the Team page.`
              : `${name} has been hidden from the public team page.`,
            variant: 'success',
          });
          if (viewTeam?.id === member.id) {
            setViewTeam({...viewTeam, approved});
          }
          setProcessingId(null);
        },
        onError: (err) => {
          toast({
            title: 'Status update failed',
            description: extractApiErrorMessage(
              err,
              'Could not update team member status. Please try again.'
            ),
            variant: 'destructive',
          });
          setProcessingId(null);
        },
      }
    );
  };

  // Bulk approve all visible pending members in one click
  const handleBulkApprove = async () => {
    if (pendingInView.length === 0 || bulkApproving) return;
    setBulkApproving(true);
    let succeeded = 0;
    let failed = 0;

    for (const member of pendingInView) {
      try {
        await teamsService.updateStatus(member.id, true);
        succeeded += 1;
      } catch {
        failed += 1;
      }
    }

    await queryClient.invalidateQueries({queryKey: queryKeys.teams.all});
    setBulkApproving(false);

    if (succeeded > 0) {
      toast({
        title: `Approved ${succeeded} team ${succeeded === 1 ? 'member' : 'members'}`,
        description:
          failed > 0
            ? `${succeeded} approved, ${failed} could not be updated.`
            : 'All pending submissions are now live on the public team page.',
        variant: 'success',
      });
    } else {
      toast({
        title: 'Bulk approval failed',
        description: 'Could not approve pending members. Please try again.',
        variant: 'destructive',
      });
    }
  };

  // Flexible photo handler for Add modal (any aspect ratio, auto-optimized)
  const handleAddImageChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAddImageProcessing(true);
    try {
      const prepared = await prepareTeamImage(file);
      setAddImage(prepared.file);
      setAddImagePreview(prepared.previewUrl);
    } catch (err) {
      e.target.value = '';
      setAddImage(null);
      setAddImagePreview('');
      toast({
        title: 'Could not use image',
        description:
          err instanceof Error ? err.message : 'Please try another photo.',
        variant: 'destructive',
      });
    } finally {
      setAddImageProcessing(false);
    }
  };

  // Flexible photo handler for Edit modal (any aspect ratio, auto-optimized)
  const handleEditImageChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEditImageProcessing(true);
    try {
      const prepared = await prepareTeamImage(file);
      setEditImage(prepared.file);
      setEditImagePreview(prepared.previewUrl);
    } catch (err) {
      e.target.value = '';
      setEditImage(null);
      setEditImagePreview('');
      toast({
        title: 'Could not use image',
        description:
          err instanceof Error ? err.message : 'Please try another photo.',
        variant: 'destructive',
      });
    } finally {
      setEditImageProcessing(false);
    }
  };

  const handleOpenAdd = () => {
    setAddForm(EMPTY_FORM);
    setAddImage(null);
    setAddImagePreview('');
    setAutoApproveOnCreate(true);
    setShowAddModal(true);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addForm.first_name.trim() || !addForm.last_name.trim() || !addForm.position.trim()) {
      toast({
        title: 'Missing required info',
        description: 'Please enter first name, last name, and position.',
        variant: 'destructive',
      });
      return;
    }

    setIsCreating(true);
    try {
      const formData = new FormData();
      formData.append('first_name', addForm.first_name.trim());
      formData.append('last_name', addForm.last_name.trim());
      formData.append('department', addForm.department || 'engineering');
      formData.append('position', addForm.position.trim());
      formData.append('phone', addForm.phone.trim() || 'N/A');
      if (addForm.email.trim()) {
        formData.append('email', addForm.email.trim());
      }
      const normalizedLinkedIn = normalizeLinkedInInput(addForm.linkedin_url);
      if (normalizedLinkedIn) {
        formData.append('linkedin_url', normalizedLinkedIn);
      }
      formData.append(
        'description',
        addForm.description.trim() || `${addForm.position.trim()} at LocalBuka`
      );
      if (addImage) {
        formData.append('image', addImage);
      }

      const created = await createMutation.mutateAsync(formData);
      const createdId = created?.data?.id;

      let approvedNow = false;
      if (autoApproveOnCreate && createdId) {
        try {
          await teamsService.updateStatus(createdId, true);
          approvedNow = true;
        } catch {
          // Created successfully, approval can be retried with 1 click
        }
      }

      await queryClient.invalidateQueries({queryKey: queryKeys.teams.all});

      const fullName = formatTeamName(addForm.first_name, addForm.last_name);
      toast({
        title: approvedNow ? 'Team member added & published' : 'Team member added',
        description: approvedNow
          ? `${fullName} is now live on the Meet the Team page.`
          : `${fullName} was added to Pending Review.`,
        variant: 'success',
      });
      setShowAddModal(false);
    } catch (err) {
      toast({
        title: 'Could not add team member',
        description: extractApiErrorMessage(
          err,
          'Please check the fields and try again.'
        ),
        variant: 'destructive',
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleOpenEdit = (member: Team) => {
    setEditTeam(member);
    const normalizedDept = normalizeDept(member.department);
    const knownDept = TEAM_DEPARTMENTS.some((d) => d.key === normalizedDept)
      ? normalizedDept
      : 'engineering';

    setEditForm({
      first_name: member.first_name ?? '',
      last_name: member.last_name ?? '',
      phone: member.phone ?? '',
      email: member.email ?? '',
      linkedin_url: member.linkedin_url ?? '',
      department: knownDept,
      position: member.position ?? '',
      description: member.description ?? '',
    });
    setEditImage(null);
    setEditImagePreview('');
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTeam) return;

    const formData = new FormData();
    formData.append('first_name', editForm.first_name.trim());
    formData.append('last_name', editForm.last_name.trim());
    formData.append('phone', editForm.phone.trim());
    if (editForm.email.trim()) {
      formData.append('email', editForm.email.trim());
    }
    formData.append(
      'linkedin_url',
      normalizeLinkedInInput(editForm.linkedin_url)
    );
    formData.append('department', editForm.department);
    formData.append('position', editForm.position.trim());
    formData.append('description', editForm.description.trim());
    if (editImage) {
      formData.append('image', editImage);
    }

    updateMutation.mutate(
      {id: editTeam.id, data: formData},
      {
        onSuccess: () => {
          toast({
            title: 'Team member updated',
            description: 'Changes have been saved.',
            variant: 'success',
          });
          setEditTeam(null);
        },
        onError: (err) => {
          toast({
            title: 'Update failed',
            description: extractApiErrorMessage(
              err,
              'Could not update team member. Please try again.'
            ),
            variant: 'destructive',
          });
        },
      }
    );
  };

  const handleDelete = () => {
    if (!deleteTeam) return;

    deleteMutation.mutate(deleteTeam.id, {
      onSuccess: () => {
        toast({
          title: 'Team member deleted',
          description: `${formatTeamName(
            deleteTeam.first_name,
            deleteTeam.last_name
          )} has been removed.`,
          variant: 'success',
        });
        setDeleteTeam(null);
      },
      onError: (err) => {
        toast({
          title: 'Delete failed',
          description: extractApiErrorMessage(
            err,
            'Could not delete team member. Please try again.'
          ),
          variant: 'destructive',
        });
      },
    });
  };

  if (isLoading) {
    return (
      <div className='flex items-center justify-center min-h-[60vh]'>
        <div className='text-center'>
          <Loader2 className='w-10 h-10 animate-spin text-primary mx-auto mb-3' />
          <p className='text-muted-foreground text-sm'>Loading team members...</p>
        </div>
      </div>
    );
  }

  return (
    <div className='space-y-6'>
      {/* Header */}
      <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
        <div>
          <h1 className='text-2xl sm:text-3xl font-bold text-foreground mb-1'>
            Team Members
          </h1>
          <p className='text-sm text-muted-foreground'>
            Add members directly, upload any headshot photo, and approve in one click.
          </p>
        </div>

        <div className='flex flex-wrap items-center gap-2'>
          <Button
            variant='outline'
            size='sm'
            onClick={handleCopyFormLink}
            className='flex items-center gap-1.5'>
            {copiedLink ? (
              <Check className='w-4 h-4 text-green-600' />
            ) : (
              <Link2 className='w-4 h-4' />
            )}
            {copiedLink ? 'Copied Link' : 'Copy Form Link'}
          </Button>

          {pendingInView.length > 0 && (
            <Button
              size='sm'
              onClick={handleBulkApprove}
              disabled={bulkApproving}
              className='flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white'>
              {bulkApproving ? (
                <Loader2 className='w-4 h-4 animate-spin' />
              ) : (
                <CheckCheck className='w-4 h-4' />
              )}
              Approve All ({pendingInView.length})
            </Button>
          )}

          <Button
            size='sm'
            onClick={handleOpenAdd}
            className='flex items-center gap-1.5 bg-primary hover:bg-primary/90 text-white'>
            <Plus className='w-4 h-4' />
            Add Team Member
          </Button>
        </div>
      </div>

      {/* Status Tabs */}
      <div className='bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-2 flex flex-wrap items-center justify-between gap-2'>
        <div className='flex flex-wrap gap-2'>
          {statusTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type='button'
                onClick={() => {
                  setStatusFilter(tab.id);
                  setPage(1);
                }}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-muted-foreground hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}>
                <Icon className='w-4 h-4' />
                <span>{tab.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : tab.id === 'pending' && tab.count > 0
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                      : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                  }`}>
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <span className='text-xs text-muted-foreground px-2'>
          Showing {filteredTeams.length} of {totalDocs}
        </span>
      </div>

      {/* Search & Department Filter */}
      <div className='bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4'>
        <div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
          <div className='relative'>
            <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground' />
            <input
              type='text'
              placeholder='Search by name, role, or department...'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className='w-full pl-9 pr-4 py-2 text-sm border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-foreground focus:ring-2 focus:ring-primary focus:border-transparent'
            />
          </div>

          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className='px-3 py-2 text-sm border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-foreground focus:ring-2 focus:ring-primary focus:border-transparent'>
            <option value='all'>All Departments</option>
            {TEAM_DEPARTMENTS.map((dept) => (
              <option key={dept.key} value={dept.key}>
                {dept.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Error Message */}
      {isError && (
        <div className='bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-4 py-3 rounded-lg text-sm'>
          Failed to load team members. Please refresh and try again.
        </div>
      )}

      {/* Teams Grid */}
      {filteredTeams.length === 0 ? (
        <div className='bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-12 text-center'>
          <Users className='w-12 h-12 text-muted-foreground mx-auto mb-3' />
          <h3 className='text-lg font-semibold text-foreground mb-1'>
            No team members found
          </h3>
          <p className='text-sm text-muted-foreground mb-5'>
            {searchQuery || selectedDepartment !== 'all'
              ? 'Try clearing your search or department filter.'
              : statusFilter === 'pending'
              ? 'No pending submissions waiting for review.'
              : statusFilter === 'approved'
              ? 'No approved team members yet.'
              : 'Get started by adding your first team member.'}
          </p>
          <Button
            onClick={handleOpenAdd}
            className='bg-primary hover:bg-primary/90 text-white'>
            <Plus className='w-4 h-4 mr-1.5' />
            Add Team Member
          </Button>
        </div>
      ) : (
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-5'>
          {filteredTeams.map((member) => {
            const fullName = formatTeamName(member.first_name, member.last_name);
            const position = formatTeamPosition(member.position);
            const deptLabel = getDepartmentLabel(member.department);
            const imageUrl = normalizeTeamImageUrl(member.image_url);
            const isUpdatingThis = processingId === member.id;

            return (
              <div
                key={member.id}
                className={`bg-white dark:bg-gray-900 border rounded-xl p-5 hover:shadow-md transition-all ${
                  member.approved
                    ? 'border-gray-200 dark:border-gray-800'
                    : 'border-amber-300 dark:border-amber-700/80'
                }`}>
                {/* Top Status Bar */}
                <div className='flex items-center justify-between gap-2 mb-4'>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                      member.approved
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                        : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                    }`}>
                    {member.approved ? (
                      <>
                        <CheckCircle className='w-3.5 h-3.5' />
                        Approved (Live)
                      </>
                    ) : (
                      <>
                        <Clock className='w-3.5 h-3.5' />
                        Pending Review
                      </>
                    )}
                  </span>

                  <span className='inline-flex items-center gap-1 px-2.5 py-0.5 bg-primary/10 text-primary rounded-full text-xs font-medium'>
                    <Briefcase className='w-3 h-3' />
                    {deptLabel}
                  </span>
                </div>

                {/* Member Body */}
                <div className='flex gap-4'>
                  <div className='shrink-0'>
                    {imageUrl ? (
                      <Image
                        src={imageUrl}
                        alt={fullName}
                        width={80}
                        height={96}
                        className='rounded-lg object-cover object-top w-20 h-24 cursor-zoom-in border border-gray-200 dark:border-gray-700'
                        onClick={() => setFullscreenImage(imageUrl)}
                      />
                    ) : (
                      <div className='w-20 h-24 bg-linear-to-br from-primary to-primary/60 rounded-lg flex items-center justify-center'>
                        <span className='text-xl font-bold text-white uppercase'>
                          {getTeamInitials(member.first_name, member.last_name)}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className='flex-1 min-w-0'>
                    <h3 className='text-lg font-bold text-foreground truncate'>
                      {fullName}
                    </h3>
                    <p className='text-sm text-muted-foreground mb-2 truncate'>
                      {position || 'No role specified'}
                    </p>

                    <div className='space-y-1 text-xs text-muted-foreground'>
                      {member.phone && member.phone !== 'N/A' && (
                        <div className='flex items-center gap-1.5'>
                          <Phone className='w-3.5 h-3.5 shrink-0' />
                          <span className='truncate'>{member.phone}</span>
                        </div>
                      )}
                      {member.linkedin_url && (
                        <div className='flex items-center gap-1.5'>
                          <RiLinkedinFill className='w-3.5 h-3.5 text-blue-500 shrink-0' />
                          <a
                            href={formatExternalUrl(member.linkedin_url)}
                            target='_blank'
                            rel='noopener noreferrer'
                            className='text-blue-600 hover:underline truncate'>
                            LinkedIn Profile
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action Bar — prominent one-click Approve/Unapprove */}
                <div className='flex flex-wrap items-center justify-between gap-2 mt-4 pt-4 border-t border-gray-100 dark:border-gray-800'>
                  <div className='flex items-center gap-2'>
                    {!member.approved ? (
                      <Button
                        size='sm'
                        disabled={isUpdatingThis}
                        onClick={() => handleQuickStatusToggle(member, true)}
                        className='bg-green-600 hover:bg-green-700 text-white h-8 px-3 text-xs'>
                        {isUpdatingThis ? (
                          <Loader2 className='w-3.5 h-3.5 mr-1 animate-spin' />
                        ) : (
                          <UserCheck className='w-3.5 h-3.5 mr-1' />
                        )}
                        Approve Now
                      </Button>
                    ) : (
                      <Button
                        variant='outline'
                        size='sm'
                        disabled={isUpdatingThis}
                        onClick={() => handleQuickStatusToggle(member, false)}
                        className='text-amber-700 border-amber-300 hover:bg-amber-50 dark:text-amber-400 dark:border-amber-700 dark:hover:bg-amber-900/20 h-8 px-3 text-xs'>
                        {isUpdatingThis ? (
                          <Loader2 className='w-3.5 h-3.5 mr-1 animate-spin' />
                        ) : (
                          <UserX className='w-3.5 h-3.5 mr-1' />
                        )}
                        Unapprove
                      </Button>
                    )}
                  </div>

                  <div className='flex items-center gap-1.5'>
                    <Button
                      variant='outline'
                      size='sm'
                      onClick={() => setViewTeam(member)}
                      className='h-8 px-2.5 text-xs'>
                      <Eye className='w-3.5 h-3.5 mr-1' />
                      View
                    </Button>
                    <Button
                      variant='outline'
                      size='sm'
                      onClick={() => handleOpenEdit(member)}
                      className='h-8 px-2.5 text-xs'>
                      <Pencil className='w-3.5 h-3.5 mr-1' />
                      Edit
                    </Button>
                    <Button
                      variant='outline'
                      size='sm'
                      onClick={() => setDeleteTeam(member)}
                      className='h-8 px-2.5 text-xs text-red-600 border-red-200 hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-900/20'>
                      <Trash2 className='w-3.5 h-3.5' />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className='flex items-center justify-center gap-2 pt-2'>
          <Button
            variant='outline'
            size='sm'
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}>
            <ChevronLeft className='w-4 h-4' />
            Previous
          </Button>
          <span className='px-4 py-2 text-xs text-muted-foreground'>
            Page {page} of {totalPages}
          </span>
          <Button
            variant='outline'
            size='sm'
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}>
            Next
            <ChevronRight className='w-4 h-4' />
          </Button>
        </div>
      )}

      {/* Add Team Member Modal */}
      {showAddModal && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4'>
          <div className='bg-white dark:bg-gray-900 rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto'>
            <form onSubmit={handleAddSubmit} className='p-6 space-y-4'>
              <div className='flex items-center justify-between'>
                <div>
                  <h2 className='text-lg font-bold'>Add Team Member</h2>
                  <p className='text-xs text-muted-foreground'>
                    Upload any normal photo — it auto-fits cleanly on the team page.
                  </p>
                </div>
                <button
                  type='button'
                  onClick={() => setShowAddModal(false)}
                  className='p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg'>
                  <X className='w-5 h-5' />
                </button>
              </div>

              {/* Photo Upload + Live Preview */}
              <div className='flex items-center gap-4 p-3 rounded-xl border border-dashed border-gray-300 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-800/40'>
                <div className='w-16 h-20 rounded-lg overflow-hidden bg-gray-200 dark:bg-gray-700 shrink-0 flex items-center justify-center'>
                  {addImagePreview ? (
                    <Image
                      src={addImagePreview}
                      alt='Preview'
                      width={64}
                      height={80}
                      className='w-full h-full object-cover object-top'
                    />
                  ) : (
                    <Upload className='w-5 h-5 text-muted-foreground' />
                  )}
                </div>
                <div className='flex-1 min-w-0'>
                  <label className='block text-xs font-medium mb-1'>
                    Profile Photo{' '}
                    <span className='text-muted-foreground'>
                      (Portrait/square JPG, PNG, or WebP · min 300×300px · max 10MB)
                    </span>
                  </label>
                  <input
                    type='file'
                    accept='image/jpeg,image/png,image/webp'
                    onChange={handleAddImageChange}
                    className='w-full text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-primary file:text-white hover:file:bg-primary/90'
                  />
                  {addImageProcessing && (
                    <p className='text-xs text-primary mt-1'>Optimizing photo...</p>
                  )}
                </div>
              </div>

              {/* Core Required Fields */}
              <div className='grid grid-cols-2 gap-3'>
                <div>
                  <label className='block text-xs font-medium mb-1'>
                    First Name <span className='text-red-500'>*</span>
                  </label>
                  <input
                    type='text'
                    required
                    value={addForm.first_name}
                    onChange={(e) =>
                      setAddForm({...addForm, first_name: e.target.value})
                    }
                    placeholder='Ada'
                    className='w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700'
                  />
                </div>
                <div>
                  <label className='block text-xs font-medium mb-1'>
                    Last Name <span className='text-red-500'>*</span>
                  </label>
                  <input
                    type='text'
                    required
                    value={addForm.last_name}
                    onChange={(e) =>
                      setAddForm({...addForm, last_name: e.target.value})
                    }
                    placeholder='Okafor'
                    className='w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700'
                  />
                </div>
              </div>

              <div className='grid grid-cols-2 gap-3'>
                <div>
                  <label className='block text-xs font-medium mb-1'>
                    Department <span className='text-red-500'>*</span>
                  </label>
                  <select
                    required
                    value={addForm.department}
                    onChange={(e) =>
                      setAddForm({...addForm, department: e.target.value})
                    }
                    className='w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700'>
                    {TEAM_DEPARTMENTS.map((dept) => (
                      <option key={dept.key} value={dept.key}>
                        {dept.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className='block text-xs font-medium mb-1'>
                    Role / Position <span className='text-red-500'>*</span>
                  </label>
                  <input
                    type='text'
                    required
                    value={addForm.position}
                    onChange={(e) =>
                      setAddForm({...addForm, position: e.target.value})
                    }
                    placeholder='Product Designer'
                    className='w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700'
                  />
                </div>
              </div>

              {/* Optional Fields */}
              <div className='pt-2 border-t border-gray-100 dark:border-gray-800 space-y-3'>
                <p className='text-xs font-medium text-muted-foreground'>
                  Optional Details
                </p>

                <div className='grid grid-cols-2 gap-3'>
                  <div>
                    <label className='block text-xs font-medium mb-1'>
                      LinkedIn URL
                    </label>
                    <input
                      type='text'
                      value={addForm.linkedin_url}
                      onChange={(e) =>
                        setAddForm({...addForm, linkedin_url: e.target.value})
                      }
                      placeholder='linkedin.com/in/username'
                      className='w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700'
                    />
                  </div>
                  <div>
                    <label className='block text-xs font-medium mb-1'>
                      Phone Number
                    </label>
                    <input
                      type='tel'
                      value={addForm.phone}
                      onChange={(e) =>
                        setAddForm({...addForm, phone: e.target.value})
                      }
                      placeholder='+234 800 000 0000'
                      className='w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700'
                    />
                  </div>
                </div>

                <div>
                  <label className='block text-xs font-medium mb-1'>
                    Short Bio
                  </label>
                  <textarea
                    rows={2}
                    value={addForm.description}
                    onChange={(e) =>
                      setAddForm({...addForm, description: e.target.value})
                    }
                    placeholder='Brief note about their role (optional)...'
                    className='w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 resize-none'
                  />
                </div>
              </div>

              {/* Instant Approve Toggle */}
              <label className='flex items-center gap-2.5 p-3 rounded-lg bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900 cursor-pointer'>
                <input
                  type='checkbox'
                  checked={autoApproveOnCreate}
                  onChange={(e) => setAutoApproveOnCreate(e.target.checked)}
                  className='w-4 h-4 accent-green-600 rounded'
                />
                <span className='text-xs font-medium text-green-900 dark:text-green-200'>
                  Approve &amp; publish immediately to the public Meet the Team page
                </span>
              </label>

              <div className='flex gap-3 pt-2'>
                <Button
                  type='button'
                  variant='outline'
                  className='flex-1'
                  onClick={() => setShowAddModal(false)}>
                  Cancel
                </Button>
                <Button
                  type='submit'
                  className='flex-1 bg-primary hover:bg-primary/90 text-white'
                  disabled={isCreating || addImageProcessing}>
                  {isCreating ? (
                    <>
                      <Loader2 className='w-4 h-4 mr-1.5 animate-spin' />
                      Saving...
                    </>
                  ) : autoApproveOnCreate ? (
                    'Add & Publish'
                  ) : (
                    'Add to Pending'
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Modal */}
      {viewTeam && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4'>
          <div className='bg-white dark:bg-gray-900 rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto'>
            <div className='p-6'>
              <div className='flex items-center justify-between mb-4'>
                <h2 className='text-lg font-bold'>Team Member Details</h2>
                <button
                  type='button'
                  onClick={() => setViewTeam(null)}
                  className='p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg'>
                  <X className='w-5 h-5' />
                </button>
              </div>

              <div className='flex flex-col items-center mb-5'>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium mb-3 ${
                    viewTeam.approved
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                      : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                  }`}>
                  {viewTeam.approved ? (
                    <>
                      <CheckCircle className='w-3.5 h-3.5' />
                      Approved
                    </>
                  ) : (
                    <>
                      <Clock className='w-3.5 h-3.5' />
                      Pending Review
                    </>
                  )}
                </span>

                {normalizeTeamImageUrl(viewTeam.image_url) ? (
                  <Image
                    src={normalizeTeamImageUrl(viewTeam.image_url)}
                    alt={formatTeamName(viewTeam.first_name, viewTeam.last_name)}
                    width={120}
                    height={140}
                    className='rounded-xl object-cover object-top w-28 h-32 cursor-zoom-in'
                    onClick={() =>
                      setFullscreenImage(normalizeTeamImageUrl(viewTeam.image_url))
                    }
                  />
                ) : (
                  <div className='w-28 h-28 bg-linear-to-br from-primary to-primary/60 rounded-full flex items-center justify-center'>
                    <span className='text-3xl font-bold text-white uppercase'>
                      {getTeamInitials(viewTeam.first_name, viewTeam.last_name)}
                    </span>
                  </div>
                )}

                <h3 className='text-xl font-bold mt-3'>
                  {formatTeamName(viewTeam.first_name, viewTeam.last_name)}
                </h3>
                <p className='text-primary text-sm font-medium'>
                  {formatTeamPosition(viewTeam.position)}
                </p>
                <span className='mt-1.5 px-3 py-0.5 bg-primary/10 text-primary rounded-full text-xs'>
                  {getDepartmentLabel(viewTeam.department)}
                </span>
              </div>

              <div className='space-y-2.5 text-sm'>
                {viewTeam.phone && viewTeam.phone !== 'N/A' && (
                  <div className='flex items-center gap-2.5'>
                    <Phone className='w-4 h-4 text-muted-foreground' />
                    <span>{viewTeam.phone}</span>
                  </div>
                )}
                {viewTeam.email && (
                  <div className='flex items-center gap-2.5'>
                    <Mail className='w-4 h-4 text-muted-foreground' />
                    <span>{viewTeam.email}</span>
                  </div>
                )}
                {viewTeam.linkedin_url && (
                  <div className='flex items-center gap-2.5'>
                    <RiLinkedinFill className='w-4 h-4 text-blue-500' />
                    <a
                      href={formatExternalUrl(viewTeam.linkedin_url)}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='text-blue-600 hover:underline break-all'>
                      {viewTeam.linkedin_url}
                    </a>
                  </div>
                )}
                {viewTeam.description && (
                  <div className='pt-3 border-t border-gray-100 dark:border-gray-800 flex items-start gap-2.5'>
                    <FileText className='w-4 h-4 text-muted-foreground mt-0.5 shrink-0' />
                    <p className='text-muted-foreground'>{viewTeam.description}</p>
                  </div>
                )}
              </div>

              <div className='flex gap-3 mt-6'>
                <Button
                  variant='outline'
                  className='flex-1'
                  onClick={() => setViewTeam(null)}>
                  Close
                </Button>
                {!viewTeam.approved ? (
                  <Button
                    className='flex-1 bg-green-600 hover:bg-green-700 text-white'
                    disabled={processingId === viewTeam.id}
                    onClick={() => handleQuickStatusToggle(viewTeam, true)}>
                    <UserCheck className='w-4 h-4 mr-1.5' />
                    Approve Now
                  </Button>
                ) : (
                  <Button
                    variant='outline'
                    className='flex-1 text-amber-600 border-amber-300 hover:bg-amber-50 dark:border-amber-700 dark:hover:bg-amber-900/20'
                    disabled={processingId === viewTeam.id}
                    onClick={() => handleQuickStatusToggle(viewTeam, false)}>
                    <UserX className='w-4 h-4 mr-1.5' />
                    Move to Pending
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editTeam && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4'>
          <div className='bg-white dark:bg-gray-900 rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto'>
            <form onSubmit={handleEditSubmit} className='p-6 space-y-4'>
              <div className='flex items-center justify-between'>
                <h2 className='text-lg font-bold'>Edit Team Member</h2>
                <button
                  type='button'
                  onClick={() => setEditTeam(null)}
                  className='p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg'>
                  <X className='w-5 h-5' />
                </button>
              </div>

              <div className='grid grid-cols-2 gap-3'>
                <div>
                  <label className='block text-xs font-medium mb-1'>
                    First Name
                  </label>
                  <input
                    type='text'
                    required
                    value={editForm.first_name}
                    onChange={(e) =>
                      setEditForm({...editForm, first_name: e.target.value})
                    }
                    className='w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700'
                  />
                </div>
                <div>
                  <label className='block text-xs font-medium mb-1'>
                    Last Name
                  </label>
                  <input
                    type='text'
                    required
                    value={editForm.last_name}
                    onChange={(e) =>
                      setEditForm({...editForm, last_name: e.target.value})
                    }
                    className='w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700'
                  />
                </div>
              </div>

              <div className='grid grid-cols-2 gap-3'>
                <div>
                  <label className='block text-xs font-medium mb-1'>
                    Department
                  </label>
                  <select
                    value={editForm.department}
                    onChange={(e) =>
                      setEditForm({...editForm, department: e.target.value})
                    }
                    className='w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700'>
                    {TEAM_DEPARTMENTS.map((dept) => (
                      <option key={dept.key} value={dept.key}>
                        {dept.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className='block text-xs font-medium mb-1'>
                    Position
                  </label>
                  <input
                    type='text'
                    required
                    value={editForm.position}
                    onChange={(e) =>
                      setEditForm({...editForm, position: e.target.value})
                    }
                    className='w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700'
                  />
                </div>
              </div>

              <div className='grid grid-cols-2 gap-3'>
                <div>
                  <label className='block text-xs font-medium mb-1'>Phone</label>
                  <input
                    type='tel'
                    value={editForm.phone}
                    onChange={(e) =>
                      setEditForm({...editForm, phone: e.target.value})
                    }
                    className='w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700'
                  />
                </div>
                <div>
                  <label className='block text-xs font-medium mb-1'>
                    LinkedIn URL
                  </label>
                  <input
                    type='text'
                    value={editForm.linkedin_url}
                    onChange={(e) =>
                      setEditForm({...editForm, linkedin_url: e.target.value})
                    }
                    placeholder='linkedin.com/in/username'
                    className='w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700'
                  />
                </div>
              </div>

              <div>
                <label className='block text-xs font-medium mb-1'>Bio</label>
                <textarea
                  value={editForm.description}
                  onChange={(e) =>
                    setEditForm({...editForm, description: e.target.value})
                  }
                  rows={3}
                  className='w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 resize-none'
                />
              </div>

              <div>
                <label className='block text-xs font-medium mb-1'>
                  Replace Photo{' '}
                  <span className='text-muted-foreground'>
                    (optional — portrait/square JPG, PNG, or WebP · min 300×300px)
                  </span>
                </label>
                <input
                  type='file'
                  accept='image/jpeg,image/png,image/webp'
                  onChange={handleEditImageChange}
                  className='w-full px-3 py-2 text-xs border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700'
                />
                {editImageProcessing && (
                  <p className='text-xs text-primary mt-1'>Optimizing photo...</p>
                )}
                {editImagePreview && (
                  <div className='mt-2'>
                    <Image
                      src={editImagePreview}
                      alt='Preview'
                      width={72}
                      height={90}
                      className='w-18 h-22 rounded-lg object-cover object-top border border-gray-300 dark:border-gray-700'
                    />
                  </div>
                )}
              </div>

              <div className='flex gap-3 pt-2'>
                <Button
                  type='button'
                  variant='outline'
                  className='flex-1'
                  onClick={() => setEditTeam(null)}>
                  Cancel
                </Button>
                <Button
                  type='submit'
                  className='flex-1'
                  disabled={updateMutation.isPending || editImageProcessing}>
                  {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTeam && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4'>
          <div className='bg-white dark:bg-gray-900 rounded-2xl shadow-xl max-w-md w-full'>
            <div className='p-6'>
              <div className='flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-red-100 dark:bg-red-900/30 rounded-full'>
                <Trash2 className='w-6 h-6 text-red-600' />
              </div>
              <h2 className='text-lg font-bold text-center mb-2'>
                Delete Team Member
              </h2>
              <p className='text-sm text-center text-muted-foreground mb-6'>
                Are you sure you want to permanently remove{' '}
                <span className='font-semibold text-foreground'>
                  {formatTeamName(deleteTeam.first_name, deleteTeam.last_name)}
                </span>
                ? This action cannot be undone.
              </p>

              <div className='flex gap-3'>
                <Button
                  variant='outline'
                  className='flex-1'
                  onClick={() => setDeleteTeam(null)}>
                  Cancel
                </Button>
                <Button
                  className='flex-1 bg-red-600 hover:bg-red-700 text-white'
                  onClick={handleDelete}
                  disabled={deleteMutation.isPending}>
                  {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Image Overlay */}
      {fullscreenImage && (
        <div
          className='fixed inset-0 z-100 flex items-center justify-center bg-black/90 backdrop-blur-md cursor-zoom-out p-4 md:p-10'
          onClick={() => setFullscreenImage(null)}>
          <button
            type='button'
            onClick={() => setFullscreenImage(null)}
            className='absolute top-6 right-6 p-2 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition-all z-101'>
            <X className='w-8 h-8' />
          </button>

          <div className='relative w-full h-full flex items-center justify-center overflow-hidden'>
            <Image
              src={fullscreenImage}
              alt='Fullscreen View'
              fill
              className='object-contain'
              priority
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamsPage;
