import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Plus, Sparkles, Trash2, Edit3, ChevronDown, FolderKanban, X, Check } from 'lucide-react'
import { projectsApi } from '../api/index'
import toast from 'react-hot-toast'
import { useForm } from 'react-hook-form'
import { format } from 'date-fns'

const DIFFICULTIES = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']
const STATUSES = ['ASSIGNED', 'IN_PROGRESS', 'COMPLETED', 'OVERDUE']
const TRADES = ['ELECTRICAL', 'HVAC', 'PLUMBING', 'WELDING', 'MOTOR_REPAIR', 'HYDRAULICS', 'GENERAL']

function DifficultyBadge({ d }) {
  const cls = { BEGINNER: 'difficulty-beginner', INTERMEDIATE: 'difficulty-intermediate', ADVANCED: 'difficulty-advanced', EXPERT: 'difficulty-expert' }[d] || 'difficulty-beginner'
  return <span className={`text-xs px-2 py-0.5 rounded border font-mono ${cls}`}>{d}</span>
}
function StatusBadge({ s }) {
  const cls = { ASSIGNED: 'status-assigned', IN_PROGRESS: 'status-in_progress', COMPLETED: 'status-completed', OVERDUE: 'status-overdue' }[s] || 'status-assigned'
  return <span className={`text-xs px-2 py-0.5 rounded border font-mono ${cls}`}>{s?.replace('_', ' ')}</span>
}

function ProjectModal({ project, onClose, onSave }) {
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: project || { difficulty: 'BEGINNER', tradeCategory: 'ELECTRICAL', xpReward: 100 }
  })
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="glass-card neon-border-blue w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-cyber-border">
          <h2 className="text-lg font-semibold text-slate-200">{project ? 'Edit Project' : 'New Project'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit(onSave)} className="p-5 space-y-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1 uppercase tracking-wider">Title *</label>
            <input {...register('title', { required: 'Required' })} className="input-cyber" placeholder="Project title" />
            {errors.title && <p className="text-cyber-red text-xs mt-1">{errors.title.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1 uppercase tracking-wider">Trade</label>
              <select {...register('tradeCategory')} className="input-cyber">
                {TRADES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1 uppercase tracking-wider">Difficulty</label>
              <select {...register('difficulty')} className="input-cyber">
                {DIFFICULTIES.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1 uppercase tracking-wider">Description</label>
            <textarea {...register('description')} rows={3} className="input-cyber resize-none" placeholder="Project description..." />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1 uppercase tracking-wider">Est. Hours</label>
              <input {...register('estimatedDurationHours', { valueAsNumber: true })} type="number" min="1" className="input-cyber" placeholder="4" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1 uppercase tracking-wider">XP Reward</label>
              <input {...register('xpReward', { valueAsNumber: true })} type="number" min="10" className="input-cyber" placeholder="100" />
            </div>
          </div>
          {project && (
            <div>
              <label className="block text-xs text-slate-400 mb-1 uppercase tracking-wider">Status</label>
              <select {...register('status')} className="input-cyber">
                {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
              </select>
            </div>
          )}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" className="btn-primary flex-1">
              <Check className="w-4 h-4 inline mr-1" />{project ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

export default function Projects() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const [modal, setModal] = useState(null) // null | 'create' | project object
  const [filterStatus, setFilterStatus] = useState('')
  const [page, setPage] = useState(0)

  const { data, isLoading } = useQuery({
    queryKey: ['projects', page],
    queryFn: () => projectsApi.getAll({ page, size: 10 }).then(r => r.data),
  })

  const createMutation = useMutation({
    mutationFn: (d) => projectsApi.create(d),
    onSuccess: () => { qc.invalidateQueries(['projects']); setModal(null); toast.success('Project created!') },
  })

  const aiMutation = useMutation({
    mutationFn: () => projectsApi.aiGenerate(),
    onSuccess: () => { qc.invalidateQueries(['projects']); toast.success('AI project generated!') },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => projectsApi.update(id, data),
    onSuccess: () => { qc.invalidateQueries(['projects']); setModal(null); toast.success('Project updated!') },
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => projectsApi.delete(id),
    onSuccess: () => { qc.invalidateQueries(['projects']); toast.success('Project deleted') },
  })

  const projects = data?.content || []
  const filtered = filterStatus ? projects.filter(p => p.status === filterStatus) : projects

  return (
    <div className="page-container space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-200 flex items-center gap-2">
          <FolderKanban className="w-6 h-6 text-cyber-orange" />
          {t('projects.title')}
        </h1>
        <div className="flex gap-2">
          <button onClick={() => aiMutation.mutate()} disabled={aiMutation.isPending}
            className="btn-secondary flex items-center gap-2 text-sm">
            <Sparkles className="w-4 h-4" />
            {aiMutation.isPending ? 'Generating...' : t('projects.aiGenerate')}
          </button>
          <button onClick={() => setModal('create')} className="btn-primary flex items-center gap-2 text-sm">
            <Plus className="w-4 h-4" />{t('projects.create')}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {['', ...STATUSES].map(s => (
          <button key={s} onClick={() => setFilterStatus(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-all
              ${filterStatus === s ? 'bg-cyber-blue/20 border-cyber-blue/50 text-cyber-blue' : 'border-cyber-border text-slate-400 hover:border-cyber-border/80'}`}>
            {s || 'ALL'}
          </button>
        ))}
      </div>

      {/* Projects grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="glass-card h-48 animate-pulse bg-cyber-border/10" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-slate-500">
          <FolderKanban className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <p>{t('projects.noProjects')}</p>
          <button onClick={() => setModal('create')} className="btn-primary mt-4 text-sm">Create your first project</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <AnimatePresence>
            {filtered.map((p, i) => (
              <motion.div key={p.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }} exit={{ opacity: 0, scale: 0.95 }}
                className="glass-card p-5 hover:border-cyber-border transition-all group">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-slate-200 truncate group-hover:text-cyber-blue transition-colors">{p.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5 font-mono">{p.tradeCategory}</p>
                  </div>
                  <div className="flex gap-1 ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => setModal(p)} className="p-1.5 rounded text-slate-400 hover:text-cyber-blue hover:bg-cyber-blue/10 transition-all">
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => { if (confirm('Delete this project?')) deleteMutation.mutate(p.id) }}
                      className="p-1.5 rounded text-slate-400 hover:text-cyber-red hover:bg-cyber-red/10 transition-all">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                {p.description && <p className="text-xs text-slate-400 mb-3 line-clamp-2">{p.description}</p>}
                <div className="flex items-center gap-2 flex-wrap mb-3">
                  <DifficultyBadge d={p.difficulty} />
                  <StatusBadge s={p.status} />
                </div>
                {/* Progress bar */}
                <div className="mb-3">
                  <div className="flex justify-between text-xs text-slate-500 mb-1">
                    <span>Progress</span><span>{p.completionPercentage || 0}%</span>
                  </div>
                  <div className="skill-bar">
                    <motion.div className="skill-bar-fill" initial={{ width: 0 }}
                      animate={{ width: `${p.completionPercentage || 0}%` }} transition={{ duration: 0.8, delay: i * 0.05 }} />
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{p.estimatedDurationHours ? `${p.estimatedDurationHours}h est.` : ''}</span>
                  <span className="xp-pill">{p.xpReward} XP</span>
                </div>
                {p.aiNotes && (
                  <div className="mt-3 p-2.5 rounded-lg bg-cyber-blue/5 border border-cyber-blue/20">
                    <p className="text-xs text-cyber-blue/80 italic">{p.aiNotes}</p>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Pagination */}
      {data?.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0} className="btn-secondary text-sm px-4">Prev</button>
          <span className="flex items-center text-sm text-slate-400">{page + 1} / {data.totalPages}</span>
          <button onClick={() => setPage(p => p + 1)} disabled={page >= data.totalPages - 1} className="btn-secondary text-sm px-4">Next</button>
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {modal && (
          <ProjectModal
            project={modal === 'create' ? null : modal}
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
