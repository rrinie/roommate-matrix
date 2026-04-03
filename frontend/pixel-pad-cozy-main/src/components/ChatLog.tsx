import { useEffect, useRef, useState } from "react";

interface Message {
  speaker: string;
  text: string;
  id: number;
}

interface ChatLogProps {
  messages: Message[];
}

const speakerColors: Record<string, string> = {
  Monkey: "text-agent-monkey",
  Gorilla: "text-agent-gorilla",
  Lion: "text-agent-lion",
  System: "text-destructive",
};

const speakerEmojis: Record<string, string> = {
  Monkey: "🐵",
  Gorilla: "🦍",
  Lion: "🦁",
  System: "⚙️",
};

const TypedMessage = ({ message }: { message: Message }) => {
  const [displayedChars, setDisplayedChars] = useState(0);
  const full = message.text;

  useEffect(() => {
    if (displayedChars >= full.length) return;
    const timer = setTimeout(() => setDisplayedChars((c) => c + 1), 20);
    return () => clearTimeout(timer);
  }, [displayedChars, full.length]);

  const isTyping = displayedChars < full.length;
  const colorClass = speakerColors[message.speaker] || "text-foreground";
  const emoji = speakerEmojis[message.speaker] || ">";

  return (
    <div className="mb-1.5 text-[8px] leading-relaxed">
      <span className={`font-bold ${colorClass}`}>{emoji} [{message.speaker}]:</span>{" "}
      <span className="text-primary-foreground">
        {full.slice(0, displayedChars)}
        {isTyping && <span className="typing-cursor" />}
      </span>
    </div>
  );
};

const ChatLog = ({ messages }: ChatLogProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className="rpg-dialogue-box h-full flex flex-col">
      <div className="text-[9px] font-pixel mb-1 text-primary-foreground">
        ◈ [LIVE AGENT DIALOGUE FEED]
      </div>
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto pr-1 scrollbar-thin"
        style={{ maxHeight: "100%" }}
      >
        {messages.map((msg) => (
          <TypedMessage key={msg.id} message={msg} />
        ))}
      </div>
    </div>
  );
};

export default ChatLog;
