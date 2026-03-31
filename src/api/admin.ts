import { client } from './client'
import type {
  CategoryResponse,
  CouponResponse,
  OrderResponse,
  PageResponse,
  ProductResponse,
  StockMovementResponse,
} from '../types'

// ── Products ─────────────────────────────────────────────────────────────────

export interface AdminProductPayload {
  name: string
  description?: string
  price: number
  stock: number
  categoryId?: number
  active?: boolean
}

export const adminProductsApi = {
  getAll: (page = 0, search?: string) =>
    client
      .get<PageResponse<ProductResponse>>('/admin/products', {
        params: { page, size: 20, search },
      })
      .then((r) => r.data),

  create: (data: AdminProductPayload) =>
    client.post<ProductResponse>('/admin/products', data).then((r) => r.data),

  update: (id: number, data: Partial<AdminProductPayload>) =>
    client.put<ProductResponse>(`/admin/products/${id}`, data).then((r) => r.data),

  delete: (id: number) =>
    client.delete(`/admin/products/${id}`),

  uploadImage: (id: number, file: File) => {
    const form = new FormData()
    form.append('file', file)
    return client
      .post<ProductResponse>(`/admin/products/${id}/images`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data)
  },

  deleteImage: (id: number, imageUrl: string) =>
    client.delete(`/admin/products/${id}/images`, { data: { imageUrl } }),

  adjustStock: (id: number, quantity: number, type: 'MANUAL_IN' | 'MANUAL_OUT', reason?: string) =>
    client
      .post<StockMovementResponse>(`/admin/products/${id}/stock`, { quantity, type, reason })
      .then((r) => r.data),
}

// ── Categories ────────────────────────────────────────────────────────────────

export interface AdminCategoryPayload {
  name: string
  description?: string
  active?: boolean
}

export const adminCategoriesApi = {
  getAll: () =>
    client.get<CategoryResponse[]>('/admin/categories').then((r) => r.data),

  create: (data: AdminCategoryPayload) =>
    client.post<CategoryResponse>('/admin/categories', data).then((r) => r.data),

  update: (id: number, data: Partial<AdminCategoryPayload>) =>
    client.put<CategoryResponse>(`/admin/categories/${id}`, data).then((r) => r.data),

  delete: (id: number) =>
    client.delete(`/admin/categories/${id}`),

  uploadImage: (id: number, file: File) => {
    const form = new FormData()
    form.append('file', file)
    return client
      .post<CategoryResponse>(`/admin/categories/${id}/image`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data)
  },
}

// ── Orders ────────────────────────────────────────────────────────────────────

export interface AdminPaymentPayload {
  provider: string
  externalTransactionId?: string
  amount: number
  currency?: string
  notes?: string
}

export const adminOrdersApi = {
  getAll: (page = 0, status?: string) =>
    client
      .get<PageResponse<OrderResponse>>('/admin/orders', {
        params: { page, size: 20, status },
      })
      .then((r) => r.data),

  getById: (id: number) =>
    client.get<OrderResponse>(`/admin/orders/${id}`).then((r) => r.data),

  updateStatus: (id: number, status: string) =>
    client.patch<OrderResponse>(`/admin/orders/${id}/status`, { status }).then((r) => r.data),

  registerPayment: (id: number, data: AdminPaymentPayload) =>
    client.post<OrderResponse>(`/admin/orders/${id}/payment`, data).then((r) => r.data),
}

// ── Coupons ───────────────────────────────────────────────────────────────────

export interface AdminCouponPayload {
  code: string
  discountType: 'PERCENTAGE' | 'FIXED'
  discountValue: number
  minOrderAmount?: number
  expiresAt?: string
  usageLimit?: number
  active?: boolean
}

export const adminCouponsApi = {
  getAll: () =>
    client.get<CouponResponse[]>('/admin/coupons').then((r) => r.data),

  create: (data: AdminCouponPayload) =>
    client.post<CouponResponse>('/admin/coupons', data).then((r) => r.data),

  update: (id: number, data: Partial<AdminCouponPayload>) =>
    client.put<CouponResponse>(`/admin/coupons/${id}`, data).then((r) => r.data),

  delete: (id: number) =>
    client.delete(`/admin/coupons/${id}`),
}
