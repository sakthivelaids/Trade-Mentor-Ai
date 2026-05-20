import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Trophy, Medal, Zap, Crown } from 'lucide-react'
import { leaderboardApi } from '../api/index'
import useAuthStore from '../store/authStore'

function RankIcon({ rank }) {
  if (rank === 1) return <Crown className="w-5 h-5 text-yellow-400" />
  if (rank === 2) return <Medal className="w-5 h-5 text-slate-300" />
  if (rank === 3) return <Medal className="w-5 h-5 text-amber-600" />
  return <span className="text-sm font-mono text-slate-500 w-5 text-center">#{rank}</span>
}

export default function Leaderboard() {
  const user = useAuthStore(s => s.user)

  const { data: entries = [], isLoading } = useQuery({
    queryKey: ['leaderboard'],
    queryFn: () => leaderboardApi.get().then(r => r.data),
    staleTime: 60000,
  })

  return (
    <div className="page-container space-y-6">
      <h1 className="text-2xl font-bold text-slate-200 flex items-center gap-2">
        <Trophy className="w-6 h-6 text-cyber-orange" />Leaderboard
      </h1>

      {/* Top 3 podium */}
      {entries.length >= 3 && (
        <div className="grid grid-cols-3 gap-4 mb-2">
          {[entries[1], entries[0], entries[2]].map((entry, i) => {
            const positions = [1, 0, 2]
            const heights = ['h-24', 'h-32', 'h-20']
            const colors = ['text-slate-300', 'text-yellow-400', 'text-amber-600']
            const bgColors = ['bg-slate-700/30', 'bg-yellow-500/10', 'bg-amber-700/20']
            const borders = ['border-slate-600/30', 'border-yellow-500/30', 'border-amber-600/30']
            if (!entry) return <div key={i} />
            return (
              <motion.div key={entry.userId} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`glass-card p-4 text-center flex flex-col items-center justify-end ${heights[i]} ${bgColors[i]} border ${borders[i]}`}>
                <div className={`w-10 h-10 rounded-full border-2 ${borders[i]} flex items-center justify-center text-sm font-bold ${colors[i]} mb-2`}>
                  {entry.firstName?.[0]}{entry.lastName?.[0]}
                </div>
                <p className="text-xs font-semibold text-slate-200 truncate w-full">{entry.firstName} {entry.lastName?.[0]}.</p>
                <p className={`text-xs font-mono font-bold ${colors[i]}`}>{(entry.totalXp || 0).toLocaleString()} XP</p>
                <RankIcon rank={entry.rank || positions[i] + 1} />
              </motion.div>
            )
          })}
        </div>
      )}

      {/* Full list */}
      <div className="glass-card overflow-hidden">
        <div className="grid grid-cols-12 gap-2 px-5 py-3 border-b border-cyber-border text-xs text-slate-500 uppercase tracking-wider font-mono">
          <div className="col-span-1">Rank</div>
          <div className="col-span-5">Apprentice</div>
          <div className="col-span-2 text-right">XP</div>
          <div className="col-span-2 text-right hidden sm:block">Drills</div>
          <div className="col-span-2 text-right hidden sm:block">Projects</div>
        </div>

        {isLoading ? (
          <div className="space-y-1 p-3">
            {[...Array(10)].map((_, i) => <div key={i} className="h-12 rounded animate-pulse bg-cyber-border/10" />)}
          </div>
        ) : entries.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <Trophy className="w-10 h-10 mx-auto mb-2 opacity-20" />
            <p>No rankings yet. Complete drills to appear here!</p>
          </div>
        ) : (
          <div>
            {entries.map((entry, i) => {
              const isMe = entry.userId === user?.id
              return (
                <motion.div key={entry.userId} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className={`grid grid-cols-12 gap-2 px-5 py-3.5 border-b border-cyber-border/30 last:border-0 transition-colors
                    ${isMe ? 'bg-cyber-blue/10 border-cyber-blue/20' : 'hover:bg-white/2'}`}>
                  <div className="col-span-1 flex items-center">
                    <RankIcon rank={entry.rank || i + 1} />
                  </div>
                  <div className="col-span-5 flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0
                      ${isMe ? 'bg-cyber-blue/20 border border-cyber-blue/40 text-cyber-blue' : 'bg-cyber-border text-slate-400'}`}>
                      {entry.firstName?.[0]}{entry.lastName?.[0]}
                    </div>
                    <div className="min-w-0">
                      <p className={`text-sm font-medium truncate ${isMe ? 'text-cyber-blue' : 'text-slate-200'}`}>
                        {entry.firstName} {entry.lastName}
                        {isMe && <span className="ml-1 text-xs text-cyber-blue/60">(you)</span>}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{entry.tradeCategory || 'General'}</p>
                    </div>
                  </div>
                  <div className="col-span-2 flex items-center justify-end">
                    <span className="xp-pill text-xs">{(entry.totalXp || 0).toLocaleString()}</span>
                  </div>
                  <div className="col-span-2 hidden sm:flex items-center justify-end text-sm text-slate-400 font-mono">
                    {entry.drillsCompleted || 0}
                  </div>
                  <div className="col-span-2 hidden sm:flex items-center justify-end text-sm text-slate-400 font-mono">
                    {entry.projectsCompleted || 0}
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
