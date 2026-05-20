import { Menu, Bell, Globe } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import useAuthStore from '../../store/authStore'

const LANGUAGES = [
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'ta', label: 'TA', name: 'தமிழ்' },
  { code: 'hi', label: 'HI', name: 'हिंदी' },
  { code: 'es', label: 'ES', name: 'Español' },
  { code: 'fr', label: 'FR', name: 'Français' },
  { code: 'ar', label: 'AR', name: 'العربية' },
]

export default function TopBar({ onMenuClick }) {
  const { i18n } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const [langOpen, setLangOpen] = useState(false)

  const currentLang = LANGUAGES.find(l => l.code === i18n.language) || LANGUAGES[0]

  return (
    <header className="h-14 bg-cyber-card/80 backdrop-blur-sm border-b border-cyber-border flex items-center justify-between px-4 flex-shrink-0">
      {/* Left */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-colors"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="hidden sm:flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-cyber-green animate-pulse" />
          <span className="text-xs text-slate-500 font-mono">SYSTEM ONLINE</span>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">
        {/* Language switcher */}
        <div className="relative">
          <button
            onClick={() => setLangOpen(!langOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent hover:border-cyber-border transition-all"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{currentLang.label}</span>
          </button>
          {langOpen && (
            <div className="absolute right-0 top-full mt-1 w-36 bg-cyber-card border border-cyber-border rounded-lg shadow-glass z-50 overflow-hidden">
              {LANGUAGES.map(lang => (
                <button
                  key={lang.code}
                  onClick={() => { i18n.changeLanguage(lang.code); setLangOpen(false) }}
                  className={`w-full flex items-center gap-2 px-3 py-2 text-xs hover:bg-white/5 transition-colors
                    ${i18n.language === lang.code ? 'text-cyber-blue' : 'text-slate-400'}`}
                >
                  <span className="font-mono font-bold w-6">{lang.label}</span>
                  <span>{lang.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Notifications placeholder */}
        <button className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-colors relative">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-cyber-orange" />
        </button>

        {/* User avatar */}
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyber-blue/30 to-cyber-orange/30 border border-cyber-border flex items-center justify-center text-xs font-bold text-cyber-blue">
          {user?.firstName?.[0]}{user?.lastName?.[0]}
        </div>
      </div>
    </header>
  )
}
