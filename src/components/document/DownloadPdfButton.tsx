import { useMutation } from '@tanstack/react-query'
import { Download } from 'lucide-react'
import { FormErrorMessage } from '../global/FormDrawer'
import PanelButton from '../global/PanelButton'

type DownloadPdfButtonProps = { label: string; onDownload: () => Promise<void>; isOutlined?: boolean }

export default function DownloadPdfButton({ label, onDownload, isOutlined = true }: DownloadPdfButtonProps) {
  const download = useMutation({ mutationFn: onDownload })
  return (
    <div className="flex flex-col gap-2">
      <div className="flex">
        <PanelButton isOutlined={isOutlined} icon={<Download size={18} />} disabled={download.isPending} onClick={() => download.mutate()}>
          {download.isPending ? 'Mengunduh...' : label}
        </PanelButton>
      </div>
      <FormErrorMessage message={download.isError ? 'Dokumen gagal diunduh. Silakan coba lagi.' : null} />
    </div>
  )
}
