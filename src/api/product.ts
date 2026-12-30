import { queryOptions, useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/axios'
import { buildListQueryParams, type ListQueryParams } from '../lib/queryFilter'
import { useTrackStartedCopy } from './copyJob'

export const PRODUCTS_QUERY_KEY = ['products']

export type Product = {
  id: string
  sku: string
  name: string
  category: string
  category_id: string
  unit: string
  cost_price: string
  /** true = the cost follows the materials, null = never chosen, so typed like false */
  auto_cost: boolean | null
  /** Added to the cost of the materials, per product */
  extra_cost: string
  /** Only with an automatic cost: materials without a price, null when it has no materials */
  unpriced_materials?: string[] | null
  sell_price: string
  /** For a product made to order: how many its materials are enough for now */
  stock: number
  /** Its materials are used when it is sold, and it has no stock of its own */
  made_to_order: boolean
  /** Materials that are used up; only sent for a product made to order */
  missing_materials?: string[]
  /** Big unit, e.g. karton with 24 of `unit`; the stock stays counted in `unit` */
  pack_unit: string | null
  pack_size: number | null
  /** Price of one big unit for other businesses. With `bulk_price` empty it is only sold that way */
  pack_price: string | null
  /** Price per unit for orders of other businesses, decimal as text; null = not filled in, like the two below */
  bulk_price: string | null
  /** Counted in `unit` */
  min_order: number | null
  lead_time_days: number | null
  description: string | null
  /** The promo this product currently belongs to, null when it has none */
  promo_id: string | null
  /** Rupiah off this product's price (or its own price for a special price promo), decimal as text */
  promo_discount: string | null
  active: boolean
  photo_id: string | null
  photo_url: string | null
  user_id: string
  owner_id: string | null
  company_id: string | null
  /** Set on a copy from another branch: the very first product it comes from */
  source_product_id: string | null
  created_at: string
  created_by: string
  updated_at: string
  updated_by: string
  deleted_at: string | null
  deleted_by: string | null
}

export type ProductColumn =
  | 'id'
  | 'sku'
  | 'name'
  | 'category'
  | 'category_id'
  | 'company_id'
  | 'unit'
  | 'cost_price'
  | 'sell_price'
  | 'stock'
  | 'made_to_order'
  | 'description'
  | 'active'
  | 'created_at'
  | 'created_by'
  | 'updated_at'
  | 'updated_by'

export type ProductListMeta = {
  page: number
  limit: number
  total: number
  total_pages: number
}

export type ProductListResponse = {
  status: string
  message: string
  total_active: number
  total_inactive: number
  data: Product[]
  meta: ProductListMeta
}

export type ProductListQuery = ListQueryParams<ProductColumn> & {
  search?: string
}

export async function getProducts(query?: ProductListQuery) {
  const { search, ...rest } = query ?? {}
  const params = query ? buildListQueryParams(rest) : undefined

  if (search) {
    params!.search = search
  }

  const { data } = await api.get<ProductListResponse>('/products', { params })
  return data
}

export const productsOptions = (query?: ProductListQuery) =>
  queryOptions({
    queryKey: [...PRODUCTS_QUERY_KEY, query],
    queryFn: () => getProducts(query),
  })

export function useProducts(query?: ProductListQuery) {
  return useQuery(productsOptions(query))
}

export function useInfiniteProducts(query?: Omit<ProductListQuery, 'page'>) {
  return useInfiniteQuery({
    queryKey: [...PRODUCTS_QUERY_KEY, 'infinite', query],
    queryFn: ({ pageParam }) => getProducts({ ...query, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const { page, total_pages } = lastPage.meta
      return page < total_pages ? page + 1 : undefined
    },
  })
}

/** The last `days` days against the same number of days before them; only paid sales, money before tax */
export type ProductSalesAnalytics = {
  days: number
  sold: number
  /** null when the days before had no sales to compare with */
  sold_growth_percent: number | null
  revenue: number
  revenue_growth_percent: number | null
  /** Average sold per day, Monday to Sunday */
  average_per_weekday: number[]
  category: string
  /** null when the product was not sold */
  category_rank: number | null
}

export function useProductSalesAnalytics(productId: string | null) {
  return useQuery({
    queryKey: [...PRODUCTS_QUERY_KEY, 'sales-analytics', productId],
    queryFn: async () => {
      const { data } = await api.get<{ data: ProductSalesAnalytics }>(`/products/${productId}/sales-analytics`)
      return data
    },
    enabled: productId !== null,
  })
}

type ProductPayload = {
  name: string
  category: string
  category_id: string
  unit: string
  cost_price: number
  auto_cost?: boolean
  extra_cost?: number
  /** Left out: 0 on a new product, unchanged on an existing one */
  sell_price?: number
  stock?: number
  /** Why the stock was corrected by hand; required when the product has materials */
  stock_reason?: string
  made_to_order?: boolean
  /** '' clears it, left out keeps it */
  bulk_price?: number | ''
  pack_unit?: string
  pack_size?: number | ''
  pack_price?: number | ''
  min_order?: number | ''
  lead_time_days?: number | ''
  description?: string
  active?: boolean
  photo?: File | null
}

const toFormData = (payload: ProductPayload & { company_id?: string }) => {
  const formData = new FormData()
  for (const [key, value] of Object.entries(payload)) {
    if (value instanceof File) formData.append(key, value)
    else if (value !== undefined && value !== null) formData.append(key, String(value))
  }
  return formData
}

export type CreateProductPayload = ProductPayload & { company_id: string }

export type CreateProductResponse = {
  status: string
  message: string
  data: Product
}

export async function createProduct(payload: CreateProductPayload) {
  const { data } = await api.post<CreateProductResponse>('/products', toFormData(payload))
  return data
}

export function useCreateProduct() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY })
    },
  })
}

export type CopyProductsPayload = {
  from_company_id: string
  /** Target branches */
  company_ids: string[]
  /** Left out: every product of the source branch */
  product_ids?: string[]
  /** true: products the branch already has get the source's name, photo and category; else they are skipped */
  update_existing: boolean
  /** true: the prices of those products follow the source too. Their stock never changes. */
  update_price: boolean
}

/** Only waits until the server has accepted it; the copy itself is followed through useRunningCopies */
export function useCopyProducts() {
  const trackStartedCopy = useTrackStartedCopy()

  return useMutation({
    mutationFn: async (payload: CopyProductsPayload) => (await api.post<{ data: { id: string } }>('/products/copy', payload)).data.data,
    onSuccess: ({ id }) => trackStartedCopy({ id, kind: 'PRODUCT' }),
  })
}

export type UpdateProductPayload = ProductPayload & { id: string }

export type UpdateProductResponse = {
  status: string
  message: string
  data: Product
}

export async function updateProduct({ id, ...payload }: UpdateProductPayload) {
  const { data } = await api.put<UpdateProductResponse>(`/products/${id}`, toFormData(payload))
  return data
}

export function useUpdateProduct() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY })
    },
  })
}

export type ProductDetailResponse = {
  status: string
  message: string
  data: Product
}

export async function getProductDetail(id: string) {
  const { data } = await api.get<ProductDetailResponse>(`/products/${id}`)
  return data
}

/** For the detail drawer; under the products key, so it is refreshed together with the list */
export const productDetailOptions = (id: string) =>
  queryOptions({ queryKey: [...PRODUCTS_QUERY_KEY, 'detail', id], queryFn: async () => (await getProductDetail(id)).data })

export function useProductDetail(id: string | undefined) {
  return useQuery({
    queryKey: [...PRODUCTS_QUERY_KEY, id],
    queryFn: () => getProductDetail(id as string),
    enabled: !!id,
  })
}

/** The materials of one product, with what is left of them and what they cost for one product */
export type ProductRecipe = {
  max: number
  /** null while a material has no price */
  material_cost: number | null
  /** Once every material comes from its latest purchase */
  next_material_cost: number | null
  /** Materials whose latest purchase costs more than the one in use */
  rising_materials: string[]
  /** Its stock was produced, so its cost is that of the finished productions */
  is_produced: boolean
  materials: { name: string; unit: string; needed: number; stock: number; cost: number | null }[]
}

export const productRecipeOptions = (id: string) =>
  queryOptions({
    queryKey: [...PRODUCTS_QUERY_KEY, 'materials', id],
    queryFn: async () => (await api.get<{ data: ProductRecipe }>(`/products/${id}/materials`)).data.data,
  })

export type DeleteProductResponse = {
  status: string
  message: string
}

export async function deleteProduct(id: string) {
  const { data } = await api.delete<DeleteProductResponse>(`/products/${id}`)
  return data
}

export function useDeleteProduct() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY })
    },
  })
}
