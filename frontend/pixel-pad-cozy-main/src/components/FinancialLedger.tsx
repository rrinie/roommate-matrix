import { useRef, useEffect, useState } from "react";

interface Agent {
  name: string;
  emoji: string;
  balance: number;
  location: "Desk" | "Couch";
}

interface Transaction {
  id: number;
  text: string;
  isNew: boolean;
}

interface FinancialLedgerProps {
  agents: Agent[];
  rentFunds: number;
  rentCountdown: number;
  transactions: Transaction[];
  onDonate: () => void;
}

const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
};

const agentStyles: Record<string, { bg: string; border: string }> = {
  Monkey: { bg: "bg-agent-monkey/20", border: "border-agent-monkey" },
  Gorilla: { bg: "bg-agent-gorilla/20", border: "border-agent-gorilla" },
  Lion: { bg: "bg-agent-lion/20", border: "border-agent-lion" },
};

const FinancialLedger = ({
  agents,
  rentFunds,
  rentCountdown,
  transactions,
  onDonate,
}: FinancialLedgerProps) => {
  const feedRef = useRef<HTMLDivElement>(null);
  const [donateFlash, setDonateFlash] = useState(false);

  // Auto-scroll to bottom on new transactions
  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [transactions]);

  const handleDonate = () => {
    setDonateFlash(true);
    onDonate();
    setTimeout(() => setDonateFlash(false), 600);
  };

  return (
    <div className="pixel-panel h-full flex flex-col gap-2 overflow-hidden">
      <div className="text-[9px] font-pixel text-foreground">
        ◈ FINANCIAL DEPT.
      </div>

      {/* Wallet Ledgers */}
      <div className="flex flex-col gap-1.5">
        {agents.map((agent) => {
          const style = agentStyles[agent.name] || { bg: "", border: "" };
          const isWorking = agent.location === "Desk";
          return (
            <div
              key={agent.name}
              className={`pixel-border-sm p-1.5 text-[7px] ${style.bg} border-l-4 ${style.border}`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold">{agent.emoji} {agent.name} Wallet</span>
                <span className="font-bold">${agent.balance.toFixed(2)}</span>
              </div>
              <div className={`mt-0.5 text-[6px] ${isWorking ? 'text-destructive' : 'text-secondary'}`}>
                {isWorking
                  ? "⚡ Action: WORK (Energy Cost: -$0.10)"
                  : "💤 Action: SLACK (Energy Cost: $0.00)"}
              </div>
            </div>
          );
        })}

        {/* Rent Treasury */}
        <div className="pixel-border-sm p-1.5 text-[7px] bg-card border-l-4 border-foreground">
          <div className="flex items-center justify-between">
            <span className="font-bold">◈ Rent Treasury</span>
            <span className="font-bold">${rentFunds.toFixed(2)}</span>
          </div>
          <div className={`mt-0.5 font-bold ${rentCountdown < 60 ? "text-destructive animate-pulse" : "text-muted-foreground"}`}>
            NEXT RENT CYCLE: {formatTime(rentCountdown)}
          </div>
        </div>
      </div>

      {/* Transaction Feed */}
      <div className="flex-1 min-h-0 flex flex-col">
        <div className="text-[8px] font-pixel mb-1 text-foreground">
          ◈ LIVE LEDGER (x402)
        </div>
        <div
          ref={feedRef}
          className="flex-1 overflow-y-auto pixel-border-sm bg-card p-1.5 space-y-1"
        >
          {transactions.map((tx) => (
            <div key={tx.id} className="text-[7px] flex items-start gap-1">
              {tx.isNew && (
                <span className="inline-block w-1.5 h-1.5 mt-0.5 bg-secondary blink-indicator flex-shrink-0" />
              )}
              <span className={tx.isNew ? "text-secondary font-bold" : ""}>{tx.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Donate Button */}
      <button
        onClick={handleDonate}
        className={`pixel-btn bg-secondary text-secondary-foreground text-[7px] text-center leading-relaxed w-full ${
          donateFlash ? "flash-donate" : ""
        }`}
      >
        DONATE $0.05 Testnet USDC
        <br />
        to the House (Stream Support)
      </button>
    </div>
  );
};

export default FinancialLedger;
