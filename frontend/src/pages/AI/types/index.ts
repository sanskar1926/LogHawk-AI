export interface SuggestedPrompt {
  id: string;
  label: string;
  prompt: string;
}

export interface SecurityContext {
  incidentId?: string;
  severity?: 'critical' | 'high' | 'medium' | 'low';
  mitreTechnique?: string;
  asset?: string;
  source?: string;
  detectionTime?: string;
  status?: string;
  threatLevel?: string;
  relatedIoc?: string;
  recommendedAction?: string;
}

export interface AIStructuredContent {
  summary?: string;
  technicalAnalysis?: string;
  mitreMapping?: string;
  riskAssessment?: string;
  affectedAssets?: string[];
  indicators?: string[];
  recommendedActions?: string[];
  investigationSteps?: string[];
  references?: string[];
}

export interface ConversationMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string; // Used for user messages or fallback raw text
  structuredContent?: AIStructuredContent; // Used for assistant messages
  timestamp: string;
}

export interface Conversation {
  id: string;
  title: string;
  preview: string;
  timestamp: string;
  messages: ConversationMessage[];
  context?: SecurityContext;
}
