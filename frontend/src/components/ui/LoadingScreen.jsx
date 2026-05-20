import { motion } from 'framer-motion'

export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-cyber-dark flex items-center justify-center z-50">
      <div className="text-center">
        <motion.div
          className="w-16 h-16 border-2 border-cyber-blue/30 border-t-cyber-blue rounded-full mx-auto mb-4"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        />
        <motion.p
          className="text-cyber-blue font-mono text-sm tracking-widest"
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          LOADING TRADEMENTOR AI
        </motion.p>
      </div>
    </div>
  )
}
