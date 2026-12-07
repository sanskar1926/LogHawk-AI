export interface ThreatIntelData {
  topSummary: {
    threatLevel: string;
    todayThreatCount: string;
    lastUpdated: string;
  };
  metrics: Array<{
    label: string;
    value: string;
    trend: string;
    isPositive: boolean;
  }>;
  sourceAnalysis: {
    topCountries: Array<{ name: string; count: number }>;
    topIps: Array<{ ip: string; count: number }>;
    topDestinations: Array<{ name: string; count: number }>;
    topUserAgents: Array<{ name: string; count: number }>;
    topAttackTypes: Array<{ name: string; count: number }>;
    topRules: Array<{ name: string; count: number }>;
  };
  iocs: Array<{
    id: string;
    type: string;
    value: string;
    category: string;
    severity: string;
    confidence: string;
    firstSeen: string;
    lastSeen: string;
    status: string;
  }>;
  topAttackers: Array<{
    id: string;
    attacker: string;
    country: string;
    attackCount: number;
    primaryTechnique: string;
    riskScore: number;
    lastActivity: string;
    status: string;
  }>;
  timeline: Array<{
    time: string;
    events: number;
  }>;
  distribution: {
    attackTypes: Array<{ name: string; value: number }>;
    countries: Array<{ name: string; value: number }>;
    mitreTactics: Array<{ name: string; value: number }>;
    riskLevels: Array<{ name: string; value: number }>;
  };
  recommendedActions: string[];
}
