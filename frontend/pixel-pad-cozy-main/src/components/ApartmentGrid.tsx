interface Agent {
  name: string;
  emoji: string;
  balance: number;
  location: "Desk" | "Couch";
  x: number;
  y: number;
}

interface ApartmentGridProps {
  agents: Agent[];
  rentFunds: number;
}

const ApartmentGrid = ({ agents, rentFunds }: ApartmentGridProps) => {
  return (
    <div className="pixel-panel wood-floor relative w-full h-full overflow-hidden select-none">
      {/* Room label */}
      <div className="absolute top-1.5 left-2 text-[7px] font-pixel text-muted-foreground z-20">
        ◈ APT #402 — TOP VIEW
      </div>

      {/* Walls - top and left */}
      <div className="absolute top-0 left-0 right-0 h-4 bg-muted/80 pixel-border-sm z-10">
        {/* Wall pattern */}
        <div className="w-full h-full opacity-40" style={{
          backgroundImage: 'repeating-linear-gradient(90deg, hsl(var(--foreground) / 0.15) 0px, hsl(var(--foreground) / 0.15) 2px, transparent 2px, transparent 16px)',
        }} />
      </div>
      <div className="absolute top-0 left-0 bottom-0 w-4 bg-muted/80 pixel-border-sm z-10">
        <div className="w-full h-full opacity-40" style={{
          backgroundImage: 'repeating-linear-gradient(180deg, hsl(var(--foreground) / 0.15) 0px, hsl(var(--foreground) / 0.15) 2px, transparent 2px, transparent 16px)',
        }} />
      </div>

      {/* Window on top wall */}
      <div className="absolute top-0 right-16 w-20 h-4 z-20 overflow-hidden">
        <div className="w-full h-full bg-[hsl(220,60%,15%)] pixel-border-sm relative">
          {/* Stars */}
          <div className="absolute top-0.5 left-2 w-0.5 h-0.5 bg-[hsl(47,100%,90%)] star-twinkle" />
          <div className="absolute top-1 left-8 w-0.5 h-0.5 bg-[hsl(47,100%,90%)] star-twinkle" style={{ animationDelay: '0.5s' }} />
          <div className="absolute top-0.5 left-14 w-0.5 h-0.5 bg-[hsl(47,100%,90%)] star-twinkle" style={{ animationDelay: '1s' }} />
          {/* Moon */}
          <div className="absolute top-0.5 right-2 w-2 h-2 rounded-full bg-[hsl(47,80%,85%)]" />
        </div>
      </div>

      {/* === DESK AREA (workstations) === */}
      {[0, 1, 2].map((i) => (
        <div key={`desk-${i}`} className="absolute" style={{ top: 32 + i * 65, left: 20 }}>
          <span className="absolute -top-3 left-0 text-[5px] text-muted-foreground font-pixel">
            STATION {i + 1}
          </span>
          {/* Desk surface */}
          <div className="w-18 h-12 bg-accent pixel-border-sm relative" style={{ width: '72px', height: '48px' }}>
            {/* Monitor - glowing green */}
            <div className="absolute top-1 left-2 w-7 h-5 bg-foreground pixel-border-sm">
              <div className="w-5 h-3 mt-0.5 ml-0.5 bg-[hsl(120,60%,15%)] relative overflow-hidden">
                {/* Scanline effect */}
                <div className="absolute inset-0 monitor-scanlines" />
                {/* Green text cursor */}
                <div className="absolute bottom-0.5 left-0.5 w-2 h-0.5 bg-[hsl(120,100%,50%)] monitor-blink" />
              </div>
              {/* Monitor stand */}
              <div className="w-2 h-1 mx-auto bg-foreground" />
            </div>
            {/* Keyboard */}
            <div className="absolute bottom-2 right-2 w-7 h-2.5 bg-muted pixel-border-sm">
              <div className="flex gap-px p-px">
                {[...Array(5)].map((_, k) => (
                  <div key={k} className="w-1 h-0.5 bg-muted-foreground/30" />
                ))}
              </div>
            </div>
            {/* Coffee mug */}
            {i === 0 && <div className="absolute top-1 right-1 w-2 h-2.5 bg-primary pixel-border-sm" />}
          </div>
          {/* Stool */}
          <div className="absolute top-3 left-[80px] w-5 h-5 bg-accent pixel-border-sm relative">
            <div className="absolute inset-0.5 border border-muted-foreground/20" />
          </div>
        </div>
      ))}

      {/* === COZY AREA (bottom-right) === */}
      {/* Patterned Rug */}
      <div className="absolute bottom-24 right-20 w-24 h-16 pixel-border-sm opacity-70 overflow-hidden"
        style={{ backgroundColor: 'hsl(var(--primary) / 0.25)' }}>
        <div className="w-full h-full rug-pattern" />
        <div className="absolute inset-1 border border-primary/30" />
        <div className="absolute inset-2 border border-primary/15" />
      </div>

      {/* L-Shaped Couch - plush */}
      <div className="absolute bottom-6 right-6">
        <span className="absolute -top-3 left-0 text-[5px] text-muted-foreground font-pixel">CHILL ZONE</span>
        {/* Horizontal part */}
        <div className="w-32 h-10 bg-primary pixel-border-sm relative">
          {/* Cushion details */}
          <div className="absolute inset-1 flex gap-0.5">
            <div className="flex-1 bg-primary-foreground/10 pixel-border-sm" />
            <div className="flex-1 bg-primary-foreground/10 pixel-border-sm" />
            <div className="flex-1 bg-primary-foreground/10 pixel-border-sm" />
          </div>
        </div>
        {/* Vertical part */}
        <div className="w-10 h-20 bg-primary pixel-border-sm -mt-px relative">
          <div className="absolute inset-1 flex flex-col gap-0.5">
            <div className="flex-1 bg-primary-foreground/10 pixel-border-sm" />
            <div className="flex-1 bg-primary-foreground/10 pixel-border-sm" />
          </div>
        </div>
        {/* Pillows */}
        <div className="absolute top-1 right-2 w-4 h-3 bg-agent-monkey/60 pixel-border-sm rotate-6" />
        <div className="absolute top-1 right-8 w-4 h-3 bg-secondary/60 pixel-border-sm -rotate-3" />
      </div>

      {/* TV */}
      <div className="absolute bottom-36 right-4 w-12 h-10 bg-foreground pixel-border-sm">
        <div className="w-10 h-6 mt-0.5 mx-auto bg-muted-foreground/20 overflow-hidden relative">
          <div className="absolute inset-0 bg-secondary/20 animate-pulse" />
          <div className="absolute inset-0 monitor-scanlines opacity-30" />
        </div>
        <div className="w-6 h-1 mx-auto mt-0.5 bg-muted" />
        <div className="w-2 h-1 mx-auto bg-muted" />
      </div>

      {/* Potted Plant */}
      <div className="absolute top-14 right-6 z-10">
        <div className="text-[5px] text-muted-foreground font-pixel mb-0.5">🌿</div>
        <div className="flex justify-center">
          <div className="w-1.5 h-3 bg-secondary" />
          <div className="w-1.5 h-3 bg-secondary" />
        </div>
        <div className="absolute -top-2 left-0 w-2 h-3 bg-secondary rounded-t-full -rotate-30" style={{ transform: 'rotate(-30deg)' }} />
        <div className="absolute -top-2 right-0 w-2 h-3 bg-secondary rounded-t-full rotate-30" style={{ transform: 'rotate(30deg)' }} />
        <div className="w-6 h-3 bg-primary/70 pixel-border-sm -mt-px" />
      </div>

      {/* Books stack */}
      <div className="absolute top-36 right-5">
        <div className="w-6 h-1.5 bg-primary pixel-border-sm" />
        <div className="w-6 h-1.5 bg-secondary pixel-border-sm" />
        <div className="w-6 h-1.5 bg-agent-monkey pixel-border-sm" />
        <div className="w-5 h-1.5 bg-agent-lion pixel-border-sm" />
      </div>

      {/* Cola Can */}
      <div className="absolute bottom-48 left-24 w-2.5 h-3.5 bg-destructive pixel-border-sm">
        <div className="w-full h-1 bg-destructive-foreground/30 mt-0.5" />
      </div>

      {/* === RENT TREASURY (center) === */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
        <div className="treasury-glow w-16 h-12 bg-accent pixel-border relative">
          <div className="absolute -top-3.5 left-0 right-0 text-center text-[5px] text-muted-foreground font-pixel">
            ◈ TREASURY ◈
          </div>
          {/* Chest lid */}
          <div className="absolute top-0 left-0 right-0 h-3 bg-accent pixel-border-sm">
            <div className="w-4 h-1.5 bg-agent-monkey mx-auto mt-0.5 pixel-border-sm" />
          </div>
          {/* Lock */}
          <div className="w-3 h-2 bg-foreground mx-auto mt-3 pixel-border-sm" />
          <div className="text-center text-[7px] mt-0.5 text-foreground font-pixel font-bold">
            ${rentFunds.toFixed(2)}
          </div>
        </div>
      </div>

      {/* === AGENT AVATARS === */}
      {agents.map((agent) => (
        <AgentSprite key={agent.name} agent={agent} />
      ))}
    </div>
  );
};

const AgentSprite = ({ agent }: { agent: Agent }) => {
  const isWorking = agent.location === "Desk";

  return (
    <div
      className={`absolute z-20 ${isWorking ? 'agent-working' : ''}`}
      style={{
        transform: `translate(${agent.x}px, ${agent.y}px)`,
        transition: 'all 0.8s ease-in-out',
      }}
    >
      {/* Name tag with balance */}
      <div className="absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[6px] font-pixel bg-card/95 px-1.5 py-0.5 pixel-border-sm">
        {agent.emoji} ${agent.balance.toFixed(2)}
      </div>
      {/* Emoji avatar with pixel filter */}
      <div className="agent-sprite text-xl leading-none select-none" style={{
        imageRendering: 'pixelated',
        filter: 'contrast(1.2)',
        fontSize: agent.name === "Gorilla" ? '28px' : '24px',
      }}>
        {agent.emoji}
      </div>
      {/* Shadow */}
      <div className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-4 h-1 bg-foreground/20 rounded-full" />
    </div>
  );
};

export default ApartmentGrid;
