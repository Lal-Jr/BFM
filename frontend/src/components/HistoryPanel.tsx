import { memo } from "react";
import { Clock } from "lucide-react";

export interface DecisionHistoryItem {
    id: string;
    impulse: string;
    category: string;
    decision_score: number;
    recommendation: string;
    created_at: string;
}

interface HistoryProps {
    history: DecisionHistoryItem[];
    isLoading: boolean;
}

export const HistoryPanel = memo(function HistoryPanel({ history, isLoading }: HistoryProps) {
    if (isLoading) {
        return (
            <div className="w-full glass-card rounded-2xl p-6 flex items-center justify-center min-h-[300px]">
                <div className="w-6 h-6 border-2 border-white/20 border-t-white/80 rounded-full animate-spin" />
            </div>
        );
    }

    if (!history || history.length === 0) {
        return (
            <div className="w-full glass-card rounded-2xl p-6 flex flex-col items-center justify-center min-h-[300px] text-neutral-500">
                <Clock size={32} className="mb-4 opacity-20" />
                <p className="text-sm">No impulse decisions recorded yet.</p>
            </div>
        );
    }

    const getScoreColor = (score: number) => {
        if (score >= 80) return "text-emerald-400";
        if (score >= 60) return "text-amber-400";
        if (score >= 40) return "text-orange-400";
        return "text-rose-400";
    };

    return (
        <div className="w-full glass-card rounded-2xl p-2 md:p-4 flex flex-col gap-2 max-h-[500px] overflow-y-auto no-scrollbar">
            {history.map((item) => {
                const date = new Date(item.created_at);
                const timeString = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                const dateString = date.toLocaleDateString([], { month: 'short', day: 'numeric' });

                return (
                    <div key={item.id} className="flex flex-col gap-3 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors border border-white/5 cursor-default">

                        {/* Header row: Left Date, Right Score */}
                        <div className="flex justify-between items-start">
                            <span className="text-xs text-neutral-500 font-medium">
                                {dateString} • {timeString}
                            </span>
                            <div className="flex items-center gap-2">
                                <span className={`text-sm font-bold ${getScoreColor(item.decision_score)} bg-black/20 px-2 py-0.5 rounded-full border border-white/5`}>
                                    {item.decision_score}
                                </span>
                            </div>
                        </div>

                        {/* Main content */}
                        <p className="text-white/90 text-sm font-medium leading-relaxed">&quot;{item.impulse}&quot;</p>

                        {/* Footer markers */}
                        <div className="flex gap-2 items-center mt-1">
                            <span className="text-[10px] uppercase font-bold tracking-widest text-white/30 truncate max-w-[120px]">
                                {item.category}
                            </span>
                            <span className="w-1 h-1 rounded-full bg-white/10" />
                            <span className="text-xs text-neutral-400 truncate">
                                {item.recommendation}
                            </span>
                        </div>
                    </div>
                );
            })}
        </div>
    );
});
