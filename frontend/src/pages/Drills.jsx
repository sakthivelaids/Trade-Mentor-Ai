import { useState, useEffect, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Zap, Clock, CheckCircle, XCircle, Shield, ChevronRight, RefreshCw, Trophy } from 'lucide-react'
import { drillsApi } from '../api/index'
import useAuthStore from '../store/authStore'
import toast from 'react-hot-toast'

const TRADES = ['ELECTRICAL', 'HVAC', 'PLUMBING', 'WELDING', 'MOTOR_REPAIR', 'HYDRAULICS']
const DIFFICULTIES = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']

function DifficultyBadge({ d }) {
  const cls = { BEGINNER: 'difficulty-beginner', INTERMEDIATE: 'difficulty-intermediate', ADVANCED: 'difficulty-advanced', EXPERT: 'difficulty-expert' }[d] || 'difficulty-beginner'
  return <span className={`text-xs px-2 py-0.5 rounded border font-mono ${cls}`}>{d}</span>
}

export default function Drills() {
  const { t } = useTranslation()
  const user = useAuthStore(s => s.user)
  const qc = useQueryClient()
  const [activeDrill, setActiveDrill] = useState(null)
  const [selectedAnswer, setSelectedAnswer] = useState(null)
  const [submitted, setSubmitted] = useState(false)
  const [timer, setTimer] = useState(0)
  const [category, setCategory] = useState(user?.tradeCategory || 'ELECTRICAL')
  const [difficulty, setDifficulty] = useState('BEGINNER')
  const timerRef = useRef(null)

  // History
  const { data: history } = useQuery({
    queryKey: ['drills-history'],
    queryFn: () => drillsApi.getAll({ size: 10 }).then(r => r.data),
  })

  // Start timer when drill is active
  useEffect(() => {
    if (activeDrill && !submitted) {
      timerRef.current = setInterval(() => setTimer(t => t + 1), 1000)
    }
    return () => clearInterval(timerRef.current)
  }, [activeDrill, submitted])

  const newDrillMutation = useMutation({
    mutationFn: () => drillsApi.getNew(category, difficulty).then(r => r.data),
    onSuccess: (drill) => {
      setActiveDrill(drill)
      setSelectedAnswer(null)
      setSubmitted(false)
      setTimer(0)
    },
    onError: () => toast.error('Failed to load drill'),
  })

  const completeMutation = useMutation({
    mutationFn: ({ id, answer, time }) => drillsApi.complete(id, answer, time).then(r => r.data),
    onSuccess: (result) => {
      setActiveDrill(result)
      setSubmitted(true)
      clearInterval(timerRef.current)
      qc.invalidateQueries(['drills-history'])
      qc.invalidateQueries(['dashboard'])
      if (result.score === 100) toast.success(`Perfect score! +${result.xpEarned} XP`, { icon: '🏆' })
      else if (result.correctAnswer === selectedAnswer) toast.success(`Correct! +${result.xpEarned} XP`)
      else toast.error('Incorrect. Review the explanation.')
    },
  })

  const handleSubmit = () => {
    if (selectedAnswer === null) { toast.error('Select an answer first'); return }
    completeMutation.mutate({ id: activeDrill.id, answer: selectedAnswer, time: timer })
  }

  const formatTime = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`

  return (
    <div className="page-container space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-200 flex items-center gap-2">
          <Zap className="w-6 h-6 text-cyber-blue" />{t('drills.title')}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Drill panel */}
        <div className="lg:col-span-2 space-y-4">
          {/* Controls */}
          {!activeDrill && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
              <h2 className="text-lg font-semibold text-slate-200 mb-4">Start a New Drill</h2>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-xs text-slate-400 mb-2 uppercase tracking-wider">Trade Category</label>
                  <select value={category} onChange={e => setCategory(e.target.value)} className="input-cyber">
                    {TRADES.map(t => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-2 uppercase tracking-wider">Difficulty</label>
                  <select value={difficulty} onChange={e => setDifficulty(e.target.value)} className="input-cyber">
                    {DIFFICULTIES.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>
              <button onClick={() => newDrillMutation.mutate()} disabled={newDrillMutation.isPending}
                className="btn-primary w-full flex items-center justify-center gap-2">
                {newDrillMutation.isPending ? (
                  <><div className="w-4 h-4 border-2 border-cyber-darker/30 border-t-cyber-darker rounded-full animate-spin" />Generating drill...</>
                ) : (
                  <><Zap className="w-4 h-4" />{t('drills.startDrill')}</>
                )}
              </button>
            </motion.div>
          )}

          {/* Active drill */}
          <AnimatePresence mode="wait">
            {activeDrill && (
              <motion.div key={activeDrill.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                className="glass-card neon-border-blue p-6 space-y-5">
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <DifficultyBadge d={activeDrill.difficulty} />
                      <span className="text-xs text-slate-500 font-mono">{activeDrill.tradeCategory}</span>
                    </div>
                    <h2 className="text-lg font-semibold text-slate-200">{activeDrill.scenarioTitle}</h2>
                  </div>
                  {!submitted && (
                    <div className="flex items-center gap-1.5 text-cyber-orange font-mono text-sm bg-cyber-orange/10 border border-cyber-orange/30 px-3 py-1.5 rounded-lg">
                      <Clock className="w-4 h-4" />{formatTime(timer)}
                    </div>
                  )}
                </div>

                {/* Scenario */}
                <div className="p-4 rounded-lg bg-cyber-darker/60 border border-cyber-border/50">
                  <p className="text-sm text-slate-300 leading-relaxed">{activeDrill.scenarioDescription}</p>
                </div>

                {/* Symptoms */}
                {activeDrill.symptoms?.length > 0 && (
                  <div>
                    <p className="text-xs text-slate-400 uppercase tracking-wider mb-2">{t('drills.symptoms')}</p>
                    <ul className="space-y-1.5">
                      {activeDrill.symptoms.map((s, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                          <ChevronRight className="w-4 h-4 text-cyber-orange flex-shrink-0 mt-0.5" />{s}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Options */}
                <div>
                  <p className="text-xs text-slate-400 uppercase tracking-wider mb-3">{t('drills.selectAnswer')}</p>
                  <div className="space-y-2">
                    {activeDrill.options?.map((opt) => {
                      let cls = 'border-cyber-border/50 text-slate-300 hover:border-cyber-blue/40 hover:bg-cyber-blue/5'
                      if (submitted) {
                        if (opt.id === activeDrill.correctAnswer) cls = 'border-cyber-green/60 bg-cyber-green/10 text-cyber-green'
                        else if (opt.id === selectedAnswer && opt.id !== activeDrill.correctAnswer) cls = 'border-cyber-red/60 bg-cyber-red/10 text-cyber-red'
                        else cls = 'border-cyber-border/30 text-slate-500'
                      } else if (selectedAnswer === opt.id) {
                        cls = 'border-cyber-blue/60 bg-cyber-blue/10 text-cyber-blue'
                      }
                      return (
                        <button key={opt.id} onClick={() => !submitted && setSelectedAnswer(opt.id)} disabled={submitted}
                          className={`w-full text-left p-3.5 rounded-lg border transition-all text-sm ${cls}`}>
                          <span className="font-mono text-xs mr-2 opacity-60">{String.fromCharCode(65 + opt.id)}.</span>
                          {opt.text}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Submit / Result */}
                {!submitted ? (
                  <button onClick={handleSubmit} disabled={selectedAnswer === null || completeMutation.isPending}
                    className="btn-primary w-full">
                    {completeMutation.isPending ? 'Submitting...' : t('drills.submit')}
                  </button>
                ) : (
                  <div className="space-y-4">
                    {/* Score */}
                    <div className={`flex items-center gap-3 p-4 rounded-lg border ${activeDrill.score > 0 ? 'bg-cyber-green/10 border-cyber-green/30' : 'bg-cyber-red/10 border-cyber-red/30'}`}>
                      {activeDrill.score > 0
                        ? <CheckCircle className="w-6 h-6 text-cyber-green flex-shrink-0" />
                        : <XCircle className="w-6 h-6 text-cyber-red flex-shrink-0" />}
                      <div>
                        <p className={`font-semibold ${activeDrill.score > 0 ? 'text-cyber-green' : 'text-cyber-red'}`}>
                          {activeDrill.score > 0 ? t('drills.correct') : t('drills.incorrect')}
                        </p>
                        <p className="text-xs text-slate-400">
                          Score: {activeDrill.score}/100 · Time: {formatTime(activeDrill.timeTakenSeconds || 0)} · +{activeDrill.xpEarned} XP
                        </p>
                      </div>
                    </div>
                    {/* Explanation */}
                    <div className="p-4 rounded-lg bg-cyber-blue/5 border border-cyber-blue/20">
                      <p className="text-xs text-cyber-blue uppercase tracking-wider mb-2">{t('drills.explanation')}</p>
                      <p className="text-sm text-slate-300 leading-relaxed">{activeDrill.explanation}</p>
                    </div>
                    {activeDrill.safetyNotes && (
                      <div className="p-4 rounded-lg bg-cyber-orange/5 border border-cyber-orange/20">
                        <p className="text-xs text-cyber-orange uppercase tracking-wider mb-2 flex items-center gap-1">
                          <Shield className="w-3.5 h-3.5" />{t('drills.safetyNotes')}
                        </p>
                        <p className="text-sm text-slate-300 leading-relaxed">{activeDrill.safetyNotes}</p>
                      </div>
                    )}
                    <button onClick={() => { setActiveDrill(null); setSelectedAnswer(null); setSubmitted(false); setTimer(0) }}
                      className="btn-secondary w-full flex items-center justify-center gap-2">
                      <RefreshCw className="w-4 h-4" />Next Drill
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* History sidebar */}
        <div className="glass-card p-5">
          <h2 className="section-title mb-4">
            <Trophy className="w-4 h-4 text-cyber-orange" />Drill History
          </h2>
          {history?.content?.length > 0 ? (
            <div className="space-y-2">
              {history.content.map(d => (
                <div key={d.id} className={`p-3 rounded-lg border text-xs ${d.completed ? 'border-cyber-border/50' : 'border-cyber-blue/20 bg-cyber-blue/5'}`}>
                  <p className="text-slate-300 font-medium truncate mb-1">{d.scenarioTitle}</p>
                  <div className="flex items-center justify-between text-slate-500">
                    <span>{d.tradeCategory}</span>
                    {d.completed ? (
                      <span className={`font-mono ${d.score > 0 ? 'text-cyber-green' : 'text-cyber-red'}`}>
                        {d.score > 0 ? `+${d.xpEarned} XP` : 'Missed'}
                      </span>
                    ) : <span className="text-cyber-blue">Pending</span>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-500 text-sm text-center py-6">No drills yet</p>
          )}
        </div>
      </div>
    </div>
  )
}
