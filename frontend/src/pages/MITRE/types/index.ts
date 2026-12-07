export interface MITREData {
  topSummary: {
    observedTechniques: number;
    coveredTechniques: number;
    highRiskTechniques: number;
    detectionCoverage: number;
    lastUpdated: string;
  };
  coverageMetrics: Array<{
    label: string;
    value: string | number;
    trend?: string;
    isPositive?: boolean;
    isCritical?: boolean;
  }>;
  matrix: {
    tactics: Array<{
      id: string;
      name: string;
      techniques: Array<{
        id: string;
        name: string;
        status: 'Observed' | 'Detected' | 'Not Covered' | 'Critical';
      }>;
    }>;
  };
  techniques: Array<{
    id: string;
    name: string;
    tactic: string;
    platform: string;
    detectionStatus: 'Detected' | 'Not Covered' | 'Partial';
    severity: 'Critical' | 'High' | 'Medium' | 'Low';
    incidentCount: number;
    coverage: number;
    confidence: string;
    lastSeen: string;
    description: string;
    detectionRules: string[];
    relatedThreats: string[];
    recommendedActions: string[];
    detectionNotes: string;
  }>;
  detectionCoverage: {
    byTactic: Array<{ name: string; value: number }>;
    bySeverity: Array<{ name: string; value: number }>;
    gaps: string[];
    unmapped: number;
    recentlyObserved: Array<{ id: string; name: string; count: number }>;
    frequentlyTriggered: Array<{ id: string; name: string; count: number }>;
  };
  threatMapping: Array<{
    technique: string;
    threatActor: string;
    incident: string;
    detectionRule: string;
    status: 'Active' | 'Mitigated' | 'Monitoring';
  }>;
  analytics: {
    topTechniques: Array<{ name: string; value: number }>;
    topTactics: Array<{ name: string; value: number }>;
    successRate: Array<{ time: string; rate: number }>;
    techniqueFrequency: Array<{ time: string; count: number }>;
  };
  sidebar: {
    recentlyObserved: Array<{ id: string; name: string; time: string }>;
    criticalAlerts: Array<{ message: string; time: string }>;
    improvements: string[];
    mostActiveTactic: { name: string; count: number; trend: string };
    health: { score: number; status: 'Healthy' | 'Warning' | 'Critical' };
  };
}
