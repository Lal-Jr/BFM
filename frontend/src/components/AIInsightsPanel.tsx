import { memo } from "react";
import { BrainCircuit, AlertTriangle, Lightbulb } from "lucide-react";

export interface AIInsightsData {
    insight_summary: string;
    behavioral_risks: string[];
    recommendations: string[];
}

interface Props {
    insights: AIInsightsData | null;
    isLoading: boolean;
}

export const AIInsightsPanel = memo(function AIInsightsPanel({ insights, isLoading }: Props) {
    if (isLoading || !insights) {
        return (
            <div className="w-full glass-card rounded-2xl p-6 min-h-[150px] flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-white/20 border-t-white/80 rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="w-full glass-card rounded-2xl p-6 flex flex-col gap-6">
            <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-purple-500/20 text-purple-400">
                    <BrainCircuit size={20} />
                </div>
                <h3 className="text-lg font-semibold text-white">AI Behavioral Coach</h3>
            </div>

            <p className="text-neutral-300 text-sm leading-relaxed border-l-2 border-purple-500/50 pl-4 italic">
                &quot;{insights.insight_summary}&quot;
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-2 text-rose-400 text-xs font-bold uppercase tracking-widest">
                        <AlertTriangle size={14} /> Behavioral Risks
                    </div>
                    <ul className="flex flex-col gap-2">
                        {insights.behavioral_risks?.map((risk, idx) => (
                            <li key={idx} className="text-sm text-neutral-400 flex items-start gap-2">
                                <span className="w-1 h-1 rounded-full bg-rose-500/50 mt-2 shrink-0" />
                                {risk}
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-widest">
                        <Lightbulb size={14} /> Recommendations
                    </div>
                    <ul className="flex flex-col gap-2">
                        {insights.recommendations?.map((rec, idx) => (
                            <li key={idx} className="text-sm text-neutral-400 flex items-start gap-2">
                                <span className="w-1 h-1 rounded-full bg-emerald-500/50 mt-2 shrink-0" />
                                {rec}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
});
