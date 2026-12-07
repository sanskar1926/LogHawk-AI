import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/Card";
import { Edit3, Plus, User, Clock, Check } from "lucide-react";

interface Note {
  id: string;
  author: string;
  timestamp: string;
  text: string;
}

const DEFAULT_NOTES: Note[] = [
  {
    id: "n1",
    author: "Senior SOC Analyst",
    timestamp: "10 mins ago",
    text: "Correlated source IP with repeated auth failures on port 22. High likelihood of automated brute-force scanner."
  }
];

export const AnalystNotes = () => {
  const [notes, setNotes] = useState<Note[]>(() => {
    try {
      const saved = localStorage.getItem("loghawk_analyst_notes");
      return saved ? JSON.parse(saved) : DEFAULT_NOTES;
    } catch {
      return DEFAULT_NOTES;
    }
  });

  const [inputNote, setInputNote] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleAddNote = () => {
    if (!inputNote.trim()) return;
    const newNote: Note = {
      id: "n_" + Date.now(),
      author: "Senior SOC Analyst",
      timestamp: new Date().toLocaleTimeString(),
      text: inputNote.trim()
    };
    const updated = [newNote, ...notes];
    setNotes(updated);
    localStorage.setItem("loghawk_analyst_notes", JSON.stringify(updated));
    setInputNote("");
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  return (
    <Card className="animate-in fade-in duration-500 delay-500">
      <CardHeader className="border-b border-border/50 flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Edit3 className="h-4 w-4 text-primary" /> Analyst Notes & Evidence Log
        </CardTitle>
        <span className="text-xs text-secondary-text font-mono">{notes.length} note(s)</span>
      </CardHeader>
      <CardContent className="p-4 space-y-4">
        <div>
          <textarea 
            value={inputNote}
            onChange={(e) => setInputNote(e.target.value)}
            className="w-full h-24 bg-sidebar border border-border rounded-md p-3 text-sm text-text focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-secondary-text/50 resize-none transition-all"
            placeholder="Type investigation findings, threat actor attributions, or action notes..."
          />
          <div className="flex justify-between items-center mt-2">
            <span className="text-xs text-secondary-text">
              {saveSuccess && <span className="text-success font-medium flex items-center gap-1"><Check className="h-3.5 w-3.5" /> Note saved!</span>}
            </span>
            <button 
              onClick={handleAddNote}
              disabled={!inputNote.trim()}
              className="bg-primary hover:bg-primary/90 disabled:opacity-50 text-primary-foreground px-4 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" /> Save Note
            </button>
          </div>
        </div>

        {/* Existing Notes Feed */}
        <div className="space-y-3 pt-3 border-t border-border/50 max-h-60 overflow-y-auto">
          {notes.map((note) => (
            <div key={note.id} className="bg-sidebar/70 p-3 rounded-md border border-border/60 text-xs space-y-1">
              <div className="flex justify-between items-center text-secondary-text">
                <span className="font-semibold text-text flex items-center gap-1">
                  <User className="h-3 w-3 text-primary" /> {note.author}
                </span>
                <span className="flex items-center gap-1 font-mono text-[11px]">
                  <Clock className="h-3 w-3" /> {note.timestamp}
                </span>
              </div>
              <p className="text-text leading-relaxed whitespace-pre-wrap">{note.text}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

