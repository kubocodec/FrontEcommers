import { client } from './client'
import type { UserAddressResponse } from '../types'

export interface AddressPayload {
  fullName: string
  phone: string
  addressLine1: string
  addressLine2?: string
  city: string
  state: string
  zipCode: string
  country: string
  defaultAddress?: boolean
}

export const addressesApi = {
  getAll: () =>
    client.get<UserAddressResponse[]>('/addresses').then((r) => r.data),

  create: (payload: AddressPayload) =>
    client.post<UserAddressResponse>('/addresses', payload).then((r) => r.data),

  update: (id: number, payload: AddressPayload) =>
    client.put<UserAddressResponse>(`/addresses/${id}`, payload).then((r) => r.data),

  delete: (id: number) =>
    client.delete(`/addresses/${id}`),

  setDefault: (id: number) =>
    client.patch<UserAddressResponse>(`/addresses/${id}/default`).then((r) => r.data),
}
