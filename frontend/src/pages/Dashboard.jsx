import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Zap, FolderKanban, Trophy, Clock, Star, TrendingUp, Award, Activity } from 'lucide-react'
import { dashboardApi } from '../api/index'
import useAuthStore from '../store/authStore'
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts'
import { Link } from 'react-router-dom'
import { format } from 'date-fns'

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.3 } }),
}

function StatCard({ icon: Icon, label, value, color, index }) {
  return (
    <motion.div custom={index} variants={cardVariants} initial="hidden" animate="visible"
      className="stat-card group">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">{label}</p>
          <p className={`text-2xl font-bold font-mono ${color}`}>{value}</p>
        </div>
        <div className={`p-2.5 rounded-lg bg-current/10 ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </motion.div>
  )
}

function DifficultyBadge({ difficulty }) {
  const cls = {
    BEGINNER: 'difficulty-beginner', INTERMEDIATE: 'difficulty-intermediate',
    ADVANCED: 'difficulty-advanced', EXPERT: 'difficulty-expert',
  }[difficulty] || 'difficulty-beginner'
  return <span className={`text-xs px-2 py-0.5 rounded border font-mono ${cls}`}>{difficulty}</span>
}

function StatusBadge({ status }) {
  const cls = {
    ASSIGNED: 'status-assigned', IN_PROGRESS: 'status-in_progress',
    COMPLETED: 'status-completed', OVERDUE: 'status-overdue',
  }[status] || 'status-assigned'
  return <span className={`text-xs px-2 py-0.5 rounded border font-mono ${cls}`}>{status?.replace('_', ' ')}</span>
}

export default function Dashboard() {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => dashboardApi.get().then(r => r.data),
    staleTime: 60000,
  })

  const radarData = data?.skills?.map(s => ({
    skill: s.displayName?.split(' ')[0] || s.skillName,
    value: Number(s.score) || 0,
  })) || []

  if (isLoading) {
    return (
      <div className="page-container">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="stat-card animate-pulse h-24 bg-cyber-border/20" />
          ))}
        </div>
      </div>
    )
  }

  const stats = data?.stats || {}

  return (
    <div className="page-container space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-200">
            {t('dashboard.welcome')}, <span className="text-gradient-blue">{user?.firstName}</span>
          </h1>
          <p className="text-slate-500 text-sm mt-0.5 font-mono">
            {user?.tradeCategory || 'Industrial'} Apprentice · Level {stats.level || 1}
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-2 xp-pill text-sm px-3 py-1.5">
          <Zap className="w-4 h-4" />
          <span className="font-bold">{(stats.totalXp || 0).toLocaleString()} XP</span>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard index={0} icon={Zap} label={t('dashboard.totalXp')} value={(stats.totalXp || 0).toLocaleString()} color="text-cyber-blue" />
        <StatCard index={1} icon={FolderKanban} label={t('dashboard.projectsCompleted')} value={stats.projectsCompleted || 0} color="text-cyber-orange" />
        <StatCard index={2} icon={Trophy} label={t('dashboard.drillsCompleted')} value={stats.drillsCompleted || 0} color="text-cyber-green" />
        <StatCard index={3} icon={Clock} label={t('dashboard.hoursLogged')} value={`${(stats.totalHoursLogged || 0).toFixed(1)}h`} color="text-cyber-purple" />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Skill radar */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
          className="glass-card p-5 lg:col-span-1">
          <h2 className="section-title mb-4">
            <TrendingUp className="w-4 h-4 text-cyber-blue" />
            Skill Radar
          </h2>
          {radarData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#1e2d4a" />
                <PolarAngleAxis dataKey="skill" tick={{ fill: '#64748b', fontSize: 10 }} />
                <Radar name="Skills" dataKey="value" stroke="#00d4ff" fill="#00d4ff" fillOpacity={0.15} strokeWidth={2} />
                <Tooltip contentStyle={{ background: '#0f1629', border: '1px solid #1e2d4a', borderRadius: '8px', color: '#e2e8f0' }} />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[220px] flex items-center justify-center text-slate-500 text-sm">
              Complete drills to build your skill profile
            </div>
          )}
        </motion.div>

        {/* Recent projects */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="glass-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">
              <FolderKanban className="w-4 h-4 text-cyber-orange" />
              {t('dashboard.recentProjects')}
            </h2>
            <Link to="/projects" className="text-xs text-cyber-blue hover:text-cyber-blue/80 transition-colors">View all →</Link>
          </div>
          {data?.recentProjects?.length > 0 ? (
            <div className="space-y-3">
              {data.recentProjects.map(p => (
                <div key={p.id} className="flex items-center justify-between p-3 rounded-lg bg-cyber-darker/50 border border-cyber-border/50 hover:border-cyber-border transition-colors">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-200 truncate">{p.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{p.tradeCategory}</p>
                  </div>
                  <div className="flex items-center gap-2 ml-3 flex-shrink-0">
                    <DifficultyBadge difficulty={p.difficulty} />
                    <StatusBadge status={p.status} />
                    <span className="xp-pill text-xs">{p.xpReward} XP</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-slate-500 text-sm">
              <FolderKanban className="w-8 h-8 mx-auto mb-2 opacity-30" />
              No projects yet. <Link to="/projects" className="text-cyber-blue">Create one →</Link>
            </div>
          )}
        </motion.div>
      </div>

      {/* Bottom grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pending drills */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">
              <Zap className="w-4 h-4 text-cyber-blue" />
              {t('dashboard.pendingDrills')}
            </h2>
            <Link to="/drills" className="text-xs text-cyber-blue hover:text-cyber-blue/80 transition-colors">Start →</Link>
          </div>
          {data?.pendingDrills?.length > 0 ? (
            <div className="space-y-2">
              {data.pendingDrills.map(d => (
                <Link key={d.id} to="/drills"
                  className="flex items-center justify-between p-3 rounded-lg bg-cyber-darker/50 border border-cyber-border/50 hover:border-cyber-blue/30 transition-all group">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-slate-200 truncate group-hover:text-cyber-blue transition-colors">{d.scenarioTitle}</p>
                    <p className="text-xs text-slate-500">{d.tradeCategory}</p>
                  </div>
                  <span className="xp-pill text-xs ml-2 flex-shrink-0">{d.xpReward} XP</span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-slate-500 text-sm">
              <Zap className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <Link to="/drills" className="text-cyber-blue">Get a new drill →</Link>
            </div>
          )}
        </motion.div>

        {/* Certifications */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
          className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">
              <Award className="w-4 h-4 text-cyber-orange" />
              {t('dashboard.certifications')}
            </h2>
            <Link to="/certifications" className="text-xs text-cyber-blue hover:text-cyber-blue/80 transition-colors">View all →</Link>
          </div>
          <div className="space-y-2">
            {(data?.certifications || []).slice(0, 4).map(c => (
              <div key={c.id} className={`flex items-center gap-3 p-2.5 rounded-lg border ${c.status === 'AWARDED' ? 'badge-awarded' : 'badge-locked'}`}>
                <Award className="w-4 h-4 flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium truncate">{c.certificationName}</p>
                  <p className="text-xs opacity-60">{c.requiredXp} XP required</p>
                </div>
                {c.status === 'AWARDED' && <Star className="w-3.5 h-3.5 text-cyber-orange flex-shrink-0" />}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Recent XP activity */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="glass-card p-5">
          <h2 className="section-title mb-4">
            <Activity className="w-4 h-4 text-cyber-green" />
            {t('dashboard.recentActivity')}
          </h2>
          {data?.recentXpHistory?.length > 0 ? (
            <div className="space-y-2">
              {data.recentXpHistory.slice(0, 6).map(x => (
                <div key={x.id} className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 truncate flex-1 mr-2">{x.action}</span>
                  <span className="text-cyber-green font-mono font-bold flex-shrink-0">+{x.xpGained}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-slate-500 text-sm">
              <Activity className="w-8 h-8 mx-auto mb-2 opacity-30" />
              No activity yet
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
