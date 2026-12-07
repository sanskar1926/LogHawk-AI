import type { SuggestedPrompt } from "../types";
import { Sparkles } from "lucide-react";

interface Props {
  prompts: SuggestedPrompt[];
  onSelect: (prompt: string) => void;
}

export const SuggestedPrompts = ({ prompts, onSelect }: Props) => {
  return (
    <div className="w-full max-w-3xl mx-auto mt-8 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-200">
      <div className="flex items-center justify-center gap-2 mb-6">
        <Sparkles className="h-5 w-5 text-primary" />
        <h3 className="text-lg font-medium text-text">How can I help you investigate?</h3>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {prompts.map((p) => (
          <button
            key={p.id}
            onClick={() => onSelect(p.prompt)}
            className="text-left bg-card hover:bg-primary/10 border border-border/50 hover:border-primary/30 rounded-xl p-4 transition-all group"
          >
            <div className="text-sm font-medium text-text group-hover:text-primary transition-colors mb-1">
              {p.label}
            </div>
            <div className="text-xs text-secondary-text line-clamp-2">
              {p.prompt}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
