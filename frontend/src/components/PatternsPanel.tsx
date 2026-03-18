import { memo } from "react";
import { BarChart3, Clock3, TrendingUp } from "lucide-react";

export interface PatternAnalysisData {
    top_categories: { category: string; count: number }[];
    high_risk_times: string[];
    repeat_impulse_patterns: string[];
    risk_score: number;
}

interface Props {
    data: PatternAnalysisData | null;
    isLoading: boolean;
}

export const PatternsPanel = memo(function PatternsPanel({ data, isLoading }: Props) {
    if (isLoading || !data) {
        return (
            <div className="w-full glass-card rounded-2xl p-6 min-h-[150px] flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-white/20 border-t-white/80 rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="w-full glass-card rounded-2xl p-6 flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
                        <BarChart3 size={20} />
                    </div>
                    <h3 className="text-lg font-semibold text-white">Pattern Intelligence</h3>
                </div>
                <div className="flex flex-col items-end">
                    <span className="text-[10px] text-neutral-500 uppercase font-bold tracking-widest">Risk Index</span>
                    <span className={`text-xl font-bold ${data.risk_score > 60 ? 'text-rose-400' : 'text-emerald-400'}`}>
                        {data.risk_score}/100
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Top Categories */}
                <div className="flex flex-col gap-4">
                    <h4 className="text-xs font-bold text-neutral-500 uppercase tracking-widest flex items-center gap-2">
                        <TrendingUp size={14} /> Impulse Heatmap
                    </h4>
                    <div className="flex flex-col gap-3">
                        {data.top_categories?.map((cat, idx) => (
                            <div key={idx} className="flex flex-col gap-1.5">
                                <div className="flex justify-between text-xs text-neutral-400">
                                    <span className="capitalize">{cat.category}</span>
                                    <span>{cat.count}</span>
                                </div>
                                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-blue-500/40 rounded-full"
                                        style={{ width: `${(cat.count / data.top_categories[0].count) * 100}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* High Risk Times & Triggers */}
                <div className="flex flex-col gap-6">
                    <div className="flex flex-col gap-3">
                        <h4 className="text-xs font-bold text-neutral-500 uppercase tracking-widest flex items-center gap-2">
                            <Clock3 size={14} /> Danger Windows
                        </h4>
                        <div className="flex flex-wrap gap-2">
                            {data.high_risk_times?.length > 0 ? data.high_risk_times.map((time, idx) => (
                                <span key={idx} className="px-2 py-1 rounded-md bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] font-bold">
                                    {time}
                                </span>
                            )) : (
                                <span className="text-xs text-neutral-600">No time-based risk clusters detected.</span>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col gap-3">
                        <h4 className="text-xs font-bold text-neutral-500 uppercase tracking-widest">Repeated Triggers</h4>
                        <div className="flex flex-col gap-2">
                            {data.repeat_impulse_patterns?.map((pattern, idx) => (
                                <div key={idx} className="p-2 rounded-lg bg-amber-500/5 border border-amber-500/10 text-[11px] text-amber-200/70">
                                    {pattern}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
});
