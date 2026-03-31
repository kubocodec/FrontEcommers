import { client } from './client'
import type { CartResponse } from '../types'

export const cartApi = {
  get: () =>
    client.get<CartResponse>('/cart').then((r) => r.data),

  addItem: (productId: number, quantity: number) =>
    client.post<CartResponse>('/cart/items', { productId, quantity }).then((r) => r.data),

  updateItem: (itemId: number, quantity: number) =>
    client.put<CartResponse>(`/cart/items/${itemId}`, { quantity }).then((r) => r.data),

  removeItem: (itemId: number) =>
    client.delete<CartResponse>(`/cart/items/${itemId}`).then((r) => r.data),

  clear: () =>
    client.delete('/cart'),
}
