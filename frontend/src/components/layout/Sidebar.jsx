import { NavLink, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import {
  LayoutDashboard, FolderKanban, Zap, ClipboardList, BarChart3,
  Cpu, MessageSquare, Trophy, Award, User, LogOut, X, Wrench
} from 'lucide-react'
import useAuthStore from '../../store/authStore'
import { authApi } from '../../api/auth'
import toast from 'react-hot-toast'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, key: 'dashboard' },
  { to: '/projects', icon: FolderKanban, key: 'projects' },
  { to: '/drills', icon: Zap, key: 'drills' },
  { to: '/field-logs', icon: ClipboardList, key: 'fieldLogs' },
  { to: '/skills', icon: BarChart3, key: 'skills' },
  { to: '/lab', icon: Cpu, key: 'lab' },
  { to: '/chatbot', icon: MessageSquare, key: 'chatbot' },
  { to: '/leaderboard', icon: Trophy, key: 'leaderboard' },
  { to: '/certifications', icon: Award, key: 'certifications' },
  { to: '/profile', icon: User, key: 'profile' },
]

export default function Sidebar({ onClose }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()

  const handleLogout = async () => {
    try { await authApi.logout() } catch {}
    logout()
    navigate('/login')
    toast.success('Logged out successfully')
  }

  return (
    <div className="w-64 h-full bg-cyber-card border-r border-cyber-border flex flex-col">
      {/* Logo */}
      <div className="flex items-center justify-between p-5 border-b border-cyber-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-cyber-blue/20 border border-cyber-blue/40 flex items-center justify-center">
            <Wrench className="w-4 h-4 text-cyber-blue" />
          </div>
          <div>
            <p className="text-sm font-bold text-cyber-blue font-mono tracking-wider">TRADEMENTOR</p>
            <p className="text-xs text-slate-500 font-mono">AI PLATFORM</p>
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200 lg:hidden">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* User info */}
      <div className="px-4 py-3 border-b border-cyber-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyber-blue/30 to-cyber-orange/30 border border-cyber-border flex items-center justify-center text-sm font-bold text-cyber-blue">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-200 truncate">{user?.firstName} {user?.lastName}</p>
            <p className="text-xs text-slate-500 truncate">{user?.tradeCategory || 'Apprentice'}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg mb-0.5 text-sm font-medium transition-all duration-150 group
              ${isActive
                ? 'bg-cyber-blue/15 text-cyber-blue border border-cyber-blue/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-cyber-blue' : 'text-slate-500 group-hover:text-slate-300'}`} />
                <span>{t(`nav.${item.key}`)}</span>
                {isActive && (
                  <motion.div
                    layoutId="activeNav"
                    className="ml-auto w-1.5 h-1.5 rounded-full bg-cyber-blue"
                  />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-cyber-border">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:text-cyber-red hover:bg-cyber-red/10 transition-all duration-150"
        >
          <LogOut className="w-4 h-4" />
          <span>{t('nav.logout')}</span>
        </button>
      </div>
    </div>
  )
}
