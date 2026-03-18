import { memo } from "react";
import { User, Sparkles } from "lucide-react";

interface Props {
    sender: "user" | "ai";
    content: string;
}

export const MessageBubble = memo(function MessageBubble({ sender, content }: Props) {
    const isUser = sender === "user";

    return (
        <div className={`flex w-full mb-6 ${isUser ? "justify-end" : "justify-start"}`}>
            <div className={`flex items-start gap-4 max-w-[85%] md:max-w-[75%] ${isUser ? "flex-row-reverse" : "flex-row"}`}>

                {/* Avatar */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${isUser ? "bg-white/10 text-white" : "bg-purple-500/20 text-purple-400"}`}>
                    {isUser ? <User size={16} /> : <Sparkles size={16} />}
                </div>

                {/* Bubble Content */}
                <div
                    className={`px-5 py-4 rounded-2xl text-[15px] leading-relaxed relative ${isUser
                            ? "bg-white/10 text-white/90 rounded-tr-sm border border-white/5"
                            : "bg-transparent text-neutral-300"
                        }`}
                >
                    {content}
                </div>

            </div>
        </div>
    );
});
