import { memo } from "react";
import { Flame, BrainCircuit, AlertTriangle, ChevronsRight } from "lucide-react";

export interface ChatResponse {
    reflection_ml: string;
    reflection_en: string;
    follow_up_questions_ml: string[];
    follow_up_questions_en: string[];
    pattern_reference_ml: string;
    pattern_reference_en: string;
    gentle_suggestion_ml: string;
    gentle_suggestion_en: string;
}

interface Props {
    data: ChatResponse;
    showEnglish: boolean;
}

export const ReflectionCard = memo(function ReflectionCard({ data, showEnglish }: Props) {
    const reflection = showEnglish ? data.reflection_en : data.reflection_ml;
    const pattern = showEnglish ? data.pattern_reference_en : data.pattern_reference_ml;
    const questions = showEnglish ? data.follow_up_questions_en : data.follow_up_questions_ml;
    const suggestion = showEnglish ? data.gentle_suggestion_en : data.gentle_suggestion_ml;

    const patternFallbackEn = "No clear established patterns yet.";
    const hasPattern = data.pattern_reference_ml && data.pattern_reference_ml !== "No clear established patterns yet." && data.pattern_reference_ml !== patternFallbackEn;

    return (
        <div className="flex w-full mb-8 justify-start">
            <div className="flex items-start gap-4 max-w-[95%] md:max-w-[85%]">

                {/* AI Avatar */}
                <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 bg-cyan-400 text-black border-4 border-black shadow-[4px_4px_0px_#FF00FF] mt-1 z-20">
                    <Flame size={24} strokeWidth={3} />
                </div>

                {/* Rich Card Content */}
                <div className="flex flex-col gap-6 w-full bg-white border-4 border-black rounded-3xl rounded-tl-sm p-6 lg:p-8 shadow-[8px_8px_0px_#FF00FF] relative overflow-hidden z-10 ml-[-20px]">
                    <div className="absolute top-[-20px] right-[-20px] p-4 opacity-10 pointer-events-none text-pink-500 rotate-12">
                        <Flame size={180} />
                    </div>

                    {/* Main Reflection */}
                    <div className="text-black text-[18px] leading-snug font-black tracking-tight z-10 uppercase">
                        {reflection}
                    </div>

                    {/* Subtle Pattern Hint */}
                    {hasPattern && (
                        <div className="flex gap-3 p-3 rounded-xl bg-cyan-200 border-4 border-black shadow-[4px_4px_0px_#FF00FF] z-10 transform -rotate-1">
                            <BrainCircuit size={20} className="text-black mt-0.5 shrink-0" strokeWidth={3} />
                            <p className="text-sm text-black leading-relaxed font-bold">{pattern}</p>
                        </div>
                    )}

                    {/* Follow Up Questions */}
                    {questions && questions.length > 0 && (
                        <div className="flex flex-col gap-3 mt-2 z-10">
                            <span className="text-[12px] uppercase font-black tracking-widest text-black flex items-center gap-2 ml-1 bg-cyan-400 w-max px-2 py-1 rounded-md border-2 border-black transform rotate-1">
                                <AlertTriangle size={16} strokeWidth={3} />
                                {showEnglish ? "Okay, answer this:" : "കൊള്ളാം, ഇതിന് ഉത്തരം പറ:"}
                            </span>
                            <div className="flex flex-col gap-3">
                                {questions.map((q, idx) => (
                                    <div key={idx} className="px-5 py-4 rounded-xl bg-pink-100 border-4 border-black text-sm text-black font-bold shadow-[4px_4px_0px_#000] hover:translate-y-1 hover:shadow-[0px_0px_0px_#000] transition-all cursor-pointer">
                                        {q}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Gentle Suggestion -> Brutal Command */}
                    {suggestion && (
                        <div className="flex items-center gap-4 p-5 rounded-2xl bg-black border-4 border-cyan-400 mt-4 z-10 shadow-[8px_8px_0px_#00FFFF] transform rotate-[-1deg]">
                            <ChevronsRight size={28} className="text-pink-500 shrink-0" strokeWidth={3} />
                            <p className="text-lg text-white font-black uppercase tracking-widest">{suggestion}</p>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
});
