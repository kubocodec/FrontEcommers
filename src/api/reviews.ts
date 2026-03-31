import { client } from './client'
import type { PageResponse, ProductReviewResponse } from '../types'

export const reviewsApi = {
  getMine: (page = 0) =>
    client
      .get<PageResponse<ProductReviewResponse>>('/reviews/my', { params: { page, size: 10 } })
      .then((r) => r.data),

  delete: (reviewId: number) =>
    client.delete(`/reviews/${reviewId}`),
}
