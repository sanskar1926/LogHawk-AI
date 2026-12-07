// Generic API Response
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: Pagination;
}

export interface ApiError {
  code: string;
  message: string;
  details?: unknown;
}

// Domain Models
export interface DashboardKpi {
  id: string | number;
  label: string;
  value: string | number;
  trend: string;
  isPositive: boolean;
  description: string;
}

export type Severity = "critical" | "high" | "medium" | "low" | "informational";
export type IncidentStatus = "open" | "investigating" | "resolved" | "false_positive";

export interface IncidentTimelineEvent {
  id: string;
  time: string;
  action: string;
  actor: string;
  description?: string;
}

export interface Incident {
  id: string;
  severity: Severity;
  attackType: string;
  rule: string;
  sourceIp: string;
  destination: string;
  mitre: string;
  mitreTactic: string;
  country: string;
  time: string;
  analyst: string;
  status: IncidentStatus;
  hostname: string;
  description: string;
  rawLog?: string;
  timeline: IncidentTimelineEvent[];
  networkInfo: {
    protocol: string;
    sourcePort: number;
    destinationPort: number;
    bytesSent: number;
    bytesReceived: number;
  };
  affectedAssets: string[];
}

export interface ThreatStatistic {
  id: string;
  category: string;
  count: number;
  trend: number;
}

export interface Threat {
  id: string;
  indicator: string;
  type: string;
  severity: Severity;
  firstSeen: string;
  lastSeen: string;
  source: string;
}

export interface MITRETechnique {
  id: string;
  name: string;
  tactic: string;
  description: string;
  url: string;
  platforms: string[];
}

export interface Notification {
  id: string;
  title: string;
  description: string;
  severity: Severity;
  category: string;
  source: string;
  asset: string;
  status: 'Open' | 'Investigating' | 'Resolved';
  read: boolean;
  mitreTechnique?: string;
  timestamp: string;
  recommendedAction: string;
}

export interface SystemHealth {
  id: string;
  component: string;
  status: "healthy" | "degraded" | "offline" | "disconnected";
  lastChecked: string;
  message?: string;
}

export interface Settings {
  id: string;
  theme: "light" | "dark" | "system";
  retentionDays: number;
  logLevel: "debug" | "info" | "warn" | "error";
  alertingEnabled: boolean;
}

export interface UserPreference {
  userId: string;
  defaultDashboard: string;
  emailNotifications: boolean;
  compactMode: boolean;
}
