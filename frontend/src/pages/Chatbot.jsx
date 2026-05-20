import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Send, Mic, MicOff, Volume2, VolumeX, Trash2, Bot, User, Loader2 } from 'lucide-react'
import { chatbotApi } from '../api/index'
import useAuthStore from '../store/authStore'
import toast from 'react-hot-toast'

const QUICK_PROMPTS = [
  'How do I safely test a transformer?',
  'What causes HVAC compressor failure?',
  'Explain lockout/tagout procedure',
  'How to diagnose motor vibration?',
  'What is the NEC code for grounding?',
]

export default function Chatbot() {
  const { t, i18n } = useTranslation()
  const user = useAuthStore(s => s.user)
  const [messages, setMessages] = useState([
    { role: 'assistant', content: `Hello ${user?.firstName}! I'm your AI industrial mentor. Ask me anything about your trade — troubleshooting, safety, techniques, or theory. I'm here to help!` }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [ttsEnabled, setTtsEnabled] = useState(false)
  const bottomRef = useRef(null)
  const recognitionRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Speech recognition setup
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      recognitionRef.current = new SpeechRecognition()
      recognitionRef.current.continuous = false
      recognitionRef.current.interimResults = false
      recognitionRef.current.lang = i18n.language === 'ta' ? 'ta-IN' : i18n.language === 'hi' ? 'hi-IN' : 'en-US'
      recognitionRef.current.onresult = (e) => {
        setInput(e.results[0][0].transcript)
        setIsListening(false)
      }
      recognitionRef.current.onerror = () => setIsListening(false)
      recognitionRef.current.onend = () => setIsListening(false)
    }
  }, [i18n.language])

  const toggleListening = () => {
    if (!recognitionRef.current) { toast.error('Speech recognition not supported in this browser'); return }
    if (isListening) { recognitionRef.current.stop(); setIsListening(false) }
    else { recognitionRef.current.start(); setIsListening(true) }
  }

  const speak = (text) => {
    if (!ttsEnabled || !window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = i18n.language === 'ta' ? 'ta-IN' : i18n.language === 'hi' ? 'hi-IN' : 'en-US'
    utterance.rate = 0.9
    window.speechSynthesis.speak(utterance)
  }

  const sendMessage = async (text) => {
    const msg = text || input.trim()
    if (!msg || loading) return
    setInput('')

    const userMsg = { role: 'user', content: msg }
    const newMessages = [...messages, userMsg]
    setMessages(newMessages)
    setLoading(true)

    try {
      const history = newMessages.slice(-8).map(m => ({ role: m.role, content: m.content }))
      const res = await chatbotApi.sendMessage({
        message: msg,
        language: i18n.language,
        tradeContext: user?.tradeCategory,
        history: history.slice(0, -1),
      })
      const reply = res.data.response
      setMessages(prev => [...prev, { role: 'assistant', content: reply }])
      speak(reply)
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' }])
    } finally {
      setLoading(false)
    }
  }

  const clearChat = () => {
    setMessages([{ role: 'assistant', content: `Chat cleared. How can I help you, ${user?.firstName}?` }])
    window.speechSynthesis?.cancel()
  }

  return (
    <div className="page-container h-[calc(100vh-8rem)] flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-shrink-0">
        <h1 className="text-2xl font-bold text-slate-200 flex items-center gap-2">
          <Bot className="w-6 h-6 text-cyber-blue" />{t('chatbot.title')}
        </h1>
        <div className="flex items-center gap-2">
          <button onClick={() => setTtsEnabled(!ttsEnabled)}
            className={`p-2 rounded-lg border transition-all text-sm ${ttsEnabled ? 'border-cyber-blue/50 text-cyber-blue bg-cyber-blue/10' : 'border-cyber-border text-slate-400 hover:border-cyber-border/80'}`}
            title="Toggle voice output">
            {ttsEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button onClick={clearChat} className="p-2 rounded-lg border border-cyber-border text-slate-400 hover:text-cyber-red hover:border-cyber-red/30 transition-all">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Quick prompts */}
      <div className="flex gap-2 flex-wrap flex-shrink-0">
        {QUICK_PROMPTS.map((p, i) => (
          <button key={i} onClick={() => sendMessage(p)}
            className="text-xs px-3 py-1.5 rounded-full border border-cyber-border text-slate-400 hover:border-cyber-blue/40 hover:text-cyber-blue hover:bg-cyber-blue/5 transition-all">
            {p}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1">
        <AnimatePresence initial={false}>
          {messages.map((msg, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              {/* Avatar */}
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold
                ${msg.role === 'assistant' ? 'bg-cyber-blue/20 border border-cyber-blue/40 text-cyber-blue' : 'bg-cyber-orange/20 border border-cyber-orange/40 text-cyber-orange'}`}>
                {msg.role === 'assistant' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>
              {/* Bubble */}
              <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed
                ${msg.role === 'assistant'
                  ? 'bg-cyber-card border border-cyber-border text-slate-200 rounded-tl-sm'
                  : 'bg-cyber-blue/20 border border-cyber-blue/30 text-slate-200 rounded-tr-sm'}`}>
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-cyber-blue/20 border border-cyber-blue/40 flex items-center justify-center">
              <Bot className="w-4 h-4 text-cyber-blue" />
            </div>
            <div className="bg-cyber-card border border-cyber-border rounded-2xl rounded-tl-sm px-4 py-3">
              <div className="flex gap-1 items-center">
                {[0, 1, 2].map(i => (
                  <motion.div key={i} className="w-2 h-2 rounded-full bg-cyber-blue/60"
                    animate={{ y: [0, -6, 0] }} transition={{ duration: 0.6, delay: i * 0.15, repeat: Infinity }} />
                ))}
              </div>
            </div>
          </motion.div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="flex-shrink-0">
        <div className="flex gap-2 items-end">
          <div className="flex-1 relative">
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() } }}
              placeholder={t('chatbot.placeholder')}
              rows={1}
              className="input-cyber pr-12 resize-none min-h-[48px] max-h-32"
              style={{ height: 'auto' }}
            />
          </div>
          <button onClick={toggleListening}
            className={`p-3 rounded-lg border transition-all flex-shrink-0
              ${isListening ? 'border-cyber-red/50 bg-cyber-red/10 text-cyber-red animate-pulse' : 'border-cyber-border text-slate-400 hover:border-cyber-blue/40 hover:text-cyber-blue'}`}>
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>
          <button onClick={() => sendMessage()} disabled={!input.trim() || loading}
            className="btn-primary p-3 flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          </button>
        </div>
        <p className="text-xs text-slate-600 mt-1.5 text-center">
          Press Enter to send · Shift+Enter for new line · Voice input supported
        </p>
      </div>
    </div>
  )
}
