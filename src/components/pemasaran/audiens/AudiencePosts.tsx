import { ExternalLink, ImageOff } from 'lucide-react'
import { useState } from 'react'
import { audiencePostsOptions, NO_CATEGORY } from '../../../api/marketingAudience'
import { useContentCategories } from '../../../api/marketingContents'
import FilterDropdown from '../../global/FilterDropdown'
import ListToolbar, { ToolbarSearch } from '../../global/ListToolbar'
import Pagination from '../../global/Pagination'
import ResponsiveList from '../../global/ResponsiveList'
import { useDebouncedValue } from '../../../hooks/useDebouncedValue'
import { usePagedQuery } from '../../../hooks/usePagedQuery'
import { usePageSize } from '../../../hooks/usePageSize'
import { getApiErrorMessage } from '../../../lib/apiError'
import type { AudiencePost, ContentMediaType } from '../../../pages/pemasaran/types'
import { contentCover } from '../contentLabels'
import PlatformMark from '../PlatformMark'
import { formatCount, POST_METRICS } from './audienceText'

const TYPE_LABELS: Record<ContentMediaType, string> = { image: 'Gambar', carousel: 'Slide', story: 'Story', video: 'Video' }

const TYPE_OPTIONS = (Object.keys(TYPE_LABELS) as ContentMediaType[]).map((value) => ({ value, label: TYPE_LABELS[value] }))

const formatPublishedAt = (iso: string) =>
  `${new Date(iso).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' })} WIB`

type PostProps = { post: AudiencePost; /** the list holds more than one account */ showAccount: boolean }

function PostSummary({ post, showAccount }: PostProps) {
  const cover = post.content && contentCover(post.content)
  const type = post.content ? TYPE_LABELS[post.content.media_type] : 'Konten dihapus'
  const details = [showAccount && post.account?.account_name, post.content?.category?.value_param, type, post.published_at && formatPublishedAt(post.published_at)].filter(Boolean).join(' · ')
  return (
    <div className="flex min-w-0 flex-1 items-center gap-3">
      <span className="relative flex size-12 shrink-0 items-center justify-center rounded-lg bg-[#f2f3f5] text-[#8f99a7]">
        {cover ? <img src={cover} alt="" loading="lazy" className="size-full rounded-lg object-cover" /> : <ImageOff size={18} />}
        {showAccount && (
          <span className="absolute -right-1.5 -bottom-1.5 rounded-lg ring-2 ring-white" title={post.account?.platform?.value_param}>
            <PlatformMark platform={post.account?.platform} size={20} />
          </span>
        )}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="truncate text-sm font-medium text-[#20242d]">{post.content?.caption || type}</p>
        <p className="line-clamp-2 text-xs text-[#8f99a7]">{details}</p>
      </div>
      {post.permalink && (
        <a
          href={post.permalink}
          target="_blank"
          rel="noreferrer"
          aria-label="Lihat postingan"
          title="Lihat postingan"
          className="flex size-9 shrink-0 items-center justify-center rounded-lg text-[#4e5bd6] hover:bg-[#f6f7fe]"
        >
          <ExternalLink size={16} />
        </a>
      )}
    </div>
  )
}

function PostCard({ post, showAccount }: PostProps) {
  return (
    <div className="flex w-full flex-col gap-3 rounded-2xl border border-[#ebedf1] bg-white p-3">
      <PostSummary post={post} showAccount={showAccount} />
      <dl className="grid w-full grid-cols-5 gap-1 border-t border-[#f0f1f4] pt-3">
        {POST_METRICS.map(({ key, label }) => (
          <div key={key} className="flex min-w-0 flex-col items-center gap-0.5">
            <dt className="text-[10px] whitespace-nowrap text-[#8f99a7]">{label}</dt>
            <dd className="text-xs font-semibold text-[#20242d]">{formatCount(post.insights?.[key])}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

/** Log of every post Luma published, with its results; accountId null = of every account */
export default function AudiencePosts({ branchId, accountId, showAccount }: { branchId: string; accountId: string | null; showAccount: boolean }) {
  const pageSize = usePageSize()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState<string | null>(null)
  const [mediaType, setMediaType] = useState<ContentMediaType | null>(null)
  const debouncedSearch = useDebouncedValue(search.trim())
  const categories = useContentCategories(branchId).data?.data ?? []
  const categoryOptions = [
    ...categories.map((category) => ({ value: category.id, label: category.value_param })),
    { value: NO_CATEGORY, label: 'Tanpa kategori' },
  ]
  const isFiltered = debouncedSearch !== '' || categoryId !== null || mediaType !== null
  // a filter always starts at the first page
  const pick = <T,>(set: (value: T) => void) => (value: T) => {
    set(value)
    setPage(1)
  }
  const { data, isLoading, isError, error, more } = usePagedQuery(
    (page) =>
      audiencePostsOptions({
        company_id: branchId,
        social_account_id: accountId ?? undefined,
        search: debouncedSearch || undefined,
        category_id: categoryId ?? undefined,
        media_type: mediaType ?? undefined,
        page,
        limit: pageSize,
      }),
    page,
  )
  const posts = data?.data ?? []
  const total = data?.meta.total ?? 0
  const text = isLoading
    ? 'Memuat log konten...'
    : isError
      ? getApiErrorMessage(error)
      : posts.length === 0
        ? isFiltered
          ? 'Tidak ada konten yang cocok. Ubah kata kunci atau filternya.'
          : 'Belum ada konten yang tayang lewat Luma.'
        : null

  return (
    <section className="flex w-full flex-col gap-3">
      <ListToolbar search={<ToolbarSearch value={search} onChange={pick(setSearch)} placeholder="Cari caption..." />}>
        <FilterDropdown
          allLabel="Semua Kategori"
          icon="tag"
          options={categoryOptions}
          value={categoryId}
          onChange={pick(setCategoryId)}
          searchPlaceholder="Cari kategori..."
        />
        <FilterDropdown allLabel="Semua Jenis" icon="images" options={TYPE_OPTIONS} value={mediaType} onChange={pick(setMediaType)} />
      </ListToolbar>
      <ResponsiveList
        message={text && <p className="px-4 py-10 text-center text-sm text-[#8f99a7]">{text}</p>}
        cards={posts.map((post) => (
          <PostCard key={post.id} post={post} showAccount={showAccount} />
        ))}
      >
        <div className="flex h-[41px] w-full items-center gap-4 border-b border-[#ebedf1] bg-[#fafafb] px-4 text-xs font-medium text-[#797c81]">
          <p className="flex-1">Konten</p>
          {POST_METRICS.map(({ key, label }) => (
            <p key={key} className="w-[88px] shrink-0 text-right">
              {label}
            </p>
          ))}
        </div>
        {posts.map((post) => (
          <div key={post.id} className="flex w-full items-center gap-4 border-b border-[#f0f1f4] px-4 py-3 last:border-b-0">
            <PostSummary post={post} showAccount={showAccount} />
            {POST_METRICS.map(({ key }) => (
              <p key={key} className="w-[88px] shrink-0 text-right text-sm text-[#20242d] tabular-nums">
                {formatCount(post.insights?.[key])}
              </p>
            ))}
          </div>
        ))}
      </ResponsiveList>
      <p className="text-xs text-[#8f99a7]">Angka tiap konten diperbarui sampai 30 hari setelah tayang.</p>
      {total > 0 && (
        <Pagination
          page={page}
          totalPages={Math.max(1, data?.meta.total_pages ?? 1)}
          onChange={setPage}
          rangeStart={(page - 1) * pageSize + 1}
          rangeEnd={Math.min(page * pageSize, total)}
          totalItems={total}
          itemLabel="konten"
          more={more}
        />
      )}
    </section>
  )
}
