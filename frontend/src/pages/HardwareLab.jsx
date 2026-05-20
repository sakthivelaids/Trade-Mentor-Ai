import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Cpu, AlertTriangle, Info, ChevronRight, RotateCcw, ZoomIn } from 'lucide-react'

const MODELS = [
  { id: 'transformer', label: 'Transformer', icon: '🔌', color: '#00d4ff' },
  { id: 'motor', label: 'Motor', icon: '⚙️', color: '#ff6b00' },
  { id: 'breaker', label: 'Circuit Breaker', icon: '⚡', color: '#00ff88' },
  { id: 'hvac', label: 'HVAC Compressor', icon: '❄️', color: '#8b5cf6' },
  { id: 'pump', label: 'Hydraulic Pump', icon: '💧', color: '#ff3366' },
  { id: 'panel', label: 'Control Panel', icon: '🖥️', color: '#ffaa00' },
]

const COMPONENT_INFO = {
  transformer: {
    name: 'Distribution Transformer',
    description: 'Steps up or down AC voltage using electromagnetic induction between primary and secondary windings.',
    faultSymptoms: ['Overheating (>85°C)', 'Humming noise increase', 'Voltage imbalance between phases', 'Oil leakage or burning smell'],
    normalOp: ['Temperature: 65-85°C', 'Voltage ratio stable', 'Low hum at 60Hz', 'No oil leaks'],
    safetyNotes: 'Always de-energize and ground before inspection. Use IR thermometer for temperature checks. Maintain safe distance.',
    components: ['Primary Winding', 'Secondary Winding', 'Iron Core', 'Cooling Fins', 'Terminals', 'Oil Tank'],
  },
  motor: {
    name: 'Three-Phase Induction Motor',
    description: 'Converts electrical energy to mechanical rotation using rotating magnetic fields in stator and rotor.',
    faultSymptoms: ['Excessive vibration (>2.8 mm/s)', 'High bearing temperature', 'Reduced speed under load', 'Overcurrent draw'],
    normalOp: ['Vibration <2.8 mm/s', 'Bearing temp <80°C', 'Rated RPM ±2%', 'Current within nameplate'],
    safetyNotes: 'Lock out/tag out before mechanical inspection. Never touch rotating shaft. Use vibration analyzer for diagnosis.',
    components: ['Stator Windings', 'Rotor', 'Bearings', 'Shaft', 'Cooling Fan', 'Terminal Box'],
  },
  breaker: {
    name: 'Molded Case Circuit Breaker',
    description: 'Automatically interrupts circuit current during overload or short circuit conditions to protect equipment.',
    faultSymptoms: ['Repeated tripping', 'Warm to touch after reset', 'Visible arc damage on contacts', 'Loose terminal connections'],
    normalOp: ['Trips at rated current', 'Cool to touch', 'Clean contacts', 'Tight connections'],
    safetyNotes: 'Never bypass or tape breakers. Verify de-energized before inspection. Use insulated tools only.',
    components: ['Trip Mechanism', 'Arc Chamber', 'Contacts', 'Handle', 'Terminals', 'Bimetal Strip'],
  },
  hvac: {
    name: 'HVAC Scroll Compressor',
    description: 'Compresses refrigerant gas to raise pressure and temperature in the refrigeration cycle.',
    faultSymptoms: ['High pressure switch trip', 'Clicking on startup', 'Bubbles in sight glass', 'Reduced cooling capacity'],
    normalOp: ['Suction: 60-70 PSI', 'Discharge: 200-250 PSI', 'Clear sight glass', 'Normal amperage draw'],
    safetyNotes: 'Only EPA-certified technicians handle refrigerants. High pressure can cause serious injury. Wear safety glasses.',
    components: ['Scroll Element', 'Motor', 'Discharge Port', 'Suction Port', 'Oil Separator', 'Pressure Relief'],
  },
  pump: {
    name: 'Hydraulic Gear Pump',
    description: 'Converts mechanical power to hydraulic flow by meshing gears that trap and move fluid.',
    faultSymptoms: ['Low system pressure', 'Excessive noise/cavitation', 'Overheating fluid', 'External leaks'],
    normalOp: ['Pressure at rated spec', 'Quiet operation', 'Fluid temp <60°C', 'No external leaks'],
    safetyNotes: 'Depressurize system before any maintenance. Hydraulic fluid under pressure can penetrate skin. Use proper PPE.',
    components: ['Drive Gear', 'Idler Gear', 'Housing', 'Inlet Port', 'Outlet Port', 'Shaft Seal'],
  },
  panel: {
    name: 'Industrial Control Panel',
    description: 'Houses electrical controls, protection devices, and automation components for industrial machinery.',
    faultSymptoms: ['Indicator lights off', 'Tripped breakers inside', 'Burning smell', 'Unresponsive controls'],
    normalOp: ['All indicators normal', 'Breakers in ON position', 'No unusual odors', 'Controls responsive'],
    safetyNotes: 'Always use lockout/tagout. Never work on energized panels alone. Wear arc flash PPE rated for panel voltage.',
    components: ['Main Breaker', 'PLC', 'Contactors', 'Relays', 'Terminal Blocks', 'HMI Display'],
  },
}

function ModelViewer({ model, fault }) {
  const info = COMPONENT_INFO[model]
  const color = MODELS.find(m => m.id === model)?.color || '#00d4ff'
  const icon = MODELS.find(m => m.id === model)?.icon || '🔧'

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden"
      style={{ background: 'radial-gradient(ellipse at center, #0f1629 0%, #060910 100%)' }}>

      {/* Grid background */}
      <div className="absolute inset-0 opacity-20"
        style={{ backgroundImage: 'linear-gradient(rgba(0,212,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.1) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

      {/* Animated rings */}
      {[1, 2, 3].map(i => (
        <motion.div key={i}
          className="absolute rounded-full border"
          style={{ borderColor: fault ? 'rgba(255,51,102,0.2)' : `${color}22`, width: i * 120, height: i * 120 }}
          animate={{ scale: [1, 1.05, 1], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 2 + i * 0.5, repeat: Infinity, delay: i * 0.3 }}
        />
      ))}

      {/* Main model icon */}
      <motion.div
        className="relative z-10 flex flex-col items-center gap-4"
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div className="relative">
          <motion.div
            className="w-32 h-32 rounded-2xl flex items-center justify-center text-6xl"
            style={{
              background: fault ? 'rgba(255,51,102,0.15)' : `${color}15`,
              border: `2px solid ${fault ? 'rgba(255,51,102,0.5)' : color + '50'}`,
              boxShadow: fault ? '0 0 40px rgba(255,51,102,0.3)' : `0 0 40px ${color}30`,
            }}
            animate={fault ? { boxShadow: ['0 0 20px rgba(255,51,102,0.3)', '0 0 60px rgba(255,51,102,0.6)', '0 0 20px rgba(255,51,102,0.3)'] } : {}}
            transition={{ duration: 1, repeat: Infinity }}
          >
            {icon}
          </motion.div>

          {/* Fault indicator */}
          {fault && (
            <motion.div
              className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-cyber-red flex items-center justify-center"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 0.5, repeat: Infinity }}
            >
              <AlertTriangle className="w-4 h-4 text-white" />
            </motion.div>
          )}
        </div>

        <div className="text-center">
          <p className="font-bold text-slate-200 text-lg">{info.name}</p>
          <p className="text-xs font-mono mt-1" style={{ color: fault ? '#ff3366' : color }}>
            {fault ? '⚠ FAULT DETECTED' : '● NORMAL OPERATION'}
          </p>
        </div>
      </motion.div>

      {/* Component labels floating around */}
      {info.components.map((comp, i) => {
        const angle = (i / info.components.length) * 360
        const rad = (angle * Math.PI) / 180
        const x = Math.cos(rad) * 180
        const y = Math.sin(rad) * 120
        return (
          <motion.div key={comp}
            className="absolute text-xs font-mono px-2 py-1 rounded border"
            style={{
              left: `calc(50% + ${x}px)`,
              top: `calc(50% + ${y}px)`,
              transform: 'translate(-50%, -50%)',
              borderColor: fault ? 'rgba(255,51,102,0.3)' : `${color}30`,
              color: fault ? '#ff6666' : '#64748b',
              background: 'rgba(10,14,26,0.8)',
            }}
            animate={{ opacity: [0.4, 0.8, 0.4] }}
            transition={{ duration: 2, repeat: Infinity, delay: i * 0.2 }}
          >
            {comp}
          </motion.div>
        )
      })}

      {/* Scan line effect */}
      <motion.div
        className="absolute left-0 right-0 h-px opacity-20"
        style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }}
        animate={{ top: ['0%', '100%'] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
      />
    </div>
  )
}

export default function HardwareLab() {
  const [selectedModel, setSelectedModel] = useState('transformer')
  const [fault, setFault] = useState(false)

  const info = COMPONENT_INFO[selectedModel]

  return (
    <div className="page-container space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-200 flex items-center gap-2">
          <Cpu className="w-6 h-6 text-cyber-blue" />Hardware Lab
        </h1>
        <span className="text-xs text-slate-500 font-mono hidden sm:block">
          Interactive Industrial Equipment Simulator
        </span>
      </div>

      {/* Model selector */}
      <div className="flex gap-2 flex-wrap">
        {MODELS.map(m => (
          <button key={m.id}
            onClick={() => { setSelectedModel(m.id); setFault(false) }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-all
              ${selectedModel === m.id
                ? 'bg-cyber-blue/20 border-cyber-blue/50 text-cyber-blue'
                : 'border-cyber-border text-slate-400 hover:border-cyber-border/80 hover:text-slate-200'}`}>
            <span>{m.icon}</span>{m.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Viewer */}
        <div className="lg:col-span-2 space-y-3">
          <div className="glass-card overflow-hidden rounded-xl" style={{ height: '420px' }}>
            <ModelViewer model={selectedModel} fault={fault} />
          </div>

          {/* Controls */}
          <div className="flex gap-3">
            <button onClick={() => setFault(!fault)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-all
                ${fault
                  ? 'bg-cyber-red/20 border-cyber-red/50 text-cyber-red'
                  : 'border-cyber-border text-slate-400 hover:border-cyber-orange/40 hover:text-cyber-orange'}`}>
              <AlertTriangle className="w-4 h-4" />
              {fault ? 'Fault Active — Click to Clear' : 'Simulate Fault Condition'}
            </button>
            <button onClick={() => setFault(false)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-cyber-border text-slate-400 hover:text-slate-200 text-sm transition-all">
              <RotateCcw className="w-4 h-4" />Reset
            </button>
          </div>

          {/* Fault alert */}
          <AnimatePresence>
            {fault && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="p-4 rounded-lg bg-cyber-red/10 border border-cyber-red/30">
                <p className="text-sm text-cyber-red font-semibold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />FAULT CONDITION ACTIVE
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Observe the visual indicators. In a real scenario, follow your diagnostic procedure and safety protocols before touching any equipment.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Info panel */}
        <div className="space-y-4">
          <div className="glass-card p-5">
            <h2 className="text-lg font-semibold text-slate-200 mb-1">{info.name}</h2>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">{info.description}</p>

            <div className="space-y-4">
              <div>
                <p className="text-xs text-cyber-green uppercase tracking-wider mb-2 flex items-center gap-1">
                  <Info className="w-3 h-3" />Normal Operation
                </p>
                <ul className="space-y-1">
                  {info.normalOp.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-slate-400">
                      <ChevronRight className="w-3 h-3 text-cyber-green flex-shrink-0 mt-0.5" />{item}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-xs text-cyber-red uppercase tracking-wider mb-2 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />Fault Symptoms
                </p>
                <ul className="space-y-1">
                  {info.faultSymptoms.map((item, i) => (
                    <li key={i} className={`flex items-start gap-2 text-xs ${fault ? 'text-cyber-red' : 'text-slate-400'}`}>
                      <ChevronRight className={`w-3 h-3 flex-shrink-0 mt-0.5 ${fault ? 'text-cyber-red' : 'text-slate-500'}`} />{item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3 rounded-lg bg-cyber-orange/5 border border-cyber-orange/20">
                <p className="text-xs text-cyber-orange uppercase tracking-wider mb-1.5">⚠ Safety</p>
                <p className="text-xs text-slate-400 leading-relaxed">{info.safetyNotes}</p>
              </div>
            </div>
          </div>

          {/* Components list */}
          <div className="glass-card p-4">
            <p className="text-xs text-slate-400 uppercase tracking-wider mb-3">Key Components</p>
            <div className="grid grid-cols-2 gap-2">
              {info.components.map((comp, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-slate-400 p-2 rounded bg-cyber-darker/50 border border-cyber-border/30">
                  <div className="w-1.5 h-1.5 rounded-full bg-cyber-blue flex-shrink-0" />
                  {comp}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
