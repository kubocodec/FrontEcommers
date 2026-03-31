import { client } from './client'
import type { WishlistResponse } from '../types'

export const wishlistApi = {
  get: () =>
    client.get<WishlistResponse>('/wishlist').then((r) => r.data),

  add: (productId: number) =>
    client.post<WishlistResponse>('/wishlist/items', { productId }).then((r) => r.data),

  remove: (productId: number) =>
    client.delete<WishlistResponse>(`/wishlist/items/${productId}`).then((r) => r.data),
}
