import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/Card";
import { MessageSquare, Plus, Search, Trash2 } from "lucide-react";
import type { Conversation } from "../types";

interface Props {
  conversations: Conversation[];
  activeId?: string;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
}

export const ConversationHistory = ({ conversations, activeId, onSelect, onNew, onDelete }: Props) => {
  return (
    <Card className="h-[calc(100vh-8rem)] flex flex-col border-border/50 animate-in fade-in duration-500 slide-in-from-left-4">
      <CardHeader className="p-4 border-b border-border/50 flex-shrink-0">
        <div className="flex items-center justify-between mb-4">
          <CardTitle className="text-sm flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-primary" />
            History
          </CardTitle>
          <button 
            onClick={onNew}
            className="flex items-center gap-1 bg-primary/10 hover:bg-primary/20 text-primary px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors border border-primary/20"
          >
            <Plus className="h-3.5 w-3.5" /> New Chat
          </button>
        </div>
        
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-secondary-text" />
          <input 
            type="text" 
            placeholder="Search conversations..." 
            className="w-full bg-background border border-border rounded-md pl-8 pr-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary text-text placeholder:text-secondary-text transition-colors"
          />
        </div>
      </CardHeader>

      <CardContent className="flex-1 overflow-y-auto p-2 space-y-1">
        {conversations.length === 0 ? (
          <div className="p-4 text-center text-sm text-secondary-text">
            No history yet.
          </div>
        ) : (
          conversations.map((conv) => (
            <div 
              key={conv.id}
              onClick={() => onSelect(conv.id)}
              className={`group flex items-start justify-between p-3 rounded-md cursor-pointer transition-colors ${
                activeId === conv.id 
                  ? 'bg-primary/10 border border-primary/20' 
                  : 'hover:bg-white/5 border border-transparent'
              }`}
            >
              <div className="min-w-0 pr-2">
                <div className={`text-sm font-medium truncate mb-1 ${activeId === conv.id ? 'text-primary' : 'text-text'}`}>
                  {conv.title}
                </div>
                <div className="text-xs text-secondary-text truncate">
                  {conv.preview}
                </div>
                <div className="text-[10px] text-secondary-text/70 mt-1 font-mono">
                  {new Date(conv.timestamp).toLocaleDateString()}
                </div>
              </div>
              
              <button 
                onClick={(e) => onDelete(conv.id, e)}
                className="opacity-0 group-hover:opacity-100 p-1.5 rounded-md text-secondary-text hover:text-destructive hover:bg-destructive/10 transition-all flex-shrink-0"
                aria-label="Delete conversation"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};
