import type { SuggestedPrompt } from "../types";

export const mockSuggestedPrompts: SuggestedPrompt[] = [
  { id: '1', label: 'Explain this incident', prompt: 'Can you explain the current incident in detail?' },
  { id: '2', label: 'Summarize today\'s incidents', prompt: 'Please summarize the key incidents that occurred today.' },
  { id: '3', label: 'Explain MITRE Technique', prompt: 'Explain the MITRE technique associated with this alert.' },
  { id: '4', label: 'Recommend containment', prompt: 'What are the recommended containment actions for this threat?' },
  { id: '5', label: 'Explain suspicious log', prompt: 'Analyze and explain this suspicious log entry.' },
  { id: '6', label: 'Analyze IOC', prompt: 'Analyze the indicators of compromise related to this event.' },
  { id: '7', label: 'Explain SQL Injection', prompt: 'Provide a detailed explanation of SQL Injection.' },
  { id: '8', label: 'Explain PowerShell Activity', prompt: 'Explain the risks associated with encoded PowerShell execution.' },
  { id: '9', label: 'Recommend investigation steps', prompt: 'What investigation steps should I take next?' }
];
