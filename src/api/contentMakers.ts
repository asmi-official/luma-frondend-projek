import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/axios'
import type { MarketingContent } from '../pages/pemasaran/types'
import { MARKETING_CONTENT_QUERY_KEY } from './marketingContents'

type ApiResponse<T> = { status: string; message: string; data: T }

/** An AI of the Owner that is allowed to make content through Luma MCP */
export type ContentMaker = {
  id: string
  name: string
  /** Luma can start it by itself; otherwise the Owner types the command in its chat */
  has_callback: boolean
}

export function useContentMakers() {
  return useQuery({
    queryKey: ['content-makers'],
    queryFn: async () => (await api.get<ApiResponse<ContentMaker[]>>('/marketing-contents/makers')).data.data,
  })
}

/** What to paste into any AI, and the pictures to attach to it */
export type ManualBrief = { prompt: string; attachments: { name: string; url: string }[] }

export function useManualBrief(contentId: string) {
  return useQuery({
    queryKey: ['manual-brief', contentId],
    queryFn: async () => (await api.get<ApiResponse<ManualBrief>>(`/marketing-contents/${contentId}/brief`)).data.data,
  })
}

async function submitManualContent({ id, images, caption }: { id: string; images: File[]; caption: string }) {
  const formData = new FormData()
  formData.append('caption', caption)
  for (const image of images) formData.append('images', image)
  // up to 50 MB from a phone connection
  return (await api.post<ApiResponse<MarketingContent>>(`/marketing-contents/${id}/result`, formData, { timeout: 300000 })).data
}

export function useSubmitManualContent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: submitManualContent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MARKETING_CONTENT_QUERY_KEY })
      queryClient.invalidateQueries({ queryKey: ['marketing-publications'] })
    },
  })
}
