import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Plus, Pencil, Trash2, Upload } from 'lucide-react'
import { adminCategoriesApi } from '../../api/admin'
import { useToast } from '../../components/ui/Toast'
import AdminSidebar from '../../components/admin/AdminSidebar'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { Badge } from '../../components/ui/Badge'
import type { CategoryResponse } from '../../types'

const schema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  active: z.boolean().default(true),
})

type FormData = z.infer<typeof schema>

function CategoryModal({
  open,
  onClose,
  editing,
}: {
  open: boolean
  onClose: () => void
  editing: CategoryResponse | null
}) {
  const queryClient = useQueryClient()
  const { success, error } = useToast()

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: editing
      ? { name: editing.name, description: editing.description ?? '', active: editing.active }
      : { active: true },
  })

  const mutation = useMutation({
    mutationFn: (data: FormData) =>
      editing ? adminCategoriesApi.update(editing.id, data) : adminCategoriesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] })
      queryClient.invalidateQueries({ queryKey: ['categories'] })
      success(editing ? 'Categoría actualizada' : 'Categoría creada')
      onClose()
    },
    onError: () => error('Error', 'No se pudo guardar'),
  })

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Editar categoría' : 'Nueva categoría'}>
      <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
        <Input label="Nombre" error={errors.name?.message} {...register('name')} />
        <div>
          <label className="text-xs font-medium text-text-subtle uppercase tracking-wider">
            Descripción
          </label>
          <textarea
            rows={3}
            className="mt-1.5 w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:border-accent resize-none"
            {...register('description')}
          />
        </div>
        <label className="flex items-center gap-2 text-sm text-text-subtle">
          <input type="checkbox" {...register('active')} className="accent-accent" />
          Activa
        </label>
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="ghost" type="button" onClick={onClose}>Cancelar</Button>
          <Button type="submit" loading={mutation.isPending}>
            {editing ? 'Actualizar' : 'Crear'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

export default function AdminCategories() {
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<CategoryResponse | null>(null)
  const queryClient = useQueryClient()
  const { success, error } = useToast()

  const { data: categories, isLoading } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: adminCategoriesApi.getAll,
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => adminCategoriesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] })
      queryClient.invalidateQueries({ queryKey: ['categories'] })
      success('Categoría eliminada')
    },
    onError: () => error('Error', 'No se pudo eliminar'),
  })

  const uploadMutation = useMutation({
    mutationFn: ({ id, file }: { id: number; file: File }) =>
      adminCategoriesApi.uploadImage(id, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] })
      success('Imagen subida')
    },
    onError: () => error('Error', 'No se pudo subir la imagen'),
  })

  return (
    <div className="flex min-h-screen bg-bg">
      <AdminSidebar />

      <main className="flex-1 p-8 overflow-auto">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-text">Categorías</h1>
              <p className="text-sm text-text-subtle mt-1">{categories?.length ?? 0} categorías</p>
            </div>
            <Button
              onClick={() => {
                setEditing(null)
                setModalOpen(true)
              }}
            >
              <Plus size={16} />
              Nueva categoría
            </Button>
          </div>

          <div className="bg-surface border border-border rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-4 py-3 text-xs font-medium text-text-subtle uppercase">
                    Categoría
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-text-subtle uppercase hidden sm:table-cell">
                    Slug
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-text-subtle uppercase hidden sm:table-cell">
                    Estado
                  </th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {isLoading
                  ? Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i}>
                        {[1, 2, 3, 4].map((j) => (
                          <td key={j} className="px-4 py-4">
                            <div className="h-4 bg-bg rounded animate-pulse" />
                          </td>
                        ))}
                      </tr>
                    ))
                  : categories?.map((cat) => (
                      <tr key={cat.id} className="hover:bg-white/2 transition-colors">
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-bg border border-border overflow-hidden shrink-0">
                              {cat.imageUrl && (
                                <img src={cat.imageUrl} alt="" className="w-full h-full object-cover" />
                              )}
                            </div>
                            <p className="font-medium text-text">{cat.name}</p>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-text-subtle hidden sm:table-cell text-xs">
                          {cat.slug}
                        </td>
                        <td className="px-4 py-4 hidden sm:table-cell">
                          <Badge variant={cat.active ? 'success' : 'default'}>
                            {cat.active ? 'Activa' : 'Inactiva'}
                          </Badge>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-1 justify-end">
                            <label
                              title="Subir imagen"
                              className="p-1.5 text-text-subtle hover:text-accent transition-colors cursor-pointer"
                            >
                              <Upload size={15} />
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0]
                                  if (file) uploadMutation.mutate({ id: cat.id, file })
                                }}
                              />
                            </label>
                            <button
                              onClick={() => {
                                setEditing(cat)
                                setModalOpen(true)
                              }}
                              className="p-1.5 text-text-subtle hover:text-text transition-colors"
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              onClick={() => deleteMutation.mutate(cat.id)}
                              className="p-1.5 text-text-subtle hover:text-red-400 transition-colors"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <CategoryModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        editing={editing}
      />
    </div>
  )
}
