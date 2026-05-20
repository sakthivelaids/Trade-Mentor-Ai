import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { ClipboardList, Plus, Trash2, Edit3, X, Check, Sparkles, Clock } from 'lucide-react'
import { fieldLogsApi } from '../api/index'
import { useForm } from 'react-hook-form'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

function LogModal({ log, onClose, onSave }) {
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: log || { workDate: format(new Date(), 'yyyy-MM-dd'), hoursWorked: 1, completionStatus: 'IN_PROGRESS' }
  })
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="glass-card neon-border-blue w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-cyber-border">
          <h2 className="text-lg font-semibold text-slate-200">{log ? 'Edit Log' : 'New Field Log'}</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-slate-400 hover:text-slate-200" /></button>
        </div>
        <form onSubmit={handleSubmit(onSave)} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1 uppercase tracking-wider">Date *</label>
              <input {...register('workDate', { required: true })} type="date" className="input-cyber" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1 uppercase tracking-wider">Hours *</label>
              <input {...register('hoursWorked', { required: true, min: 0.1, valueAsNumber: true })} type="number" step="0.5" min="0.1" max="24" className="input-cyber" />
              {errors.hoursWorked && <p className="text-cyber-red text-xs mt-1">Required</p>}
            </div>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1 uppercase tracking-wider">Work Notes *</label>
            <textarea {...register('workNotes', { required: 'Required' })} rows={3} className="input-cyber resize-none" placeholder="Describe what you worked on today..." />
            {errors.workNotes && <p className="text-cyber-red text-xs mt-1">{errors.workNotes.message}</p>}
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1 uppercase tracking-wider">Mistakes / Challenges</label>
            <textarea {...register('mistakes')} rows={2} className="input-cyber resize-none" placeholder="Any mistakes or challenges encountered..." />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1 uppercase tracking-wider">Safety Observations</label>
            <textarea {...register('safetyObservations')} rows={2} className="input-cyber resize-none" placeholder="Safety notes and observations..." />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1 uppercase tracking-wider">Status</label>
            <select {...register('completionStatus')} className="input-cyber">
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="BLOCKED">Blocked</option>
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" className="btn-primary flex-1">
              <Check className="w-4 h-4 inline mr-1" />{log ? 'Update' : 'Save Log'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

export default function FieldLogs() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const [modal, setModal] = useState(null)
  const [page, setPage] = useState(0)
  const [aiFeedback, setAiFeedback] = useState(null)
  const [loadingFeedback, setLoadingFeedback] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['field-logs', page],
    queryFn: () => fieldLogsApi.getAll({ page, size: 10 }).then(r => r.data),
  })

  const createMutation = useMutation({
    mutationFn: (d) => fieldLogsApi.create(d),
    onSuccess: () => { qc.invalidateQueries(['field-logs']); setModal(null); toast.success('Log saved! +20 XP') },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => fieldLogsApi.update(id, data),
    onSuccess: () => { qc.invalidateQueries(['field-logs']); setModal(null); toast.success('Log updated!') },
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => fieldLogsApi.delete(id),
    onSuccess: () => { qc.invalidateQueries(['field-logs']); toast.success('Log deleted') },
  })

  const getAiFeedback = async () => {
    setLoadingFeedback(true)
    try {
      const res = await fieldLogsApi.getAiFeedback()
      setAiFeedback(res.data.feedback)
    } catch { toast.error('Failed to get AI feedback') }
    finally { setLoadingFeedback(false) }
  }

  const logs = data?.content || []

  return (
    <div className="page-container space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-200 flex items-center gap-2">
          <ClipboardList className="w-6 h-6 text-cyber-green" />
          {t('nav.fieldLogs')}
        </h1>
        <div className="flex gap-2">
          <button onClick={getAiFeedback} disabled={loadingFeedback}
            className="btn-secondary flex items-center gap-2 text-sm">
            <Sparkles className="w-4 h-4" />
            {loadingFeedback ? 'Analyzing...' : 'AI Feedback'}
          </button>
          <button onClick={() => setModal('create')} className="btn-primary flex items-center gap-2 text-sm">
            <Plus className="w-4 h-4" />New Log
          </button>
        </div>
      </div>

      {/* AI Feedback panel */}
      <AnimatePresence>
        {aiFeedback && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="glass-card p-5 border-cyber-blue/30 bg-cyber-blue/5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-cyber-blue uppercase tracking-wider mb-2 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />AI Mentor Feedback
                </p>
                <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">{aiFeedback}</p>
              </div>
              <button onClick={() => setAiFeedback(null)} className="text-slate-500 hover:text-slate-300 flex-shrink-0">
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Logs list */}
      {isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <div key={i} className="glass-card h-24 animate-pulse bg-cyber-border/10" />)}
        </div>
      ) : logs.length === 0 ? (
        <div className="text-center py-16 text-slate-500">
          <ClipboardList className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <p>No field logs yet. Start logging your daily work!</p>
          <button onClick={() => setModal('create')} className="btn-primary mt-4 text-sm">Add First Log</button>
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {logs.map((log, i) => (
              <motion.div key={log.id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }} exit={{ opacity: 0, x: 16 }}
                className="glass-card p-5 hover:border-cyber-border transition-all group">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-sm font-semibold text-cyber-blue font-mono">
                        {format(new Date(log.workDate), 'MMM dd, yyyy')}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-slate-500">
                        <Clock className="w-3 h-3" />{log.hoursWorked}h
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded border font-mono
                        ${log.completionStatus === 'COMPLETED' ? 'status-completed' : 'status-in_progress'}`}>
                        {log.completionStatus?.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-sm text-slate-300 line-clamp-2">{log.workNotes}</p>
                    {log.mistakes && (
                      <p className="text-xs text-cyber-orange/80 mt-1.5 line-clamp-1">
                        ⚠ {log.mistakes}
                      </p>
                    )}
                    {log.aiFeedback && (
                      <p className="text-xs text-cyber-blue/70 mt-1.5 italic line-clamp-1">
                        AI: {log.aiFeedback}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                    <button onClick={() => setModal(log)}
                      className="p-1.5 rounded text-slate-400 hover:text-cyber-blue hover:bg-cyber-blue/10 transition-all">
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => { if (confirm('Delete this log?')) deleteMutation.mutate(log.id) }}
                      className="p-1.5 rounded text-slate-400 hover:text-cyber-red hover:bg-cyber-red/10 transition-all">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {data?.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0} className="btn-secondary text-sm px-4">Prev</button>
          <span className="flex items-center text-sm text-slate-400">{page + 1} / {data.totalPages}</span>
          <button onClick={() => setPage(p => p + 1)} disabled={page >= data.totalPages - 1} className="btn-secondary text-sm px-4">Next</button>
        </div>
      )}

      <AnimatePresence>
        {modal && (
          <LogModal
            log={modal === 'create' ? null : modal}
            onClose={() => setModal(null)}
            onSave={(formData) => {
              if (modal === 'create') createMutation.mutate(formData)
              else updateMutation.mutate({ id: modal.id, data: formData })
            }}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
