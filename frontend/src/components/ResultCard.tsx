import { motion } from "framer-motion";
import { Hand, Map, ArrowRight, ShieldCheck, LucideIcon } from "lucide-react";

interface ResultCardProps {
    score: number;
    recommendation: string;
    reflectionSummary: string;
}

export function ResultCard({ score, recommendation, reflectionSummary }: ResultCardProps) {

    // Visual categorization
    const getUiTraits = () => {
        switch (recommendation.toLowerCase()) {
            case "buy":
                return { icon: ShieldCheck, color: "text-emerald-400", bg: "bg-emerald-400/10", border: "border-emerald-400/20" };
            case "wait 24 hours":
                return { icon: Map, color: "text-amber-400", bg: "bg-amber-400/10", border: "border-amber-400/20" };
            case "wait 7 days":
                return { icon: Hand, color: "text-orange-400", bg: "bg-orange-400/10", border: "border-orange-400/20" };
            case "avoid purchase":
                return { icon: ShieldCheck, color: "text-rose-400", bg: "bg-rose-400/10", border: "border-rose-400/20" };
            default:
                return { icon: ArrowRight, color: "text-blue-400", bg: "bg-blue-400/10", border: "border-blue-400/20" };
        }
    };

    const traits = getUiTraits();
    const Icon = traits.icon;

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full mt-4 glass-card rounded-3xl p-6 md:p-8 flex flex-col gap-6"
        >
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h3 className="text-neutral-400 text-sm font-medium uppercase tracking-wider mb-2">Final Verdict</h3>
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-xl ${traits.bg} ${traits.color}`}>
                            <Icon size={24} />
                        </div>
                        <h2 className="text-2xl md:text-3xl font-semibold text-white tracking-tight">{recommendation}</h2>
                    </div>
                </div>

                <div className="flex flex-col items-start md:items-end">
                    <span className="text-neutral-400 text-sm font-medium uppercase tracking-wider mb-1">Score</span>
                    <div className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
                        {score}<span className="text-white/30 text-xl">/100</span>
                    </div>
                </div>
            </div>

            <div className="h-px w-full bg-white/10" />

            <div>
                <h3 className="text-white/80 font-medium mb-3">AI Reflection Summary</h3>
                <p className="text-neutral-400 leading-relaxed text-sm md:text-base">
                    {reflectionSummary}
                </p>
            </div>
        </motion.div>
    );
}
