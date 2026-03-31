import { client } from './client'
import type { ValidateCouponResponse } from '../types'

export const couponsApi = {
  validate: (code: string, orderAmount: number) =>
    client
      .post<ValidateCouponResponse>('/coupons/validate', { code, orderAmount })
      .then((r) => r.data),
}
