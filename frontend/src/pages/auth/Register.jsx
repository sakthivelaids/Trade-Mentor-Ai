import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Zap, User, Mail, Lock, Wrench } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { authApi } from '../../api/auth'
import useAuthStore from '../../store/authStore'
import toast from 'react-hot-toast'

const TRADES = [
  { value: 'ELECTRICAL', label: 'Electrical' },
  { value: 'HVAC', label: 'HVAC' },
  { value: 'PLUMBING', label: 'Plumbing' },
  { value: 'WELDING', label: 'Welding' },
  { value: 'MOTOR_REPAIR', label: 'Motor Repair' },
  { value: 'HYDRAULICS', label: 'Hydraulics' },
  { value: 'GENERAL', label: 'General Maintenance' },
]

const schema = z.object({
  firstName: z.string().min(2, 'Min 2 characters'),
  lastName: z.string().min(2, 'Min 2 characters'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Min 8 characters'),
  tradeCategory: z.string().optional(),
})

export default function Register() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      const res = await authApi.register(data)
      setAuth(res.data.user, res.data.accessToken, res.data.refreshToken)
      toast.success(`Welcome to TradeMentor AI, ${res.data.user.firstName}!`)
      navigate('/dashboard')
    } catch {}
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-cyber-dark flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-grid-pattern bg-grid opacity-40" />
      <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-cyber-orange/5 rounded-full blur-3xl" />
      <div className="absolute bottom-1/3 left-1/4 w-80 h-80 bg-cyber-blue/5 rounded-full blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-cyber-orange/10 border border-cyber-orange/30 mb-4">
            <Wrench className="w-8 h-8 text-cyber-orange" />
          </div>
          <h1 className="text-2xl font-bold text-gradient-orange font-mono tracking-wider">TRADEMENTOR AI</h1>
          <p className="text-slate-400 text-sm mt-1">{t('auth.registerSubtitle')}</p>
        </div>

        <div className="glass-card neon-border-orange p-8">
          <h2 className="text-xl font-semibold text-slate-200 mb-6">{t('auth.registerTitle')}</h2>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">{t('auth.firstName')}</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input {...register('firstName')} placeholder="John" className="input-cyber pl-9 text-sm" />
                </div>
                {errors.firstName && <p className="text-cyber-red text-xs mt-1">{errors.firstName.message}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">{t('auth.lastName')}</label>
                <input {...register('lastName')} placeholder="Doe" className="input-cyber text-sm" />
                {errors.lastName && <p className="text-cyber-red text-xs mt-1">{errors.lastName.message}</p>}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">{t('auth.email')}</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input {...register('email')} type="email" placeholder="you@example.com" className="input-cyber pl-10" />
              </div>
              {errors.email && <p className="text-cyber-red text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">{t('auth.password')}</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  {...register('password')}
                  type={showPass ? 'text' : 'password'}
                  placeholder="Min 8 characters"
                  className="input-cyber pl-10 pr-10"
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-cyber-red text-xs mt-1">{errors.password.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">{t('auth.tradeCategory')}</label>
              <select {...register('tradeCategory')} className="input-cyber">
                <option value="">Select your trade</option>
                {TRADES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>

            <motion.button
              type="submit"
              disabled={loading}
              className="btn-orange w-full flex items-center justify-center gap-2 mt-2"
              whileTap={{ scale: 0.98 }}
            >
              {loading ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /><span>Creating account...</span></>
              ) : (
                <span>{t('auth.register')}</span>
              )}
            </motion.button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            {t('auth.hasAccount')}{' '}
            <Link to="/login" className="text-cyber-orange hover:text-cyber-orange/80 font-medium transition-colors">
              {t('auth.login')}
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
