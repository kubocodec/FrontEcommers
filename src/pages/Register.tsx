import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { authApi } from '../api/auth'
import { useAuthStore } from '../store/authStore'
import { useToast } from '../components/ui/Toast'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import PageTransition from '../components/layout/PageTransition'

const schema = z
  .object({
    name: z.string().min(2, 'Mínimo 2 caracteres'),
    email: z.string().email('Email inválido'),
    password: z.string().min(8, 'Mínimo 8 caracteres'),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, {
    message: 'Las contraseñas no coinciden',
    path: ['confirm'],
  })

type FormData = z.infer<typeof schema>

export default function Register() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)
  const { success, error } = useToast()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const mutation = useMutation({
    mutationFn: (data: FormData) => authApi.register(data.name, data.email, data.password),
    onSuccess: (data) => {
      setAuth(data.user, data.accessToken, data.refreshToken)
      success('Cuenta creada', `Bienvenido, ${data.user.name}`)
      navigate('/')
    },
    onError: () => error('Error', 'No se pudo crear la cuenta. El email ya puede estar en uso.'),
  })

  return (
    <PageTransition>
      <div className="min-h-screen flex items-center justify-center px-4 pt-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm"
        >
          <div className="text-center mb-8">
            <Link to="/" className="inline-block text-2xl font-bold mb-6">
              <span className="text-gradient">LUXE</span>
              <span className="text-accent">.</span>
            </Link>
            <h1 className="text-2xl font-bold text-text">Crear cuenta</h1>
            <p className="text-sm text-text-subtle mt-2">
              ¿Ya tienes cuenta?{' '}
              <Link to="/login" className="text-accent hover:underline">
                Inicia sesión
              </Link>
            </p>
          </div>

          <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
            <Input
              label="Nombre"
              placeholder="Tu nombre"
              error={errors.name?.message}
              {...register('name')}
            />
            <Input
              label="Email"
              type="email"
              placeholder="tu@email.com"
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Contraseña"
              type="password"
              placeholder="Mínimo 8 caracteres"
              error={errors.password?.message}
              {...register('password')}
            />
            <Input
              label="Confirmar contraseña"
              type="password"
              placeholder="Repite tu contraseña"
              error={errors.confirm?.message}
              {...register('confirm')}
            />

            <Button type="submit" fullWidth loading={mutation.isPending} className="mt-2">
              Crear cuenta
            </Button>
          </form>
        </motion.div>
      </div>
    </PageTransition>
  )
}
