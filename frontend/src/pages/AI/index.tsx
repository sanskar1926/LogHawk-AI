import { useState, useEffect } from "react";
import { useAICopilot } from "../../hooks/query";
import { PageContainer } from "../../layout/PageContainer";
import { ConversationHistory } from "./components/ConversationHistory";
import { AIChat } from "./components/AIChat";
import { SecurityContextPanel } from "./components/SecurityContextPanel";

export default function AIPage() {
  const [activeId, setActiveId] = useState<string | undefined>();
  
  const {
    status,
    conversations,
    activeConversation,
    prompts,
    securityContext,
    createConversation,
    deleteConversation,
    addUserMessage,
    sendMessage: aiSendMessage
  } = useAICopilot(activeId);

  // Auto-select first conversation if none active
  useEffect(() => {
    if (!activeId && conversations.length > 0) {
      setActiveId(conversations[0].id);
    }
  }, [conversations, activeId]);

  const handleNewChat = async () => {
    const res = await createConversation.mutateAsync({ title: "New Conversation" });
    if (res.data) {
      setActiveId(res.data.id);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await deleteConversation.mutateAsync(id);
    if (activeId === id) {
      setActiveId(undefined);
    }
  };

  const handleSendMessage = async (content: string) => {
    let targetId = activeId;
    if (!targetId) {
      const res = await createConversation.mutateAsync({ 
        title: content.substring(0, 30) + "...", 
        context: securityContext 
      });
      if (res.data) {
        targetId = res.data.id;
        setActiveId(targetId);
      }
    }

    if (targetId) {
      // Optimistically add user message first
      await addUserMessage.mutateAsync({ id: targetId, content });
      // Trigger AI processing
      await aiSendMessage.mutateAsync({ id: targetId, content });
    }
  };

  return (
    <PageContainer>
      {status && (!status.enabled || !status.reachable) && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 mb-6 flex items-start gap-3">
          <div className="mt-0.5 text-red-400">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-medium text-red-400">Local AI Unavailable</h3>
            <p className="mt-1 text-sm text-red-400/80">
              Start Ollama locally and ensure the configured <code>{status.model}</code> model is installed.
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6 h-full">
        {/* Left: History */}
        <div className="w-full lg:w-72 flex-shrink-0">
          <ConversationHistory 
            conversations={conversations} 
            activeId={activeId} 
            onSelect={setActiveId}
            onNew={handleNewChat}
            onDelete={handleDelete}
          />
        </div>
        
        {/* Center: Chat */}
        <div className="flex-1 min-w-0">
          <AIChat 
            conversation={activeConversation} 
            prompts={prompts} 
            isTyping={aiSendMessage.isPending}
            onSendMessage={handleSendMessage}
            onSelectPrompt={handleSendMessage}
          />
        </div>

        {/* Right: Security Context */}
        <div className="w-full lg:w-80 flex-shrink-0 hidden xl:block">
          <SecurityContextPanel context={activeConversation?.context || securityContext} />
        </div>
      </div>
    </PageContainer>
  );
}
