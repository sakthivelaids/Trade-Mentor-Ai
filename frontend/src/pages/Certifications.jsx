import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { Award, Lock, CheckCircle, Zap, CreditCard, X, Shield, Star } from 'lucide-react'
import { certificationsApi } from '../api/index'
import api from '../api/axios'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import useAuthStore from '../store/authStore'

// Load Razorpay script dynamically
function loadRazorpay() {
  return new Promise((resolve) => {
    if (window.Razorpay) { resolve(true); return }
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

function PaymentModal({ cert, onClose, onSuccess }) {
  const user = useAuthStore(s => s.user)
  const [loading, setLoading] = useState(false)

  const handlePayment = async () => {
    setLoading(true)
    try {
      // Load Razorpay SDK
      const loaded = await loadRazorpay()
      if (!loaded) {
        toast.error('Failed to load payment gateway. Check your internet connection.')
        setLoading(false)
        return
      }

      // Create order on backend
      const orderRes = await api.post('/payments/create-order', {
        certificationId: cert.id
      })
      const { orderId, amount, currency, keyId, certificationName, userName, userEmail } = orderRes.data

      // Open Razorpay checkout
      const options = {
        key: keyId,
        amount: amount,
        currency: currency,
        name: 'TradeMentor AI',
        description: `Certification: ${certificationName}`,
        image: '/favicon.svg',
        order_id: orderId,
        handler: async (response) => {
          try {
            // Verify payment on backend
            const verifyRes = await api.post('/payments/verify', {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            })
            toast.success(`🎉 ${verifyRes.data.certificationName} unlocked!`)
            onSuccess()
            onClose()
          } catch (err) {
            toast.error('Payment verification failed. Contact support.')
          }
        },
        prefill: {
          name: userName,
          email: userEmail,
        },
        theme: {
          color: '#00d4ff',
          backdrop_color: 'rgba(10,14,26,0.9)',
        },
        modal: {
          ondismiss: () => {
            setLoading(false)
            toast('Payment cancelled', { icon: 'ℹ️' })
          }
        }
      }

      const rzp = new window.Razorpay(options)
      rzp.on('payment.failed', (response) => {
        toast.error(`Payment failed: ${response.error.description}`)
        setLoading(false)
      })
      rzp.open()

    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to initialize payment')
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="glass-card neon-border-blue w-full max-w-md"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-cyber-border">
          <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-cyber-blue" />
            Unlock Certification
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {/* Cert preview */}
          <div className="flex items-center gap-4 p-4 rounded-xl bg-cyber-orange/10 border border-cyber-orange/30">
            <div className="text-4xl">
              {cert.badgeIcon === 'shield' ? '🛡️' :
               cert.badgeIcon === 'pipe' ? '🔧' :
               cert.badgeIcon === 'thermometer' ? '🌡️' :
               cert.badgeIcon === 'zap' ? '⚡' :
               cert.badgeIcon === 'wrench' ? '🔩' :
               cert.badgeIcon === 'cpu' ? '💻' : '🏆'}
            </div>
            <div>
              <p className="font-bold text-cyber-orange">{cert.certificationName}</p>
              <p className="text-xs text-slate-400 mt-0.5">{cert.description}</p>
            </div>
          </div>

          {/* Price */}
          <div className="text-center py-3">
            <p className="text-4xl font-bold text-cyber-blue font-mono">₹499</p>
            <p className="text-slate-400 text-sm mt-1">One-time payment · Lifetime access</p>
          </div>

          {/* Features */}
          <div className="space-y-2">
            {[
              'Official digital certificate',
              'Shareable badge for LinkedIn/Resume',
              'Permanent record in your profile',
              'Industry-recognized credential',
            ].map((f, i) => (
              <div key={i} className="flex items-center gap-2 text-sm text-slate-300">
                <CheckCircle className="w-4 h-4 text-cyber-green flex-shrink-0" />
                {f}
              </div>
            ))}
          </div>

          {/* Payment methods */}
          <div className="p-3 rounded-lg bg-cyber-darker/60 border border-cyber-border/50">
            <p className="text-xs text-slate-500 mb-2 text-center">Accepted payment methods</p>
            <div className="flex justify-center gap-3 text-xs text-slate-400 font-mono">
              <span className="px-2 py-1 rounded bg-cyber-border/30">UPI</span>
              <span className="px-2 py-1 rounded bg-cyber-border/30">Cards</span>
              <span className="px-2 py-1 rounded bg-cyber-border/30">NetBanking</span>
              <span className="px-2 py-1 rounded bg-cyber-border/30">Wallets</span>
            </div>
          </div>

          {/* Security note */}
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Shield className="w-3.5 h-3.5 text-cyber-green" />
            <span>Secured by Razorpay · 256-bit SSL encryption</span>
          </div>

          {/* Pay button */}
          <motion.button
            onClick={handlePayment}
            disabled={loading}
            className="btn-primary w-full flex items-center justify-center gap-2 py-3 text-base"
            whileTap={{ scale: 0.98 }}
          >
            {loading ? (
              <><div className="w-5 h-5 border-2 border-cyber-darker/30 border-t-cyber-darker rounded-full animate-spin" />
              Initializing payment...</>
            ) : (
              <><CreditCard className="w-5 h-5" />Pay ₹499 & Unlock</>
            )}
          </motion.button>
        </div>
      </motion.div>
    </div>
  )
}

export default function Certifications() {
  const qc = useQueryClient()
  const [payingCert, setPayingCert] = useState(null)

  const { data: certs = [], isLoading } = useQuery({
    queryKey: ['certifications'],
    queryFn: () => certificationsApi.getAll().then(r => r.data),
  })

  const awarded = certs.filter(c => c.status === 'AWARDED')
  const locked = certs.filter(c => c.status !== 'AWARDED')

  const getBadgeEmoji = (icon) => {
    const map = { shield: '🛡️', pipe: '🔧', thermometer: '🌡️', zap: '⚡', wrench: '🔩', cpu: '💻' }
    return map[icon] || '🏆'
  }

  if (isLoading) {
    return (
      <div className="page-container">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="glass-card h-40 animate-pulse bg-cyber-border/10" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="page-container space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-200 flex items-center gap-2">
          <Award className="w-6 h-6 text-cyber-orange" />Certifications
        </h1>
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <CheckCircle className="w-4 h-4 text-cyber-green" />
          <span>{awarded.length} / {certs.length} earned</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm text-slate-400">Overall Progress</p>
          <p className="text-sm font-mono text-cyber-blue">{awarded.length}/{certs.length}</p>
        </div>
        <div className="skill-bar h-3">
          <motion.div
            className="skill-bar-fill h-full"
            initial={{ width: 0 }}
            animate={{ width: `${certs.length ? (awarded.length / certs.length) * 100 : 0}%` }}
            transition={{ duration: 1.2 }}
          />
        </div>
        <p className="text-xs text-slate-500 mt-2">
          Earn XP by completing drills and projects, or unlock instantly via payment
        </p>
      </div>

      {/* Awarded certifications */}
      {awarded.length > 0 && (
        <div>
          <h2 className="section-title mb-4">
            <CheckCircle className="w-4 h-4 text-cyber-green" />Earned Certifications
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {awarded.map((cert, i) => (
              <motion.div
                key={cert.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.08 }}
                className="glass-card p-5 border-cyber-orange/30 bg-cyber-orange/5 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-cyber-orange/10 rounded-full -translate-y-1/2 translate-x-1/2" />
                <div className="flex items-start gap-4">
                  <div className="text-4xl flex-shrink-0">{getBadgeEmoji(cert.badgeIcon)}</div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-cyber-orange">{cert.certificationName}</p>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">{cert.description}</p>
                    {cert.awardedDate && (
                      <p className="text-xs text-slate-500 mt-2">
                        Awarded {format(new Date(cert.awardedDate), 'MMM dd, yyyy')}
                      </p>
                    )}
                  </div>
                </div>
                <div className="absolute top-3 right-3">
                  <CheckCircle className="w-5 h-5 text-cyber-green" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Locked certifications */}
      {locked.length > 0 && (
        <div>
          <h2 className="section-title mb-4">
            <Lock className="w-4 h-4 text-slate-500" />Available Certifications
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {locked.map((cert, i) => (
              <motion.div
                key={cert.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="glass-card p-5 hover:border-cyber-blue/30 transition-all group relative"
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className="text-4xl flex-shrink-0 grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 transition-all">
                    {getBadgeEmoji(cert.badgeIcon)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-300">{cert.certificationName}</p>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{cert.description}</p>
                  </div>
                  <Lock className="w-4 h-4 text-slate-600 flex-shrink-0" />
                </div>

                {/* Two unlock paths */}
                <div className="space-y-2">
                  {/* XP path */}
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-cyber-blue/5 border border-cyber-blue/20">
                    <div className="flex items-center gap-2">
                      <Zap className="w-3.5 h-3.5 text-cyber-blue" />
                      <span className="text-xs text-slate-400">Earn via XP</span>
                    </div>
                    <span className="text-xs text-cyber-blue font-mono font-bold">
                      {cert.requiredXp} XP
                    </span>
                  </div>

                  {/* Payment path */}
                  <motion.button
                    onClick={() => setPayingCert(cert)}
                    className="w-full flex items-center justify-between p-2.5 rounded-lg bg-cyber-orange/10 border border-cyber-orange/30 hover:bg-cyber-orange/20 transition-all group/btn"
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-3.5 h-3.5 text-cyber-orange" />
                      <span className="text-xs text-slate-300 group-hover/btn:text-cyber-orange transition-colors">
                        Unlock instantly
                      </span>
                    </div>
                    <span className="text-xs text-cyber-orange font-mono font-bold">₹499</span>
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Payment modal */}
      <AnimatePresence>
        {payingCert && (
          <PaymentModal
            cert={payingCert}
            onClose={() => setPayingCert(null)}
            onSuccess={() => qc.invalidateQueries(['certifications'])}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
