import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle, XCircle } from 'lucide-react'
import { authApi } from '../../api/auth'

export default function VerifyEmail() {
  const [params] = useSearchParams()
  const [status, setStatus] = useState('loading')
  const token = params.get('token')

  useEffect(() => {
    if (!token) { setStatus('error'); return }
    authApi.verifyEmail(token)
      .then(() => setStatus('success'))
      .catch(() => setStatus('error'))
  }, [token])

  return (
    <div className="min-h-screen bg-cyber-dark flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="glass-card neon-border-blue p-10 text-center max-w-sm w-full">
        {status === 'loading' && (
          <><div className="w-12 h-12 border-2 border-cyber-blue/30 border-t-cyber-blue rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Verifying your email...</p></>
        )}
        {status === 'success' && (
          <><CheckCircle className="w-12 h-12 text-cyber-green mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-slate-200 mb-2">Email Verified!</h2>
          <p className="text-slate-400 text-sm mb-6">Your account is now fully activated.</p>
          <Link to="/login" className="btn-primary inline-block">Go to Login</Link></>
        )}
        {status === 'error' && (
          <><XCircle className="w-12 h-12 text-cyber-red mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-slate-200 mb-2">Verification Failed</h2>
          <p className="text-slate-400 text-sm mb-6">Invalid or expired token.</p>
          <Link to="/login" className="btn-secondary inline-block">Back to Login</Link></>
        )}
      </motion.div>
    </div>
  )
}
