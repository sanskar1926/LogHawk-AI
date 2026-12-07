export interface LiveMonitoringData {
  topSummary: {
    eventsToday: string | number;
    eventsPerMinute: string | number;
    criticalEvents: string | number;
    streamStatus: 'Active' | 'Degraded' | 'Offline';
    lastUpdated: string;
  };
  metrics: Array<{
    label: string;
    value: string | number;
    trend?: string;
    isPositive?: boolean;
    isCritical?: boolean;
  }>;
  events: Array<{
    id: string;
    timestamp: string;
    severity: 'Critical' | 'High' | 'Medium' | 'Low';
    eventType: string;
    sourceIp: string;
    destination: string;
    rule: string;
    mitreTechnique: string;
    status: 'Processed' | 'Investigating' | 'Blocked' | 'Alerted';
    analyst: string;
    rawLog?: string;
    networkDetails: {
      protocol: string;
      sourcePort: number;
      destinationPort: number;
      bytesSent: number;
      bytesReceived: number;
    };
    httpRequest?: {
      method: string;
      url: string;
      userAgent: string;
      statusCode: number;
    };
    relatedIncidents: string[];
    threatIntel: {
      indicator: string;
      confidence: string;
      campaign: string;
    };
    analystNotes: string;
    recommendedActions: string[];
    timeline: Array<{
      time: string;
      action: string;
      actor: string;
    }>;
  }>;
  analytics: {
    eventsOverTime: Array<{ time: string; count: number }>;
    severityDistribution: Array<{ name: string; value: number }>;
    attackTypes: Array<{ name: string; value: number }>;
    mitreDistribution: Array<{ name: string; value: number }>;
    sourceCountries: Array<{ name: string; value: number }>;
    topRules: Array<{ name: string; count: number }>;
  };
  sidebar: {
    threatLevel: 'Critical' | 'Elevated' | 'Normal';
    mostActiveSource: { ip: string; count: number; country: string };
    latestCritical: { message: string; time: string };
    recentlyTriggeredRules: Array<{ rule: string; time: string }>;
    analystActivity: Array<{ name: string; action: string; time: string }>;
  };
}
