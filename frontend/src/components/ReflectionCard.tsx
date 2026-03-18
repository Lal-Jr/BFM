import { memo } from "react";
import { Sparkles, Brain, Compass, HelpCircle } from "lucide-react";

export interface ChatResponse {
    reflection: string;
    follow_up_questions: string[];
    pattern_reference: string;
    gentle_suggestion: string;
}

interface Props {
    data: ChatResponse;
}

export const ReflectionCard = memo(function ReflectionCard({ data }: Props) {
    return (
        <div className="flex w-full mb-8 justify-start">
            <div className="flex items-start gap-4 max-w-[95%] md:max-w-[85%]">

                {/* AI Avatar */}
                <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-purple-500/10 text-purple-400 border border-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.15)] mt-1">
                    <Sparkles size={16} />
                </div>

                {/* Rich Card Content */}
                <div className="flex flex-col gap-5 w-full bg-[#111] border border-white/5 rounded-2xl rounded-tl-sm p-6 shadow-xl">

                    {/* Main Reflection */}
                    <div className="text-neutral-200 text-[15px] leading-relaxed">
                        {data.reflection}
                    </div>

                    {/* Subtle Pattern Hint */}
                    {data.pattern_reference && data.pattern_reference !== "No clear established patterns yet." && (
                        <div className="flex gap-3 p-3 rounded-xl bg-blue-500/5 border border-blue-500/10">
                            <Brain size={16} className="text-blue-400/80 mt-0.5 shrink-0" />
                            <p className="text-xs text-blue-300/80 leading-relaxed italic">{data.pattern_reference}</p>
                        </div>
                    )}

                    {/* Follow Up Questions */}
                    {data.follow_up_questions && data.follow_up_questions.length > 0 && (
                        <div className="flex flex-col gap-2.5 mt-2">
                            <span className="text-[10px] uppercase font-bold tracking-widest text-neutral-500 flex items-center gap-1.5 ml-1">
                                <HelpCircle size={12} /> Something to ponder
                            </span>
                            <div className="flex flex-col gap-2">
                                {data.follow_up_questions.map((q, idx) => (
                                    <div key={idx} className="px-4 py-3 rounded-xl bg-white/5 border border-white/5 text-sm text-neutral-300 hover:bg-white/10 transition-colors cursor-default">
                                        {q}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Gentle Suggestion */}
                    {data.gentle_suggestion && (
                        <div className="flex items-center gap-3 p-4 rounded-xl bg-purple-500/5 border border-purple-500/10 mt-2">
                            <Compass size={18} className="text-purple-400 shrink-0" />
                            <p className="text-sm text-purple-200/90 font-medium">{data.gentle_suggestion}</p>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
});
