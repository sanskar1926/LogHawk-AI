import axios from "axios";
import { mockSuggestedPrompts } from "../pages/AI/mock/ai.mock";
import type { Conversation, SuggestedPrompt, SecurityContext, ConversationMessage } from "../pages/AI/types";
import type { ApiResponse } from "../models";

const API_BASE = `${import.meta.env.VITE_API_BASE_URL ?? "/api/v1"}/investigation`;

export const AICopilotAdapter = {
  getStatus: async (): Promise<ApiResponse<any>> => {
    try {
      const response = await axios.get(`${API_BASE}/status`);
      return response.data;
    } catch (error: any) {
      return { success: false, message: error.message, data: {} as any };
    }
  },

  getConversations: async (): Promise<ApiResponse<Conversation[]>> => {
    try {
      const response = await axios.get(`${API_BASE}/conversations`);
      return response.data;
    } catch (error: any) {
      return { success: false, message: error.message, data: [] };
    }
  },

  getConversation: async (id: string): Promise<ApiResponse<Conversation | undefined>> => {
    try {
      const response = await axios.get(`${API_BASE}/conversations/${id}`);
      return response.data;
    } catch (error: any) {
      return { success: false, message: error.message, data: undefined };
    }
  },

  createConversation: async (title: string, context?: SecurityContext): Promise<ApiResponse<Conversation>> => {
    try {
      const response = await axios.post(`${API_BASE}/conversations`, { title, context });
      return response.data;
    } catch (error: any) {
      return { success: false, message: error.message, data: {} as Conversation };
    }
  },

  deleteConversation: async (id: string): Promise<ApiResponse<boolean>> => {
    try {
      const response = await axios.delete(`${API_BASE}/conversations/${id}`);
      return response.data;
    } catch (error: any) {
      return { success: false, message: error.message, data: false };
    }
  },

  clearConversation: async (id: string): Promise<ApiResponse<boolean>> => {
    return AICopilotAdapter.deleteConversation(id);
  },

  sendMessage: async (conversationId: string, messageContent: string): Promise<ApiResponse<ConversationMessage>> => {
    try {
      const response = await axios.post(`${API_BASE}/conversations/${conversationId}/messages`, { content: messageContent });
      return response.data;
    } catch (error: any) {
      return { 
        success: false, 
        message: error.response?.data?.detail || error.message,
        data: {} as ConversationMessage
      };
    }
  },

  addUserMessage: async (_conversationId: string, messageContent: string): Promise<ApiResponse<ConversationMessage>> => {
    const tempMsg: ConversationMessage = {
      id: `temp-${Date.now()}`,
      role: "user",
      content: messageContent,
      timestamp: new Date().toISOString()
    };
    return Promise.resolve({ success: true, data: tempMsg });
  },

  getSuggestedPrompts: async (): Promise<ApiResponse<SuggestedPrompt[]>> => {
    return Promise.resolve({
      success: true,
      data: mockSuggestedPrompts
    });
  },

  getSecurityContext: async (incidentId?: string): Promise<ApiResponse<SecurityContext>> => {
    return Promise.resolve({
      success: true,
      data: incidentId ? { incidentId } : {}
    });
  }
};
