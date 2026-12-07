export interface InvestigationData {
  summary: {
    investigationId: string;
    incidentId: string;
    severity: 'Critical' | 'High' | 'Medium' | 'Low';
    status: 'Open' | 'Investigating' | 'On Hold' | 'Resolved';
    analyst: string;
    createdTime: string;
    lastUpdated: string;
    duration: string;
  };
  caseDetails: {
    attackSummary: string;
    detectionRule: string;
    mitreMapping: string[];
    threatIntelligence: {
      actor: string;
      confidence: string;
      campaign: string;
    };
    affectedAssets: Array<{
      name: string;
      type: string;
      ip: string;
      criticality: string;
    }>;
    networkFlow: {
      source: string;
      destination: string;
      protocol: string;
      bytesSent: number;
      bytesReceived: number;
    };
    httpRequest?: {
      method: string;
      url: string;
      userAgent: string;
      payload: string;
    };
  };
  evidence: Array<{
    id: string;
    type: 'Log' | 'PCAP' | 'IOC' | 'Screenshot' | 'Attachment';
    title: string;
    timestamp: string;
    content: string;
    isKeyEvidence: boolean;
  }>;
  timeline: Array<{
    id: string;
    time: string;
    title: string;
    description: string;
    actor: string;
    type: 'Creation' | 'Detection' | 'Investigation' | 'Evidence' | 'Analysis' | 'Resolution';
  }>;
  correlationGraph: {
    nodes: Array<{ id: string; label: string; type: 'Incident' | 'IP' | 'Domain' | 'User' | 'Host' | 'Technique' | 'Threat' }>;
    links: Array<{ source: string; target: string; label: string }>;
  };
  relatedIncidents: Array<{
    id: string;
    similarity: number;
    technique: string;
    severity: 'Critical' | 'High' | 'Medium' | 'Low';
    status: string;
  }>;
  recommendedActions: Array<{
    id: string;
    title: string;
    description: string;
    category: 'Containment' | 'Monitoring' | 'Investigation' | 'Escalation';
  }>;
}
