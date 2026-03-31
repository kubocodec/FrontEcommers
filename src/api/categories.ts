import { client } from './client'
import type { CategoryResponse } from '../types'

export const categoriesApi = {
  getAll: () =>
    client.get<CategoryResponse[]>('/categories').then((r) => r.data),

  getBySlug: (slug: string) =>
    client.get<CategoryResponse>(`/categories/${slug}`).then((r) => r.data),
}
