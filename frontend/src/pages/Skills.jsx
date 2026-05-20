import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { BarChart3, TrendingUp, Star } from 'lucide-react'
import { skillsApi } from '../api/index'
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell
} from 'recharts'

const SKILL_ICONS = {
  ELECTRICAL_WIRING: '⚡', TRANSFORMER_DIAGNOSTICS: '🔌', HVAC_DIAGNOSTICS: '❄️',
  PLUMBING: '🔧', WELDING: '🔥', SAFETY_COMPLIANCE: '🛡️',
  TROUBLESHOOTING: '🔍', MOTOR_REPAIR: '⚙️', HYDRAULIC_SYSTEMS: '💧',
}

const SKILL_COLORS = [
  '#00d4ff', '#ff6b00', '#00ff88', '#8b5cf6', '#ff3366',
  '#00d4ff', '#ff6b00', '#00ff88', '#8b5cf6'
]

function LevelBadge({ level }) {
  const colors = ['', 'text-slate-400', 'text-cyber-green', 'text-cyber-blue', 'text-cyber-orange', 'text-cyber-purple',
    'text-yellow-400', 'text-pink-400', 'text-red-400', 'text-white', 'text-yellow-300']
  return (
    <span className={`text-xs font-mono font-bold ${colors[Math.min(level, 10)] || 'text-slate-400'}`}>
      LVL {level}
    </span>
  )
}

export default function Skills() {
  const { t } = useTranslation()

  const { data: skills = [], isLoading } = useQuery({
    queryKey: ['skills'],
    queryFn: () => skillsApi.getAll().then(r => r.data),
  })

  const radarData = skills.map(s => ({
    skill: s.displayName?.split(' ')[0] || s.skillName.split('_')[0],
    value: Math.round(Number(s.score) || 0),
    fullMark: 100,
  }))

  const barData = skills.map(s => ({
    name: s.displayName?.split(' ').slice(0, 2).join(' ') || s.skillName,
    xp: s.xp || 0,
    level: s.level || 1,
  }))

  const totalXp = skills.reduce((sum, s) => sum + (s.xp || 0), 0)
  const avgScore = skills.length ? (skills.reduce((sum, s) => sum + Number(s.score || 0), 0) / skills.length).toFixed(1) : 0
  const maxLevel = skills.length ? Math.max(...skills.map(s => s.level || 1)) : 1

  if (isLoading) {
    return (
      <div className="page-container">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(9)].map((_, i) => <div key={i} className="glass-card h-32 animate-pulse bg-cyber-border/10" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="page-container space-y-6">
      <h1 className="text-2xl font-bold text-slate-200 flex items-center gap-2">
        <BarChart3 className="w-6 h-6 text-cyber-blue" />{t('skills.title')}
      </h1>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Skill XP', value: totalXp.toLocaleString(), color: 'text-cyber-blue' },
          { label: 'Avg Score', value: `${avgScore}/100`, color: 'text-cyber-green' },
          { label: 'Highest Level', value: `Level ${maxLevel}`, color: 'text-cyber-orange' },
        ].map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }} className="stat-card text-center">
            <p className={`text-xl font-bold font-mono ${s.color}`}>{s.value}</p>
            <p className="text-xs text-slate-500 mt-1">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Radar */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
          className="glass-card p-5">
          <h2 className="section-title mb-4">
            <TrendingUp className="w-4 h-4 text-cyber-blue" />Skill Radar
          </h2>
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#1e2d4a" />
              <PolarAngleAxis dataKey="skill" tick={{ fill: '#64748b', fontSize: 10 }} />
              <Radar name="Score" dataKey="value" stroke="#00d4ff" fill="#00d4ff" fillOpacity={0.2} strokeWidth={2} />
              <Tooltip contentStyle={{ background: '#0f1629', border: '1px solid #1e2d4a', borderRadius: '8px', color: '#e2e8f0', fontSize: '12px' }} />
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Bar chart */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 }}
          className="glass-card p-5">
          <h2 className="section-title mb-4">
            <Star className="w-4 h-4 text-cyber-orange" />XP by Skill
          </h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={barData} margin={{ left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2d4a" />
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 9 }} angle={-30} textAnchor="end" height={50} />
              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#0f1629', border: '1px solid #1e2d4a', borderRadius: '8px', color: '#e2e8f0', fontSize: '12px' }} />
              <Bar dataKey="xp" radius={[4, 4, 0, 0]}>
                {barData.map((_, i) => <Cell key={i} fill={SKILL_COLORS[i % SKILL_COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Skill cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {skills.map((skill, i) => (
          <motion.div key={skill.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.05 }}
            className="glass-card p-5 hover:border-cyber-blue/30 transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">{SKILL_ICONS[skill.skillName] || '🔧'}</span>
                <div>
                  <p className="text-sm font-semibold text-slate-200">{skill.displayName}</p>
                  <LevelBadge level={skill.level || 1} />
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold font-mono text-cyber-blue">{Math.round(Number(skill.score) || 0)}</p>
                <p className="text-xs text-slate-500">/ 100</p>
              </div>
            </div>

            {/* Progress bar */}
            <div className="mb-2">
              <div className="flex justify-between text-xs text-slate-500 mb-1">
                <span>Level Progress</span>
                <span>{Math.round(Number(skill.progressPercentage) || 0)}%</span>
              </div>
              <div className="skill-bar">
                <motion.div
                  className="skill-bar-fill"
                  style={{ background: `linear-gradient(90deg, ${SKILL_COLORS[i % SKILL_COLORS.length]}, ${SKILL_COLORS[(i + 1) % SKILL_COLORS.length]})` }}
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.round(Number(skill.progressPercentage) || 0)}%` }}
                  transition={{ duration: 1, delay: 0.3 + i * 0.05 }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="xp-pill">{(skill.xp || 0).toLocaleString()} XP</span>
              <span>Updated {skill.lastUpdated ? new Date(skill.lastUpdated).toLocaleDateString() : 'Never'}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
