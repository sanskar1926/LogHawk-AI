export type Severity = "critical" | "high" | "medium" | "low" | "informational";
export type Status = "open" | "investigating" | "resolved" | "false_positive";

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
  status: Status;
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
