import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1, // Default Retry Policy
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
    mutations: {
      retry: 1,
    }
  },
});

export const QueryKeys = {
  DASHBOARD: {
    KPIS: ["dashboard", "kpis"],
    TRENDS: ["dashboard", "trends"],
    QUICK_STATS: ["dashboard", "quick-stats"],
  },
  INCIDENTS: {
    ALL: ["incidents"],
    BY_ID: (id: string) => ["incidents", id],
    TIMELINE: (id: string) => ["incidents", id, "timeline"],
  },
  THREAT_INTEL: {
    ALL: ["threat-intel"],
    FEEDS: ["threat-intel", "feeds"],
    LIST: ["threat-intel", "list"],
  },
  MITRE: {
    TACTICS: ["mitre", "tactics"],
    TECHNIQUES: ["mitre", "techniques"],
    DATA: ["mitre", "data"],
  },
  LIVE_MONITORING: {
    DATA: ["live-monitoring", "data"],
  },
  INVESTIGATION: {
    DATA: ["investigation", "data"],
  },
  AI: {
    CONVERSATIONS: ["ai", "conversations"],
    CONVERSATION: (id: string) => ["ai", "conversation", id],
    PROMPTS: ["ai", "prompts"],
    CONTEXT: (id?: string) => ["ai", "context", id],
  },
  NOTIFICATIONS: {
    ALL: ["notifications"],
    UNREAD: ["notifications", "unread"],
  },
  SETTINGS: {
    ALL: ["settings"],
    PREFERENCES: ["settings", "preferences"],
  },
  SYSTEM: {
    HEALTH: ["system", "health"],
  },
} as const;

export const MutationKeys = {
  INCIDENTS: {
    UPDATE_STATUS: ["mutations", "incidents", "updateStatus"],
    CREATE: ["mutations", "incidents", "create"],
  },
  SETTINGS: {
    UPDATE: ["mutations", "settings", "update"],
  },
} as const;
