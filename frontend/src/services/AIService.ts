import { AICopilotAdapter } from "../adapters/AICopilotAdapter";
import type { SecurityContext } from "../pages/AI/types";

export class AIService {
  static async getStatus() {
    return AICopilotAdapter.getStatus();
  }

  static async getConversations() {
    return AICopilotAdapter.getConversations();
  }

  static async getConversation(id: string) {
    return AICopilotAdapter.getConversation(id);
  }

  static async createConversation(title: string = "New Conversation", context?: SecurityContext) {
    return AICopilotAdapter.createConversation(title, context);
  }

  static async deleteConversation(id: string) {
    return AICopilotAdapter.deleteConversation(id);
  }

  static async clearConversation(id: string) {
    return AICopilotAdapter.clearConversation(id);
  }

  static async addUserMessage(conversationId: string, content: string) {
    return AICopilotAdapter.addUserMessage(conversationId, content);
  }

  static async sendMessage(conversationId: string, content: string) {
    // This method handles the assistant's response generation
    return AICopilotAdapter.sendMessage(conversationId, content);
  }

  static async getSuggestedPrompts() {
    return AICopilotAdapter.getSuggestedPrompts();
  }

  static async getSecurityContext(incidentId?: string) {
    return AICopilotAdapter.getSecurityContext(incidentId);
  }
}
