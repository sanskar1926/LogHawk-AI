import { useState, useRef, useEffect } from "react";
import { Card } from "../../../components/ui/Card";
import { Send, Bot, Sparkles, Loader2 } from "lucide-react";
import { MessageBubble } from "./MessageBubble";
import { SuggestedPrompts } from "./SuggestedPrompts";
import type { Conversation, SuggestedPrompt } from "../types";

interface Props {
  conversation?: Conversation;
  prompts: SuggestedPrompt[];
  isTyping: boolean;
  onSendMessage: (content: string) => void;
  onSelectPrompt: (prompt: string) => void;
}

export const AIChat = ({ conversation, prompts, isTyping, onSendMessage, onSelectPrompt }: Props) => {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversation?.messages, isTyping]);

  const handleSend = () => {
    if (!input.trim() || isTyping) return;
    onSendMessage(input.trim());
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Card className="h-[calc(100vh-8rem)] flex flex-col border-border/50 bg-background/50 relative overflow-hidden">
      {/* Header */}
      <div className="absolute top-0 left-0 w-full h-14 bg-background/80 backdrop-blur-md border-b border-border/50 flex items-center px-6 z-10">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-primary/20 flex items-center justify-center border border-primary/30">
            <Bot className="h-4 w-4 text-primary" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-text">Security Copilot</h2>
            <div className="text-[10px] text-secondary-text flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-success"></span> AI Assistant Online
            </div>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto pt-20 pb-6 px-4 md:px-8 custom-scrollbar">
        {!conversation || conversation.messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center">
            <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 border border-primary/20 shadow-[0_0_30px_rgba(var(--primary),0.1)]">
              <Sparkles className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-2xl font-semibold text-text mb-2">LogHawk Security Copilot</h2>
            <p className="text-secondary-text text-sm mb-8 max-w-md text-center">
              Your AI-powered SOC assistant. Ask me to analyze alerts, explain logs, or map activities to MITRE ATT&CK.
            </p>
            <SuggestedPrompts prompts={prompts} onSelect={onSelectPrompt} />
          </div>
        ) : (
          <div className="space-y-6 max-w-4xl mx-auto pb-4">
            {conversation.messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            
            {isTyping && (
              <div className="flex gap-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="flex-shrink-0 h-8 w-8 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center self-start mt-1 shadow-[0_0_10px_rgba(var(--primary),0.2)]">
                  <Bot className="h-4 w-4 text-primary" />
                </div>
                <div className="bg-white/5 border border-white/5 text-text rounded-2xl rounded-tl-sm px-6 py-4 max-w-[85%] flex items-center gap-2">
                  <Loader2 className="h-4 w-4 text-primary animate-spin" />
                  <span className="text-sm text-secondary-text animate-pulse">Analyzing security context...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-background border-t border-border/50">
        <div className="max-w-4xl mx-auto relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about an incident, log, or MITRE technique..."
            className="w-full bg-white/5 border border-border focus:border-primary/50 rounded-xl pl-4 pr-12 py-3 text-sm text-text placeholder:text-secondary-text focus:outline-none focus:ring-1 focus:ring-primary resize-none custom-scrollbar transition-all shadow-inner"
            rows={1}
            style={{ minHeight: '52px', maxHeight: '150px' }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg bg-primary text-primary-foreground disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary/90 transition-colors shadow-md"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
        <div className="text-center mt-2 text-[10px] text-secondary-text">
          Security Copilot can make mistakes. Verify critical actions before execution.
        </div>
      </div>
    </Card>
  );
};
