import { client } from './client'
import type { PageResponse, ProductResponse, ProductReviewResponse } from '../types'

export interface ProductFilters {
  page?: number
  size?: number
  search?: string
  categorySlug?: string
  minPrice?: number
  maxPrice?: number
  sort?: string
}

export const productsApi = {
  getAll: (filters: ProductFilters = {}) =>
    client.get<PageResponse<ProductResponse>>('/products', { params: filters }).then((r) => r.data),

  getBySlug: (slug: string) =>
    client.get<ProductResponse>(`/products/${slug}`).then((r) => r.data),

  getReviews: (productId: number, page = 0) =>
    client
      .get<PageResponse<ProductReviewResponse>>(`/products/${productId}/reviews`, {
        params: { page, size: 10 },
      })
      .then((r) => r.data),

  addReview: (
    productId: number,
    data: { rating: number; title?: string; comment?: string },
  ) =>
    client
      .post<ProductReviewResponse>(`/products/${productId}/reviews`, data)
      .then((r) => r.data),
}
