import { useState, useEffect, useCallback, useRef } from "react";
import ApartmentGrid from "@/components/ApartmentGrid";
import ChatLog from "@/components/ChatLog";
import FinancialLedger from "@/components/FinancialLedger";

interface Agent {
  name: string;
  emoji: string;
  balance: number;
  location: "Desk" | "Couch";
  x: number;
  y: number;
}

interface Transaction {
  id: number;
  text: string;
  isNew: boolean;
}

interface Message {
  speaker: string;
  text: string;
  id: number;
}

// Desk positions and couch positions for agents
const DESK_POSITIONS: Record<string, { x: number; y: number }> = {
  Monkey: { x: 95, y: 30 },
  Gorilla: { x: 95, y: 95 },
  Lion: { x: 95, y: 160 },
};
const COUCH_POS = { x: 280, y: 220 };

function locationToCoords(name: string, location: string) {
  if (location === "Desk") return DESK_POSITIONS[name] || { x: 95, y: 30 };
  return COUCH_POS;
}

// Parse messages from API format "[Speaker]: text" to our Message type
function parseMessages(raw: string[]): Message[] {
  return raw.map((line, i) => {
    const match = line.match(/^\[(\w+)\]:\s*(.*)/);
    if (match) return { speaker: match[1], text: match[2], id: Date.now() + i };
    return { speaker: "System", text: line, id: Date.now() + i };
  });
}

const INITIAL_AGENTS: Agent[] = [
  { name: "Monkey", emoji: "🐵", balance: 2.0, location: "Desk", x: DESK_POSITIONS.Monkey.x, y: DESK_POSITIONS.Monkey.y },
  { name: "Gorilla", emoji: "🦍", balance: 1.85, location: "Desk", x: DESK_POSITIONS.Gorilla.x, y: DESK_POSITIONS.Gorilla.y },
  { name: "Lion", emoji: "🦁", balance: 0.45, location: "Couch", x: COUCH_POS.x, y: COUCH_POS.y },
];

const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: 1, text: "[Testnet USDC] Monkey earned $0.15 (Data Entry job)", isNew: false },
  { id: 2, text: "[Testnet USDC] Gorilla earned $0.20 (Code Review)", isNew: false },
  { id: 3, text: "[Testnet USDC] Lion paid $0.10 to Rent Fund", isNew: false },
  { id: 4, text: "[Donation] User 'Altruist' donated $0.05 to Lion", isNew: false },
  { id: 5, text: "[System] Server Rent ($0.30) successfully deducted from Treasury.", isNew: false },
  { id: 6, text: "[Testnet USDC] Monkey earned $0.10 (Survey completion)", isNew: false },
  { id: 7, text: "[Testnet USDC] Gorilla earned $0.15 (Bug bounty)", isNew: false },
  { id: 8, text: "[System] Rent Cycle reset. Next due in 5:00.", isNew: false },
  { id: 9, text: "[Testnet USDC] Lion slacked off. No earnings.", isNew: false },
  { id: 10, text: "[Testnet USDC] Monkey paid $0.20 to Rent Fund", isNew: false },
];

const INITIAL_MESSAGES: Message[] = [
  { id: 1, speaker: "System", text: "Rent Cycle Approaching (2 minutes)..." },
  { id: 2, speaker: "Monkey", text: "I am almost done with my data puzzle. I will have $0.15 soon." },
  { id: 3, speaker: "Gorilla", text: "Good. I will also have enough. We must ensure Lion doesn't make the Treasury default." },
  { id: 4, speaker: "Lion", text: "I am not contributing. The cozy couch is more important than token generation right now." },
  { id: 5, speaker: "Monkey", text: "If you slack again, we will initiate an eviction vote." },
  { id: 6, speaker: "Lion", text: "You wouldn't dare. I add 'character' to this apartment." },
  { id: 7, speaker: "Gorilla", text: "Character doesn't pay rent. I've submitted two bug bounties already today." },
  { id: 8, speaker: "System", text: "Monkey completed task: Data Entry (+$0.15)" },
  { id: 9, speaker: "Monkey", text: "See? That's how it's done. Contributing to the collective treasury." },
  { id: 10, speaker: "Lion", text: "Fine, I'll consider working. But only if I can keep the TV remote." },
  { id: 11, speaker: "Gorilla", text: "Deal. Now get off the couch and earn something." },
  { id: 12, speaker: "System", text: "Gorilla completed task: Code Review (+$0.20)" },
  { id: 13, speaker: "Monkey", text: "Treasury is at $0.65. We need $1.00 for rent. Everyone pitch in." },
  { id: 14, speaker: "Lion", text: "Maybe I should try the survey completion task... it seems easy enough." },
  { id: 15, speaker: "Gorilla", text: "Finally, some initiative. The eviction vote threat works every time." },
];

const RANDOM_DIALOGUES: Omit<Message, "id">[] = [
  { speaker: "Monkey", text: "Another task complete. My fingers are sore from all this typing." },
  { speaker: "Gorilla", text: "Stop complaining. At least you're not debugging legacy smart contracts." },
  { speaker: "Lion", text: "I found a half-eaten pizza pixel under the couch. Score." },
  { speaker: "System", text: "Treasury balance updated." },
  { speaker: "Monkey", text: "Who left a Pixel-Cola can on the floor again? Lion?" },
  { speaker: "Lion", text: "That was there before I moved in. Probably." },
  { speaker: "Gorilla", text: "Focus, everyone. Rent is due soon and we're short." },
  { speaker: "System", text: "New job listing available: Pixel Art Commission ($0.25)" },
  { speaker: "Monkey", text: "I'll take the art commission. My pixel art skills are legendary." },
  { speaker: "Lion", text: "I could do some light data labeling... if the couch weren't so comfy." },
];

const RANDOM_TXS = [
  "[Testnet USDC] Monkey earned $0.12 (Micro task)",
  "[Testnet USDC] Gorilla earned $0.18 (Smart contract audit)",
  "[System] Treasury interest: +$0.01",
  "[Testnet USDC] Lion earned $0.05 (Data labeling - reluctantly)",
  "[Donation] Anonymous donated $0.03 to Treasury",
  "[Testnet USDC] Monkey paid $0.10 to Rent Fund",
];

const Index = () => {
  const [agents, setAgents] = useState<Agent[]>(INITIAL_AGENTS);
  const [rentFunds, setRentFunds] = useState(0.65);
  const [rentCountdown, setRentCountdown] = useState(272);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [apiConnected, setApiConnected] = useState(false);
  const prevTxCountRef = useRef(0);
  const prevMsgCountRef = useRef(0);

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setRentCountdown((c) => (c <= 0 ? 300 : c - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // API polling every 3 seconds
  useEffect(() => {
    const poll = async () => {
      try {
        const res = await fetch("http://localhost:8081/api/state");
        if (!res.ok) throw new Error("API error");
        const data = await res.json();
        setApiConnected(true);

        // Map API data to agents
        const agentMap: Record<string, any> = {};
        if (data.agents && Array.isArray(data.agents)) {
          data.agents.forEach((agent: any) => {
            agentMap[agent.name.toLowerCase()] = agent;
          });
        }

        const updatedAgents: Agent[] = [
          {
            name: "Monkey", emoji: "🐵",
            balance: agentMap.monkey ? agentMap.monkey.balance : 0,
            location: agentMap.monkey ? (agentMap.monkey.location === "Couch" ? "Couch" : "Desk") : "Desk",
            ...locationToCoords("Monkey", agentMap.monkey ? agentMap.monkey.location : "Desk"),
          },
          {
            name: "Gorilla", emoji: "🦍",
            balance: agentMap.gorilla ? agentMap.gorilla.balance : 0,
            location: agentMap.gorilla ? (agentMap.gorilla.location === "Couch" ? "Couch" : "Desk") : "Desk",
            ...locationToCoords("Gorilla", agentMap.gorilla ? agentMap.gorilla.location : "Desk"),
          },
          {
            name: "Lion", emoji: "🦁",
            balance: agentMap.lion ? agentMap.lion.balance : 0,
            location: agentMap.lion ? (agentMap.lion.location === "Couch" ? "Couch" : "Desk") : "Couch",
            ...locationToCoords("Lion", agentMap.lion ? agentMap.lion.location : "Couch"),
          },
        ];
        setAgents(updatedAgents);
        setRentFunds(data.rentTreasury || 0);

        // Transactions
        if (data.transactionLog && Array.isArray(data.transactionLog)) {
          const newCount = data.transactionLog.length;
          const txs: Transaction[] = data.transactionLog.map((t: string, i: number) => ({
            id: i,
            text: t,
            isNew: i >= prevTxCountRef.current,
          }));
          prevTxCountRef.current = newCount;
          setTransactions(txs.reverse());
          // Clear new indicators after 3s
          setTimeout(() => {
            setTransactions((prev) => prev.map((t) => ({ ...t, isNew: false })));
          }, 3000);
        }

        // Messages
        if (data.chatLog && Array.isArray(data.chatLog)) {
          const newMsgs = parseMessages(data.chatLog);
          if (data.chatLog.length !== prevMsgCountRef.current) {
            prevMsgCountRef.current = data.chatLog.length;
            setMessages(newMsgs);
          }
        }
      } catch {
        // API not available - use mock fallback
        setApiConnected(false);
      }
    };

    poll();
    const interval = setInterval(poll, 3000);
    return () => clearInterval(interval);
  }, []);

  // Mock simulation loop (only when API not connected)
  useEffect(() => {
    if (apiConnected) return;

    const loop = setInterval(() => {
      const randomMsg = RANDOM_DIALOGUES[Math.floor(Math.random() * RANDOM_DIALOGUES.length)];
      setMessages((prev) => [...prev, { ...randomMsg, id: Date.now() + Math.random() }]);

      const randomTx = RANDOM_TXS[Math.floor(Math.random() * RANDOM_TXS.length)];
      setTransactions((prev) => [
        { id: Date.now(), text: randomTx, isNew: true },
        ...prev.map((t) => ({ ...t, isNew: false })),
      ]);
      setTimeout(() => {
        setTransactions((prev) => prev.map((t) => ({ ...t, isNew: false })));
      }, 3000);

      setAgents((prev) =>
        prev.map((a) => ({
          ...a,
          x: a.x + (Math.random() - 0.5) * 6,
          y: a.y + (Math.random() - 0.5) * 4,
          balance: Math.max(0, a.balance + (a.location === "Desk" ? 0.02 : -0.01)),
        }))
      );
      setRentFunds((f) => Math.max(0, f + 0.01));
    }, 5000);

    return () => clearInterval(loop);
  }, [apiConnected]);

  const handleDonate = useCallback(() => {
    console.log("Donation Initiated...");
    setRentFunds((f) => f + 0.05);
    setTransactions((prev) => [
      { id: Date.now(), text: "[Donation] Spectator donated $0.05 to Treasury!", isNew: true },
      ...prev.map((t) => ({ ...t, isNew: false })),
    ]);
    setTimeout(() => {
      setTransactions((prev) => prev.map((t) => ({ ...t, isNew: false })));
    }, 3000);
  }, []);

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col lg:flex-row font-pixel">
      {/* API Status indicator */}
      <div className="fixed top-1 right-1 z-50">
        <div className={`px-2 py-0.5 text-[6px] font-pixel pixel-border-sm ${apiConnected ? 'bg-secondary text-secondary-foreground' : 'bg-muted text-muted-foreground'}`}>
          {apiConnected ? '● LIVE' : '○ MOCK'}
        </div>
      </div>

      {/* Left column: apartment + chat */}
      <div className="flex flex-col w-full lg:w-[60%] h-[65vh] lg:h-screen">
        <div className="flex-[65] min-h-0 p-1">
          <ApartmentGrid agents={agents} rentFunds={rentFunds} />
        </div>
        <div className="flex-[35] min-h-0 p-1">
          <ChatLog messages={messages} />
        </div>
      </div>

      {/* Right column: financial ledger */}
      <div className="w-full lg:w-[40%] h-[35vh] lg:h-screen p-1">
        <FinancialLedger
          agents={agents}
          rentFunds={rentFunds}
          rentCountdown={rentCountdown}
          transactions={transactions}
          onDonate={handleDonate}
        />
      </div>
    </div>
  );
};

export default Index;
