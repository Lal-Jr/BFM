import { memo } from "react";
import { Activity, Target, Zap, Hash } from "lucide-react";

export interface InsightsData {
    total_decisions: number;
    impulsive_percentage: number;
    top_category: string;
    avg_score: number;
}

interface InsightsProps {
    data: InsightsData | null;
    isLoading: boolean;
}

export const InsightsDashboard = memo(function InsightsDashboard({ data, isLoading }: InsightsProps) {
    if (isLoading || !data) {
        return (
            <div className="w-full glass-card rounded-2xl p-6 min-h-[200px] flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-white/20 border-t-white/80 rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="w-full glass-card rounded-2xl p-6 grid grid-cols-2 gap-4">
            {/* Total Decisions */}
            <div className="flex flex-col gap-2 p-3 rounded-xl bg-white/5 border border-white/5">
                <div className="flex items-center gap-2 text-neutral-400">
                    <Hash size={16} />
                    <span className="text-xs uppercase tracking-wider font-semibold">Total Eval</span>
                </div>
                <div className="text-3xl font-bold text-white">{data.total_decisions}</div>
            </div>

            {/* Impulsive Rate */}
            <div className="flex flex-col gap-2 p-3 rounded-xl bg-rose-500/5 border border-rose-500/10">
                <div className="flex items-center gap-2 text-rose-400/80">
                    <Zap size={16} />
                    <span className="text-xs uppercase tracking-wider font-semibold">% Impulsive</span>
                </div>
                <div className="text-3xl font-bold text-rose-100">{data.impulsive_percentage.toFixed(0)}%</div>
            </div>

            {/* Avg Score */}
            <div className="flex flex-col gap-2 p-3 rounded-xl bg-amber-500/5 border border-amber-500/10">
                <div className="flex items-center gap-2 text-amber-500/80">
                    <Activity size={16} />
                    <span className="text-xs uppercase tracking-wider font-semibold">Avg Score</span>
                </div>
                <div className="text-3xl font-bold text-amber-100">{data.avg_score.toFixed(1)}</div>
            </div>

            {/* Top Category */}
            <div className="flex flex-col gap-2 p-3 rounded-xl bg-blue-500/5 border border-blue-500/10">
                <div className="flex items-center gap-2 text-blue-400/80">
                    <Target size={16} />
                    <span className="text-xs uppercase tracking-wider font-semibold">Top Category</span>
                </div>
                <div className="text-lg leading-tight font-bold text-blue-100 mt-1 capitalize truncate" title={data.top_category}>
                    {data.top_category}
                </div>
            </div>
        </div>
    );
});
