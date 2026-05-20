import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { User, Mail, Globe, Wrench, Save, Shield } from 'lucide-react'
import useAuthStore from '../store/authStore'
import api from '../api/axios'
import toast from 'react-hot-toast'

const TRADES = ['ELECTRICAL', 'HVAC', 'PLUMBING', 'WELDING', 'MOTOR_REPAIR', 'HYDRAULICS', 'GENERAL']
const LANGUAGES = [
  { code: 'en', name: 'English' }, { code: 'ta', name: 'தமிழ்' },
  { code: 'hi', name: 'हिंदी' }, { code: 'es', name: 'Español' },
  { code: 'fr', name: 'Français' }, { code: 'ar', name: 'العربية' },
]

export default function Profile() {
  const { t, i18n } = useTranslation()
  const { user, updateUser } = useAuthStore()
  const [form, setForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    tradeCategory: user?.tradeCategory || '',
    preferredLanguage: user?.preferredLanguage || 'en',
  })
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [saving, setSaving] = useState(false)
  const [savingPw, setSavingPw] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await api.put('/auth/profile', form)
      updateUser({ ...user, ...form })
      i18n.changeLanguage(form.preferredLanguage)
      toast.success('Profile updated!')
    } catch {}
    finally { setSaving(false) }
  }

  const handlePasswordChange = async () => {
    if (pwForm.newPassword !== pwForm.confirmPassword) { toast.error('Passwords do not match'); return }
    if (pwForm.newPassword.length < 8) { toast.error('Password must be at least 8 characters'); return }
    setSavingPw(true)
    try {
      await api.post('/auth/change-password', { currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword })
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      toast.success('Password changed successfully!')
    } catch {}
    finally { setSavingPw(false) }
  }

  return (
    <div className="page-container space-y-6 max-w-2xl">
      <h1 className="text-2xl font-bold text-slate-200 flex items-center gap-2">
        <User className="w-6 h-6 text-cyber-blue" />{t('nav.profile')}
      </h1>

      {/* Avatar */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-cyber-blue/30 to-cyber-orange/30 border-2 border-cyber-border flex items-center justify-center text-2xl font-bold text-cyber-blue">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div>
            <h2 className="text-xl font-semibold text-slate-200">{user?.firstName} {user?.lastName}</h2>
            <p className="text-slate-400 text-sm">{user?.email}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs px-2 py-0.5 rounded border border-cyber-blue/30 text-cyber-blue font-mono">{user?.role}</span>
              {user?.emailVerified && <span className="text-xs px-2 py-0.5 rounded border border-cyber-green/30 text-cyber-green font-mono">VERIFIED</span>}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Profile form */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="glass-card p-6 space-y-4">
        <h2 className="section-title">
          <User className="w-4 h-4 text-cyber-blue" />Personal Information
        </h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1.5 uppercase tracking-wider">First Name</label>
            <input value={form.firstName} onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))}
              className="input-cyber" />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1.5 uppercase tracking-wider">Last Name</label>
            <input value={form.lastName} onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))}
              className="input-cyber" />
          </div>
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1.5 uppercase tracking-wider flex items-center gap-1">
            <Wrench className="w-3 h-3" />Trade Category
          </label>
          <select value={form.tradeCategory} onChange={e => setForm(f => ({ ...f, tradeCategory: e.target.value }))}
            className="input-cyber">
            <option value="">Select trade</option>
            {TRADES.map(t => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1.5 uppercase tracking-wider flex items-center gap-1">
            <Globe className="w-3 h-3" />Preferred Language
          </label>
          <select value={form.preferredLanguage} onChange={e => setForm(f => ({ ...f, preferredLanguage: e.target.value }))}
            className="input-cyber">
            {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.name}</option>)}
          </select>
        </div>
        <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
          <Save className="w-4 h-4" />{saving ? 'Saving...' : 'Save Changes'}
        </button>
      </motion.div>

      {/* Password change */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="glass-card p-6 space-y-4">
        <h2 className="section-title">
          <Shield className="w-4 h-4 text-cyber-orange" />Change Password
        </h2>
        <div>
          <label className="block text-xs text-slate-400 mb-1.5 uppercase tracking-wider">Current Password</label>
          <input type="password" value={pwForm.currentPassword}
            onChange={e => setPwForm(f => ({ ...f, currentPassword: e.target.value }))}
            className="input-cyber" placeholder="••••••••" />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1.5 uppercase tracking-wider">New Password</label>
          <input type="password" value={pwForm.newPassword}
            onChange={e => setPwForm(f => ({ ...f, newPassword: e.target.value }))}
            className="input-cyber" placeholder="Min 8 characters" />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1.5 uppercase tracking-wider">Confirm New Password</label>
          <input type="password" value={pwForm.confirmPassword}
            onChange={e => setPwForm(f => ({ ...f, confirmPassword: e.target.value }))}
            className="input-cyber" placeholder="••••••••" />
        </div>
        <button onClick={handlePasswordChange} disabled={savingPw} className="btn-orange flex items-center gap-2">
          <Shield className="w-4 h-4" />{savingPw ? 'Updating...' : 'Update Password'}
        </button>
      </motion.div>
    </div>
  )
}
