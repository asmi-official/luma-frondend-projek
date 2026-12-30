import { useMutation, useQueryClient, type QueryKey } from '@tanstack/react-query'

/** A step that changes more than its own document: everything in `changes` loads again */
export function useChangingMutation<T, R>(changes: QueryKey[], send: (payload: T) => Promise<R>, onSuccess?: (result: R) => void) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: send,
    onSuccess,
    onSettled: () => changes.forEach((queryKey) => void queryClient.invalidateQueries({ queryKey })),
  })
}
