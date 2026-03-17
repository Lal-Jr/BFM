import { motion } from "framer-motion";
import { Sparkles, User } from "lucide-react";

interface ChatBubbleProps {
    content: string;
    sender: "user" | "ai";
    delay?: number;
}

export function ChatBubble({ content, sender, delay = 0 }: ChatBubbleProps) {
    const isAI = sender === "ai";

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: delay }}
            className={`flex w-full ${isAI ? "justify-start" : "justify-end"} mb-6`}
        >
            <div className={`flex max-w-[85%] items-end gap-3 ${isAI ? "flex-row" : "flex-row-reverse"}`}>
                {/* Avatar */}
                <div className={`shrink-0 flex items-center justify-center w-8 h-8 rounded-full ${isAI ? "bg-white/10 text-white" : "bg-neutral-800 text-neutral-300"}`}>
                    {isAI ? <Sparkles size={16} /> : <User size={16} />}
                </div>

                {/* Bubble */}
                <div
                    className={`px-5 py-3.5 rounded-2xl text-sm md:text-base leading-relaxed ${isAI
                            ? "bg-neutral-900 border border-white/5 text-neutral-200 rounded-bl-sm shadow-lg shadow-black/20"
                            : "bg-white text-black font-medium rounded-br-sm"
                        }`}
                >
                    {content}
                </div>
            </div>
        </motion.div>
    );
}
