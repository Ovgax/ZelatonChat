import { useState, useEffect } from 'react';
import { createRoom, Room } from '../store/chatStore';

interface CreateRoomProps {
  onRoomCreated: (room: Room, nickname: string) => void;
  onBack: () => void;
}

export default function CreateRoom({ onRoomCreated, onBack }: CreateRoomProps) {
  const [nickname, setNickname] = useState('');
  const [room, setRoom] = useState<Room | null>(null);
  const [copied, setCopied] = useState(false);
  const [shake, setShake] = useState(false);
  const [showDigits, setShowDigits] = useState(false);
  const [generating, setGenerating] = useState(false);

  const handleCreate = () => {
    if (!nickname.trim()) {
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }
    // Fake generation delay for dramatic effect
    setGenerating(true);
    setTimeout(() => {
      const newRoom = createRoom(nickname.trim());
      setRoom(newRoom);
      setGenerating(false);
      setTimeout(() => setShowDigits(true), 200);
    }, 800);
  };

  const handleCopy = () => {
    if (room) {
      navigator.clipboard.writeText(room.code).catch(() => {});
      setCopied(true);
    }
  };

  const handleEnterRoom = () => {
    if (room) {
      onRoomCreated(room, nickname.trim());
    }
  };

  useEffect(() => {
    if (copied) {
      const t = setTimeout(() => setCopied(false), 2000);
      return () => clearTimeout(t);
    }
  }, [copied]);

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4">
      <div className="absolute top-1/3 left-1/3 w-80 h-80 bg-arcade-purple/10 rounded-full blur-[100px] animate-float-slow" />
      <div className="absolute bottom-1/3 right-1/3 w-64 h-64 bg-arcade-cyan/8 rounded-full blur-[80px] animate-float" />

      <div className="relative z-10 w-full max-w-md animate-scale-in">
        {/* Back button */}
        <button
          onClick={onBack}
          className="mb-6 flex items-center gap-2 text-arcade-muted hover:text-arcade-purple transition-all duration-300 group"
        >
          <span className="group-hover:-translate-x-1 transition-transform duration-200 text-lg">←</span>
          <span className="font-[family-name:var(--font-orbitron)] text-xs tracking-wider">BACK TO MENU</span>
        </button>

        <div className="glass-strong rounded-2xl p-8 neon-purple relative overflow-hidden">
          {/* Scanlines overlay */}
          <div className="absolute inset-0 scanlines pointer-events-none opacity-15 rounded-2xl" />
          
          {/* Energy line at top */}
          <div className="absolute top-0 left-0 right-0 h-px overflow-hidden energy-line" />

          {/* Corner pixels */}
          <div className="absolute top-3 left-3 flex gap-0.5 opacity-30">
            <div className="w-1.5 h-1.5 bg-arcade-purple" />
            <div className="w-1.5 h-1.5 bg-arcade-cyan" />
          </div>
          <div className="absolute top-3 right-3 flex gap-0.5 opacity-30">
            <div className="w-1.5 h-1.5 bg-arcade-cyan" />
            <div className="w-1.5 h-1.5 bg-arcade-purple" />
          </div>

          <div className="relative z-10">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="inline-block mb-3">
                <div className="text-3xl animate-float">🕹️</div>
              </div>
              <h2 className="font-[family-name:var(--font-pixel)] text-xl bg-gradient-to-r from-arcade-purple to-arcade-cyan bg-clip-text text-transparent mb-2">
                CREATE ROOM
              </h2>
              <p className="text-arcade-muted text-[10px] font-[family-name:var(--font-orbitron)] tracking-[0.2em]">
                SET UP YOUR ARENA
              </p>
              {/* Mini divider */}
              <div className="mt-3 flex justify-center gap-0.5">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="w-2 h-0.5 bg-arcade-purple/30 rounded-full" />
                ))}
              </div>
            </div>

            {!room ? (
              <>
                <div className="mb-6">
                  <label className="flex items-center gap-2 text-arcade-muted text-xs font-[family-name:var(--font-orbitron)] tracking-wider mb-2">
                    <span>👤</span>
                    YOUR GAMER TAG
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                      placeholder="Enter your nickname..."
                      maxLength={20}
                      className={`w-full bg-arcade-bg/60 border rounded-lg px-4 py-3.5 text-white placeholder-arcade-muted/30 focus:outline-none focus:border-arcade-purple focus:shadow-[0_0_20px_rgba(139,92,246,0.2)] transition-all duration-300 font-[family-name:var(--font-inter)] ${shake ? 'animate-shake border-arcade-red' : 'border-arcade-border'}`}
                    />
                    {nickname.length > 0 && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 text-arcade-green text-xs animate-scale-in">✓</div>
                    )}
                  </div>
                  {shake && (
                    <p className="text-arcade-red text-[10px] font-[family-name:var(--font-orbitron)] mt-2 animate-slide-up flex items-center gap-1">
                      <span>⚠️</span> NICKNAME REQUIRED
                    </p>
                  )}
                </div>

                <button
                  onClick={handleCreate}
                  disabled={generating}
                  className="w-full py-4 rounded-lg bg-gradient-to-r from-arcade-purple to-arcade-cyan text-white font-[family-name:var(--font-orbitron)] text-sm font-bold tracking-wider hover:shadow-[0_0_40px_rgba(139,92,246,0.4)] transition-all duration-300 hover:scale-[1.02] active:scale-95 animate-gradient relative overflow-hidden group disabled:opacity-70"
                  style={{ backgroundSize: '200% 200%' }}
                >
                  {/* Shine effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                  <span className="relative z-10">
                    {generating ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="animate-spin">⚡</span>
                        GENERATING...
                      </span>
                    ) : (
                      '⚡ GENERATE ROOM CODE'
                    )}
                  </span>
                </button>
              </>
            ) : (
              <div className="animate-slide-up">
                <p className="text-arcade-muted text-xs text-center mb-6 font-[family-name:var(--font-inter)]">
                  🔗 Share this code with your friend to join:
                </p>

                {/* Room code display */}
                <div className="flex justify-center gap-3 mb-8">
                  {showDigits && room.code.split('').map((digit, i) => (
                    <div
                      key={i}
                      className="digit-pop relative"
                      style={{ animationDelay: `${i * 0.12}s` }}
                    >
                      <div className="w-16 h-20 glass rounded-xl flex items-center justify-center neon-cyan border border-arcade-cyan/30 relative overflow-hidden">
                        {/* Pixel grid on digit */}
                        <div className="absolute inset-0 opacity-10" style={{
                          backgroundImage: 'linear-gradient(rgba(6,182,212,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.3) 1px, transparent 1px)',
                          backgroundSize: '4px 4px',
                        }} />
                        <span className="relative z-10 font-[family-name:var(--font-pixel)] text-3xl text-arcade-cyan text-neon-cyan">
                          {digit}
                        </span>
                      </div>
                      {/* Bottom glow */}
                      <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-8 h-1 bg-arcade-cyan/20 blur-sm rounded-full" />
                    </div>
                  ))}
                </div>

                {/* Copy button */}
                <button
                  onClick={handleCopy}
                  className={`w-full py-3 rounded-lg mb-4 font-[family-name:var(--font-orbitron)] text-xs tracking-wider transition-all duration-300 flex items-center justify-center gap-2 ${
                    copied
                      ? 'bg-arcade-green/20 border border-arcade-green/40 text-arcade-green neon-cyan'
                      : 'glass border border-arcade-border hover:border-arcade-cyan text-arcade-cyan hover:bg-arcade-cyan/5'
                  }`}
                >
                  <span>{copied ? '✅' : '📋'}</span>
                  {copied ? 'COPIED TO CLIPBOARD!' : 'COPY CODE'}
                </button>

                {/* Enter room button */}
                <button
                  onClick={handleEnterRoom}
                  className="w-full py-4 rounded-lg bg-gradient-to-r from-arcade-purple to-arcade-pink text-white font-[family-name:var(--font-orbitron)] text-sm font-bold tracking-wider hover:shadow-[0_0_40px_rgba(236,72,153,0.3)] transition-all duration-300 hover:scale-[1.02] active:scale-95 animate-gradient relative overflow-hidden group"
                  style={{ backgroundSize: '200% 200%' }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    <span>🎮</span> ENTER ARENA
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Bottom decoration */}
        <div className="mt-6 flex justify-center gap-0.5">
          {Array.from({ length: 20 }).map((_, i) => (
            <div
              key={i}
              className="w-1 rounded-full animate-pulse"
              style={{
                height: `${2 + Math.sin(i * 0.5) * 3}px`,
                backgroundColor: '#8b5cf6',
                opacity: 0.15,
                animationDelay: `${i * 0.1}s`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
