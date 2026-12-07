export const API_ENDPOINTS = {
  DASHBOARD: {
    KPIS: "/dashboard/kpis",
    TRENDS: "/dashboard/trends",
    QUICK_STATS: "/dashboard/quick-stats",
  },
  INCIDENTS: {
    BASE: "/incidents",
    BY_ID: (id: string) => `/incidents/${id}`,
    TIMELINE: (id: string) => `/incidents/${id}/timeline`,
  },
  THREAT_INTEL: {
    BASE: "/threat-intel",
    FEEDS: "/threat-intel/feeds",
  },
  MITRE: {
    TACTICS: "/mitre/tactics",
    TECHNIQUES: "/mitre/techniques",
  },
  NOTIFICATIONS: {
    BASE: "/notifications",
    UNREAD: "/notifications/unread",
  },
  SETTINGS: {
    BASE: "/settings",
    USER_PREFERENCES: "/settings/preferences",
  },
  SYSTEM: {
    HEALTH: "/system/health",
  },
  AI: {
    ANALYZE: "/ai/analyze",
    RECOMMEND: "/ai/recommend",
  }
} as const;
