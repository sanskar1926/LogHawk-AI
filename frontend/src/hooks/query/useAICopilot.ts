import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AIService } from "../../services/AIService";
import { QueryKeys } from "../../query";
import type { SecurityContext } from "../../pages/AI/types";

export function useAICopilot(conversationId?: string) {
  const queryClient = useQueryClient();

  const statusQuery = useQuery({
    queryKey: [...QueryKeys.AI.CONVERSATIONS, 'status'],
    queryFn: () => AIService.getStatus(),
  });

  const conversationsQuery = useQuery({
    queryKey: QueryKeys.AI.CONVERSATIONS,
    queryFn: () => AIService.getConversations(),
  });

  const activeConversationQuery = useQuery({
    queryKey: QueryKeys.AI.CONVERSATION(conversationId || ""),
    queryFn: () => AIService.getConversation(conversationId!),
    enabled: !!conversationId,
  });

  const promptsQuery = useQuery({
    queryKey: QueryKeys.AI.PROMPTS,
    queryFn: () => AIService.getSuggestedPrompts(),
  });

  const contextQuery = useQuery({
    queryKey: QueryKeys.AI.CONTEXT("current"),
    queryFn: () => AIService.getSecurityContext(),
  });

  const createConversation = useMutation({
    mutationFn: ({ title, context }: { title: string; context?: SecurityContext }) => 
      AIService.createConversation(title, context),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QueryKeys.AI.CONVERSATIONS });
    },
  });

  const deleteConversation = useMutation({
    mutationFn: (id: string) => AIService.deleteConversation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QueryKeys.AI.CONVERSATIONS });
    },
  });

  const clearConversation = useMutation({
    mutationFn: (id: string) => AIService.clearConversation(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: QueryKeys.AI.CONVERSATION(id) });
      queryClient.invalidateQueries({ queryKey: QueryKeys.AI.CONVERSATIONS });
    },
  });

  const addUserMessage = useMutation({
    mutationFn: ({ id, content }: { id: string; content: string }) => 
      AIService.addUserMessage(id, content),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: QueryKeys.AI.CONVERSATION(id) });
    },
  });

  const sendMessage = useMutation({
    mutationFn: ({ id, content }: { id: string; content: string }) => 
      AIService.sendMessage(id, content),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: QueryKeys.AI.CONVERSATION(id) });
      queryClient.invalidateQueries({ queryKey: QueryKeys.AI.CONVERSATIONS }); // To update preview
    },
  });

  return {
    status: statusQuery.data?.data,
    isStatusLoading: statusQuery.isLoading,
    
    conversations: conversationsQuery.data?.data || [],
    isConversationsLoading: conversationsQuery.isLoading,
    
    activeConversation: activeConversationQuery.data?.data,
    isActiveConversationLoading: activeConversationQuery.isLoading,
    
    prompts: promptsQuery.data?.data || [],
    securityContext: contextQuery.data?.data,
    
    createConversation,
    deleteConversation,
    clearConversation,
    addUserMessage,
    sendMessage
  };
}
