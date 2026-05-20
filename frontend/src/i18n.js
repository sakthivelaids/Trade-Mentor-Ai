import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'

const resources = {
  en: {
    translation: {
      nav: {
        dashboard: 'Dashboard', projects: 'Projects', drills: 'Drills',
        fieldLogs: 'Field Logs', skills: 'Skills', lab: 'Hardware Lab',
        chatbot: 'AI Mentor', leaderboard: 'Leaderboard', certifications: 'Certifications',
        profile: 'Profile', logout: 'Logout',
      },
      auth: {
        login: 'Login', register: 'Register', email: 'Email', password: 'Password',
        firstName: 'First Name', lastName: 'Last Name', forgotPassword: 'Forgot Password?',
        resetPassword: 'Reset Password', verifyEmail: 'Verify Email',
        loginTitle: 'Welcome Back', registerTitle: 'Join TradeMentor AI',
        loginSubtitle: 'Sign in to your apprenticeship portal',
        registerSubtitle: 'Start your AI-powered trade journey',
        noAccount: "Don't have an account?", hasAccount: 'Already have an account?',
        tradeCategory: 'Trade Category', language: 'Preferred Language',
      },
      dashboard: {
        title: 'Dashboard', welcome: 'Welcome back', totalXp: 'Total XP',
        level: 'Level', rank: 'Rank', projectsCompleted: 'Projects Completed',
        drillsCompleted: 'Drills Completed', hoursLogged: 'Hours Logged',
        recentProjects: 'Recent Projects', pendingDrills: 'Pending Drills',
        skillOverview: 'Skill Overview', certifications: 'Certifications',
        recentActivity: 'Recent Activity',
      },
      projects: {
        title: 'Projects', create: 'New Project', aiGenerate: 'AI Generate',
        noProjects: 'No projects yet', difficulty: 'Difficulty', status: 'Status',
        xpReward: 'XP Reward', dueDate: 'Due Date', tools: 'Required Tools',
        safety: 'Safety Checklist', aiNotes: 'AI Notes',
      },
      drills: {
        title: 'Drills', startDrill: 'Start Drill', scenario: 'Scenario',
        symptoms: 'Symptoms', selectAnswer: 'Select your answer', submit: 'Submit Answer',
        correct: 'Correct!', incorrect: 'Incorrect', explanation: 'Explanation',
        safetyNotes: 'Safety Notes', xpEarned: 'XP Earned', timeTaken: 'Time Taken',
        score: 'Score', completed: 'Completed', pending: 'Pending',
      },
      skills: {
        title: 'Skills', level: 'Level', xp: 'XP', score: 'Score',
        progress: 'Progress', lastUpdated: 'Last Updated',
        electricalWiring: 'Electrical Wiring', transformerDiagnostics: 'Transformer Diagnostics',
        hvacDiagnostics: 'HVAC Diagnostics', plumbing: 'Plumbing', welding: 'Welding',
        safetyCompliance: 'Safety Compliance', troubleshooting: 'Troubleshooting',
        motorRepair: 'Motor Repair', hydraulicSystems: 'Hydraulic Systems',
      },
      chatbot: {
        title: 'AI Mentor', placeholder: 'Ask your industrial mentor...', send: 'Send',
        thinking: 'Thinking...', voiceInput: 'Voice Input', voiceOutput: 'Voice Output',
        clearChat: 'Clear Chat',
      },
      common: {
        loading: 'Loading...', error: 'Error', save: 'Save', cancel: 'Cancel',
        delete: 'Delete', edit: 'Edit', view: 'View', back: 'Back',
        confirm: 'Confirm', close: 'Close', search: 'Search', filter: 'Filter',
        noData: 'No data available', refresh: 'Refresh',
      },
    }
  },
  ta: {
    translation: {
      nav: {
        dashboard: 'டாஷ்போர்டு', projects: 'திட்டங்கள்', drills: 'பயிற்சிகள்',
        fieldLogs: 'களப் பதிவுகள்', skills: 'திறன்கள்', lab: 'வன்பொருள் ஆய்வகம்',
        chatbot: 'AI வழிகாட்டி', leaderboard: 'தரவரிசை', certifications: 'சான்றிதழ்கள்',
        profile: 'சுயவிவரம்', logout: 'வெளியேறு',
      },
      auth: {
        login: 'உள்நுழை', register: 'பதிவு செய்', email: 'மின்னஞ்சல்',
        password: 'கடவுச்சொல்', firstName: 'முதல் பெயர்', lastName: 'கடைசி பெயர்',
        loginTitle: 'மீண்டும் வரவேற்கிறோம்', registerTitle: 'TradeMentor AI-ல் சேரவும்',
      },
      common: {
        loading: 'ஏற்றுகிறது...', error: 'பிழை', save: 'சேமி', cancel: 'ரத்து செய்',
      },
    }
  },
  hi: {
    translation: {
      nav: {
        dashboard: 'डैशबोर्ड', projects: 'परियोजनाएं', drills: 'अभ्यास',
        fieldLogs: 'फील्ड लॉग', skills: 'कौशल', lab: 'हार्डवेयर लैब',
        chatbot: 'AI मेंटर', leaderboard: 'लीडरबोर्ड', certifications: 'प्रमाणपत्र',
        profile: 'प्रोफाइल', logout: 'लॉगआउट',
      },
      auth: {
        login: 'लॉगिन', register: 'रजिस्टर', email: 'ईमेल',
        password: 'पासवर्ड', firstName: 'पहला नाम', lastName: 'अंतिम नाम',
        loginTitle: 'वापस स्वागत है', registerTitle: 'TradeMentor AI से जुड़ें',
      },
      common: {
        loading: 'लोड हो रहा है...', error: 'त्रुटि', save: 'सहेजें', cancel: 'रद्द करें',
      },
    }
  },
  es: {
    translation: {
      nav: {
        dashboard: 'Panel', projects: 'Proyectos', drills: 'Ejercicios',
        fieldLogs: 'Registros', skills: 'Habilidades', lab: 'Laboratorio',
        chatbot: 'Mentor IA', leaderboard: 'Clasificación', certifications: 'Certificaciones',
        profile: 'Perfil', logout: 'Cerrar sesión',
      },
      auth: {
        login: 'Iniciar sesión', register: 'Registrarse', email: 'Correo',
        password: 'Contraseña', loginTitle: 'Bienvenido de vuelta',
      },
      common: { loading: 'Cargando...', error: 'Error', save: 'Guardar', cancel: 'Cancelar' },
    }
  },
  fr: {
    translation: {
      nav: {
        dashboard: 'Tableau de bord', projects: 'Projets', drills: 'Exercices',
        fieldLogs: 'Journaux', skills: 'Compétences', lab: 'Laboratoire',
        chatbot: 'Mentor IA', leaderboard: 'Classement', certifications: 'Certifications',
        profile: 'Profil', logout: 'Déconnexion',
      },
      auth: {
        login: 'Connexion', register: "S'inscrire", email: 'Email',
        password: 'Mot de passe', loginTitle: 'Bon retour',
      },
      common: { loading: 'Chargement...', error: 'Erreur', save: 'Sauvegarder', cancel: 'Annuler' },
    }
  },
  ar: {
    translation: {
      nav: {
        dashboard: 'لوحة التحكم', projects: 'المشاريع', drills: 'التدريبات',
        fieldLogs: 'سجلات الميدان', skills: 'المهارات', lab: 'مختبر الأجهزة',
        chatbot: 'المرشد الذكي', leaderboard: 'لوحة المتصدرين', certifications: 'الشهادات',
        profile: 'الملف الشخصي', logout: 'تسجيل الخروج',
      },
      auth: {
        login: 'تسجيل الدخول', register: 'التسجيل', email: 'البريد الإلكتروني',
        password: 'كلمة المرور', loginTitle: 'مرحباً بعودتك',
      },
      common: { loading: 'جاري التحميل...', error: 'خطأ', save: 'حفظ', cancel: 'إلغاء' },
    }
  },
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
  })

export default i18n
