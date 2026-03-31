import { client } from './client'
import type { OrderResponse, PageResponse } from '../types'

export interface CreateOrderPayload {
  addressId: number
  couponCode?: string
}

export const ordersApi = {
  create: (payload: CreateOrderPayload) =>
    client.post<OrderResponse>('/orders', payload).then((r) => r.data),

  getAll: (page = 0) =>
    client
      .get<PageResponse<OrderResponse>>('/orders', { params: { page, size: 10 } })
      .then((r) => r.data),

  getById: (id: number) =>
    client.get<OrderResponse>(`/orders/${id}`).then((r) => r.data),

  cancel: (id: number) =>
    client.post<OrderResponse>(`/orders/${id}/cancel`).then((r) => r.data),
}
