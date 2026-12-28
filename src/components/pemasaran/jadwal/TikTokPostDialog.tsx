import { useState } from 'react'
import { useSaveTikTokSettings, useTikTokCreator } from '../../../api/marketingSchedules'
import { getApiErrorMessage } from '../../../lib/apiError'
import type { MarketingPublication } from '../../../pages/pemasaran/types'
import FormDialog from '../FormDialog'
import TikTokPostFields from './TikTokPostFields'
import { formatDateTime } from './scheduleFormat'
import { initialTikTokValues, tiktokFormProblem, toTikTokOptions } from './tiktokForm'

type TikTokPostDialogProps = { publication: MarketingPublication; onClose: () => void; onSaved: () => void }

function Preview({ content }: { content: NonNullable<MarketingPublication['content']> }) {
  const className = 'mx-auto max-h-56 w-auto rounded-xl border border-[#ebedf1]'
  return content.media_type === 'video' ? (
    <video src={content.result_url ?? ''} poster={content.thumbnail_url ?? undefined} controls playsInline className={className} />
  ) : (
    <img src={content.result_url ?? ''} alt="Pratinjau konten" className={className} />
  )
}

/** The owner sees the post and the account, chooses how it goes out, and agrees. Without this nothing is sent to TikTok */
export default function TikTokPostDialog({ publication, onClose, onSaved }: TikTokPostDialogProps) {
  const creator = useTikTokCreator(publication.id)
  const save = useSaveTikTokSettings()
  const [values, setValues] = useState(() => initialTikTokValues(publication))
  const [showProblem, setShowProblem] = useState(false)

  const { content } = publication
  const problem = creator.data ? tiktokFormProblem(values, content?.duration_sec ?? null, creator.data.max_duration_sec) : null
  const waits = publication.status === 'pending' && new Date(publication.scheduled_at) > new Date()
  const failure = creator.error ?? save.error

  return (
    <FormDialog
      open
      title="Atur Posting TikTok"
      description={waits ? `Diposting ${formatDateTime(publication.scheduled_at)}` : 'Diposting segera setelah kamu setujui'}
      confirmText={waits ? 'Setujui Jadwal' : 'Posting'}
      isLoading={save.isPending}
      isDisabled={!creator.data}
      error={failure ? getApiErrorMessage(failure) : showProblem ? problem : null}
      onSubmit={() => {
        setShowProblem(true)
        if (!problem) save.mutate({ id: publication.id, options: toTikTokOptions(values) }, { onSuccess: onSaved })
      }}
      onClose={onClose}
    >
      {content && <Preview content={content} />}
      {creator.isLoading && <p className="text-center text-sm text-[#6a7789]">Membaca akun TikTok...</p>}
      {creator.data && (
        <>
          <p className="text-sm text-[#4a5568]">
            Diposting ke akun <span className="font-medium text-[#20242d]">{creator.data.nickname}</span>
            {creator.data.username && ` (@${creator.data.username})`}
          </p>
          <TikTokPostFields creator={creator.data} values={values} onChange={(changes) => setValues((current) => ({ ...current, ...changes }))} />
        </>
      )}
    </FormDialog>
  )
}
