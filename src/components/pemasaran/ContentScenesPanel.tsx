import TextField from '@mui/material/TextField'
import { Music, Package, Pencil, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import {
  CONTENT_SCENE_STATUSES,
  SCENE_MUSIC_LEVELS,
  type MarketingContent,
  type MarketingContentScene,
  type SceneMusicLevel,
} from '../../pages/pemasaran/types'
import { dialogInputSx } from '../global/inputStyles'
import { ChipButton } from './PublishFields'

type SceneAction =
  | { action: 'scene-update'; id: string; sceneId: string; on_screen_text?: string; dialog?: string; music_level?: SceneMusicLevel }
  | { action: 'scene-regenerate'; id: string; sceneId: string }

type ContentScenesPanelProps = {
  content: MarketingContent
  /** the AI is working on the content: scenes can be read, not changed */
  locked: boolean
  busy: boolean
  onAction: (input: SceneAction, message: { title: string; description: string }) => void
}

const smallButton =
  'flex h-7 items-center gap-1 rounded-lg border border-[#e9e9ea] px-2 text-xs font-medium text-[#20242d] hover:border-[#c7c9ce] disabled:opacity-50'

function SceneCard({
  content,
  scene,
  locked,
  busy,
  onAction,
}: {
  content: MarketingContent
  scene: MarketingContentScene
  locked: boolean
  busy: boolean
  onAction: ContentScenesPanelProps['onAction']
}) {
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState(scene.on_screen_text ?? '')
  const [dialog, setDialog] = useState(scene.dialog ?? '')
  const [music, setMusic] = useState<SceneMusicLevel>(scene.music_level)
  const status = CONTENT_SCENE_STATUSES[scene.status]
  const dialogChanged = dialog.trim() !== (scene.dialog ?? '')
  const textChanged = text.trim() !== (scene.on_screen_text ?? '')
  const musicChanged = music !== scene.music_level

  const save = () =>
    onAction(
      {
        action: 'scene-update',
        id: content.id,
        sceneId: scene.id,
        ...(textChanged && { on_screen_text: text.trim() }),
        ...(dialogChanged && { dialog: dialog.trim() }),
        ...(musicChanged && { music_level: music }),
      },
      dialogChanged
        ? { title: 'Adegan dibuat ulang', description: `Adegan ${scene.position} dibuat ulang dengan dialog baru, lalu video disusun ulang.` }
        : { title: 'Adegan diubah', description: 'Video disusun ulang tanpa memakai kuota AI.' },
    )

  return (
    <div className="flex w-full flex-col gap-2 rounded-xl border border-[#ebedf1] p-3">
      <div className="flex w-full flex-wrap items-center gap-2">
        <p className="text-sm font-semibold text-[#20242d]">
          {scene.position}. {scene.title}
        </p>
        <span className="text-xs text-[#8f99a7]">{scene.duration_sec} dtk</span>
        {scene.uses_product && (
          <span
            className="flex items-center gap-1 rounded-md bg-[#f7f8fc] px-1.5 text-[11px] text-[#6a7789]"
            title="Foto produk asli dilampirkan ke AI"
          >
            <Package size={11} /> foto produk
          </span>
        )}
        {content.with_music && (
          <span
            className="flex items-center gap-1 rounded-md bg-[#f7f8fc] px-1.5 text-[11px] text-[#6a7789]"
            title={SCENE_MUSIC_LEVELS[scene.music_level].hint}
          >
            <Music size={11} /> {SCENE_MUSIC_LEVELS[scene.music_level].label.toLowerCase()}
          </span>
        )}
        <span
          className="ml-auto rounded-lg border px-1.5 text-[11px]"
          style={{ backgroundColor: status.bg, borderColor: status.border, color: status.text }}
        >
          {status.label}
        </span>
        {scene.attempts > 0 && <span className="text-[11px] text-[#8f99a7]">{scene.attempts}× dicoba</span>}
      </div>

      {scene.visual && <p className="text-xs leading-[1.5] text-[#6a7789]">{scene.visual}</p>}
      {scene.dialog && !editing && (
        <p className="text-xs leading-[1.5] text-[#20242d]">
          <span className="font-medium">{scene.speaker ?? 'Ucapan'}:</span> “{scene.dialog}”
        </p>
      )}
      {scene.on_screen_text && !editing && (
        <p className="text-xs text-[#20242d]">
          <span className="text-[#8f99a7]">Teks layar:</span> {scene.on_screen_text}
        </p>
      )}
      {scene.error && <p className="text-xs text-[#c83e50]">{scene.error}</p>}

      {scene.status === 'done' && scene.clip_url && !editing && (
        <video src={scene.clip_url} controls playsInline preload="metadata" className="h-40 w-auto self-start rounded-lg bg-black" />
      )}

      {editing && (
        <div className="flex w-full flex-col gap-2">
          <TextField
            label="Teks layar"
            value={text}
            onChange={(event) => setText(event.target.value)}
            size="small"
            slotProps={{ htmlInput: { maxLength: 150 } }}
            sx={dialogInputSx}
            fullWidth
          />
          <TextField
            label={`Dialog${scene.speaker ? ` (${scene.speaker})` : ''}`}
            value={dialog}
            onChange={(event) => setDialog(event.target.value)}
            size="small"
            multiline
            minRows={2}
            slotProps={{ htmlInput: { maxLength: 300 } }}
            sx={dialogInputSx}
            fullWidth
          />
          {content.with_music && (
            <div className="flex w-full flex-col gap-1">
              <div className="flex flex-wrap gap-2">
                {(Object.keys(SCENE_MUSIC_LEVELS) as SceneMusicLevel[]).map((level) => (
                  <ChipButton key={level} selected={music === level} onClick={() => setMusic(level)}>
                    {SCENE_MUSIC_LEVELS[level].label}
                  </ChipButton>
                ))}
              </div>
              <p className="text-[11px] text-[#8f99a7]">{SCENE_MUSIC_LEVELS[music].hint}</p>
            </div>
          )}
          <p className="text-[11px] text-[#8f99a7]">
            {dialogChanged
              ? 'Dialog berubah: klip adegan ini dibuat ulang (1 kuota video).'
              : 'Teks layar & backsound: video disusun ulang tanpa kuota AI.'}
          </p>
          <div className="flex gap-2">
            <button type="button" className={smallButton} disabled={busy || (!textChanged && !dialogChanged && !musicChanged)} onClick={save}>
              Simpan
            </button>
            <button type="button" className={smallButton} disabled={busy} onClick={() => setEditing(false)}>
              Batal
            </button>
          </div>
        </div>
      )}

      {!locked && !editing && (
        <div className="flex gap-2">
          <button type="button" className={smallButton} disabled={busy} onClick={() => setEditing(true)}>
            <Pencil size={12} /> Ubah
          </button>
          <button
            type="button"
            className={smallButton}
            disabled={busy}
            onClick={() =>
              onAction(
                { action: 'scene-regenerate', id: content.id, sceneId: scene.id },
                { title: 'Adegan dibuat ulang', description: `Adegan ${scene.position} dibuat ulang, lalu video disusun ulang.` },
              )
            }
          >
            <RefreshCw size={12} /> Buat ulang adegan
          </button>
        </div>
      )}
    </div>
  )
}

/**
 * Scenes of a video content: what each clip shows and says, its on-screen text, backsound level, status and attempts. A
 * scene can be edited (on-screen text or backsound level only re-joins the video; a new dialog remakes that clip) or
 * remade on its own.
 */
export default function ContentScenesPanel({ content, locked, busy, onAction }: ContentScenesPanelProps) {
  const scenes = content.scenes ?? []
  if (scenes.length === 0) return null
  const done = scenes.filter((scene) => scene.status === 'done').length

  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex w-full items-center justify-between">
        <p className="text-sm font-medium text-[#20242d]">Adegan</p>
        <p className="text-xs text-[#8f99a7]">
          {done}/{scenes.length} jadi · {scenes.reduce((sum, scene) => sum + scene.duration_sec, 0)} detik
        </p>
      </div>
      {content.consistency_guide && Object.keys(content.consistency_guide.characters).length > 0 && (
        <p className="text-xs leading-[1.5] text-[#6a7789]">
          Tokoh: {Object.keys(content.consistency_guide.characters).join(', ')}. Deskripsinya ditempel ke setiap adegan supaya tampilan tidak berubah
          antar-klip.
        </p>
      )}
      {scenes.map((scene) => (
        <SceneCard
          key={`${scene.id}-${scene.status}-${scene.on_screen_text}-${scene.dialog}-${scene.music_level}`}
          content={content}
          scene={scene}
          locked={locked}
          busy={busy}
          onAction={onAction}
        />
      ))}
    </div>
  )
}
