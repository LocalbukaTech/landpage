import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ambassadorshipService,
  type AmbassadorApplicationStatus,
  type AmbassadorApplicationsQuery,
} from './ambassadorship.service';

export const ambassadorQueryKeys = {
  all: ['ambassador-applications'] as const,
  list: (params?: AmbassadorApplicationsQuery) =>
    ['ambassador-applications', 'list', params] as const,
};

export function useAdminAmbassadorApplicationsQuery(params?: AmbassadorApplicationsQuery) {
  return useQuery({
    queryKey: ambassadorQueryKeys.list(params),
    queryFn: () => ambassadorshipService.listAdmin(params),
  });
}

export function useUpdateAmbassadorStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      ...body
    }: {
      id: string;
      status: AmbassadorApplicationStatus;
      review_note?: string;
      notify_applicant?: boolean;
    }) => ambassadorshipService.updateStatus(id, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ambassadorQueryKeys.all });
    },
  });
}
