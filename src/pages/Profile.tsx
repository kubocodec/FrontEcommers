import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Plus, Pencil, Trash2, Check } from 'lucide-react'
import { addressesApi } from '../api/addresses'
import { useAuthStore } from '../store/authStore'
import { useToast } from '../components/ui/Toast'
import PageTransition from '../components/layout/PageTransition'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Modal } from '../components/ui/Modal'
import type { UserAddressResponse } from '../types'

const addressSchema = z.object({
  fullName: z.string().min(2),
  phone: z.string().min(6),
  addressLine1: z.string().min(5),
  addressLine2: z.string().optional(),
  city: z.string().min(2),
  state: z.string().min(2),
  zipCode: z.string().min(4),
  country: z.string().min(2),
})

type AddressFormData = z.infer<typeof addressSchema>

function AddressModal({
  open,
  onClose,
  editing,
}: {
  open: boolean
  onClose: () => void
  editing: UserAddressResponse | null
}) {
  const queryClient = useQueryClient()
  const { success, error } = useToast()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddressFormData>({
    resolver: zodResolver(addressSchema),
    defaultValues: editing
      ? {
          fullName: editing.fullName,
          phone: editing.phone,
          addressLine1: editing.addressLine1,
          addressLine2: editing.addressLine2 ?? undefined,
          city: editing.city,
          state: editing.state,
          zipCode: editing.zipCode,
          country: editing.country,
        }
      : {},
  })

  const mutation = useMutation({
    mutationFn: (data: AddressFormData) =>
      editing ? addressesApi.update(editing.id, data) : addressesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] })
      success(editing ? 'Dirección actualizada' : 'Dirección agregada')
      reset()
      onClose()
    },
    onError: () => error('Error', 'No se pudo guardar la dirección'),
  })

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Editar dirección' : 'Nueva dirección'}
      size="lg"
    >
      <form
        onSubmit={handleSubmit((d) => mutation.mutate(d))}
        className="space-y-4"
      >
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Nombre completo"
            error={errors.fullName?.message}
            {...register('fullName')}
          />
          <Input
            label="Teléfono"
            error={errors.phone?.message}
            {...register('phone')}
          />
        </div>
        <Input
          label="Dirección línea 1"
          error={errors.addressLine1?.message}
          {...register('addressLine1')}
        />
        <Input
          label="Dirección línea 2 (opcional)"
          error={errors.addressLine2?.message}
          {...register('addressLine2')}
        />
        <div className="grid grid-cols-2 gap-4">
          <Input label="Ciudad" error={errors.city?.message} {...register('city')} />
          <Input
            label="Provincia/Estado"
            error={errors.state?.message}
            {...register('state')}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Código postal"
            error={errors.zipCode?.message}
            {...register('zipCode')}
          />
          <Input label="País" error={errors.country?.message} {...register('country')} />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="ghost" type="button" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" loading={mutation.isPending}>
            {editing ? 'Actualizar' : 'Guardar'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

export default function Profile() {
  const user = useAuthStore((s) => s.user)
  const queryClient = useQueryClient()
  const { success, error } = useToast()

  const [modalOpen, setModalOpen] = useState(false)
  const [editingAddress, setEditingAddress] = useState<UserAddressResponse | null>(null)

  const { data: addresses } = useQuery({
    queryKey: ['addresses'],
    queryFn: addressesApi.getAll,
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => addressesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] })
      success('Dirección eliminada')
    },
    onError: () => error('Error', 'No se pudo eliminar'),
  })

  const setDefaultMutation = useMutation({
    mutationFn: (id: number) => addressesApi.setDefault(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['addresses'] }),
  })

  return (
    <PageTransition>
      <div className="min-h-screen pt-24 pb-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Account info */}
          <section>
            <h1 className="text-3xl font-bold text-text mb-6">Mi perfil</h1>
            <div className="bg-surface border border-border rounded-xl p-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center text-accent text-xl font-bold">
                  {user?.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-base font-semibold text-text">{user?.name}</p>
                  <p className="text-sm text-text-subtle">{user?.email}</p>
                  {user?.role === 'ADMIN' && (
                    <span className="text-xs text-accent">Administrador</span>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Addresses */}
          <section>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-semibold text-text">Mis direcciones</h2>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setEditingAddress(null)
                  setModalOpen(true)
                }}
              >
                <Plus size={14} />
                Agregar
              </Button>
            </div>

            {!addresses?.length ? (
              <div className="text-center py-12 bg-surface border border-border rounded-xl">
                <p className="text-text-subtle text-sm">No tienes direcciones guardadas</p>
              </div>
            ) : (
              <div className="space-y-3">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="bg-surface border border-border rounded-xl p-5 flex items-start justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-sm font-medium text-text">{addr.fullName}</p>
                        {addr.defaultAddress && (
                          <span className="text-[10px] px-2 py-0.5 bg-accent/10 text-accent border border-accent/20 rounded-full">
                            Principal
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-text-subtle">{addr.addressLine1}</p>
                      {addr.addressLine2 && (
                        <p className="text-xs text-text-subtle">{addr.addressLine2}</p>
                      )}
                      <p className="text-xs text-text-subtle">
                        {addr.city}, {addr.state} {addr.zipCode}
                      </p>
                      <p className="text-xs text-text-subtle">{addr.phone}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {!addr.defaultAddress && (
                        <button
                          onClick={() => setDefaultMutation.mutate(addr.id)}
                          className="p-1.5 text-text-subtle hover:text-green-400 transition-colors"
                          title="Establecer como principal"
                        >
                          <Check size={16} />
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setEditingAddress(addr)
                          setModalOpen(true)
                        }}
                        className="p-1.5 text-text-subtle hover:text-text transition-colors"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => deleteMutation.mutate(addr.id)}
                        className="p-1.5 text-text-subtle hover:text-red-400 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      <AddressModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        editing={editingAddress}
      />
    </PageTransition>
  )
}
