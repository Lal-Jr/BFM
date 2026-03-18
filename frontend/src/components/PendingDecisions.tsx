import { memo, useState, useEffect } from "react";
import { Hourglass, CheckCircle2, RotateCcw } from "lucide-react";

export interface PendingDecision {
    id: string;
    impulse: string;
    category: string;
    decision_score: number;
    recommendation: string;
    reconsider_after: string;
}

interface Props {
    decisions: PendingDecision[];
    onReconsider: (id: string) => void;
    isLoading: boolean;
}

const CountdownTimer = ({ targetDate }: { targetDate: string }) => {
    const [timeLeft, setTimeLeft] = useState<string>("");

    useEffect(() => {
        const calculate = () => {
            const now = new Date().getTime();
            const target = new Date(targetDate).getTime();
            const diff = target - now;

            if (diff <= 0) {
                setTimeLeft("READY");
                return;
            }

            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

            let str = "";
            if (days > 0) str += `${days}d `;
            str += `${hours}h ${minutes}m`;
            setTimeLeft(str);
        };

        calculate();
        const interval = setInterval(calculate, 60000);
        return () => clearInterval(interval);
    }, [targetDate]);

    const isReady = timeLeft === "READY";

    return (
        <span className={`text-[10px] font-bold tabular-nums ${isReady ? 'text-emerald-400' : 'text-amber-400'}`}>
            {timeLeft}
        </span>
    );
};

export const PendingDecisions = memo(function PendingDecisions({ decisions, onReconsider, isLoading }: Props) {
    if (isLoading) {
        return (
            <div className="w-full glass-card rounded-2xl p-6 flex items-center justify-center min-h-[200px]">
                <div className="w-6 h-6 border-2 border-white/20 border-t-white/80 rounded-full animate-spin" />
            </div>
        );
    }

    if (!decisions || decisions.length === 0) {
        return (
            <div className="w-full glass-card rounded-2xl p-8 flex flex-col items-center justify-center text-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                    <CheckCircle2 size={24} />
                </div>
                <p className="text-neutral-500 text-sm">No pending reconsiderations. You&apos;re doing great!</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 mb-2">
                <Hourglass size={18} className="text-amber-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-widest">Reflection Pipeline</h3>
            </div>

            <div className="grid grid-cols-1 gap-3">
                {decisions.map((d) => {
                    const isReady = new Date(d.reconsider_after).getTime() <= new Date().getTime();

                    return (
                        <div key={d.id} className="glass-card rounded-xl p-4 flex flex-col gap-3 border border-white/5 hover:border-white/10 transition-all">
                            <div className="flex justify-between items-start">
                                <span className="text-[10px] uppercase font-bold text-neutral-500 tracking-tighter">
                                    {d.category}
                                </span>
                                <div className="flex flex-col items-end gap-1">
                                    <span className="text-[10px] text-neutral-600 uppercase font-medium">Availability</span>
                                    <CountdownTimer targetDate={d.reconsider_after} />
                                </div>
                            </div>

                            <p className="text-sm text-white/90 font-medium">&quot;{d.impulse}&quot;</p>

                            <div className="flex items-center justify-between mt-1">
                                <div className="flex items-center gap-2">
                                    <div className={`w-1.5 h-1.5 rounded-full ${isReady ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                                    <span className="text-[11px] text-neutral-400">{d.recommendation}</span>
                                </div>

                                {isReady && (
                                    <button
                                        onClick={() => onReconsider(d.id)}
                                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-black text-[11px] font-bold hover:bg-neutral-200 transition-colors shadow-lg"
                                    >
                                        <RotateCcw size={12} /> Reconsider
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
});
