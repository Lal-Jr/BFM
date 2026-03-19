import { memo } from "react";
import { User, Flame } from "lucide-react";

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
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border-2 border-black shadow-[2px_2px_0px_#000] z-10 ${isUser ? "bg-cyan-400 text-black" : "bg-pink-500 text-white"}`}>
                    {isUser ? <User size={20} strokeWidth={3} /> : <Flame size={20} strokeWidth={3} />}
                </div>

                {/* Bubble Content */}
                <div
                    className={`px-5 py-4 rounded-3xl text-[16px] font-black leading-relaxed relative border-4 border-black shadow-[4px_4px_0px_#000] z-0 ${isUser
                            ? "bg-white text-black rounded-tr-sm"
                            : "bg-cyan-300 text-black rounded-tl-sm ml-[-10px]"
                        }`}
                >
                    {content}
                </div>

            </div>
        </div>
    );
});
