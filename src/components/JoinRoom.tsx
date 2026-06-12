import { useState, useRef } from 'react';
import { getRoomByCode, Room } from '../store/chatStore';

interface JoinRoomProps {
  onRoomJoined: (room: Room, nickname: string) => void;
  onBack: () => void;
}

export default function JoinRoom({ onRoomJoined, onBack }: JoinRoomProps) {
  const [nickname, setNickname] = useState('');
  const [code, setCode] = useState(['', '', '', '']);
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);
  const [searching, setSearching] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleCodeChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newCode = [...code];
    newCode[index] = value.slice(-1);
    setCode(newCode);
    setError('');

    if (value && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    if (e.key === 'Enter') {
      handleJoin();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    if (pasted.length === 4) {
      setCode(pasted.split(''));
      inputRefs.current[3]?.focus();
    }
  };

  const handleJoin = () => {
    if (!nickname.trim()) {
      setError('Enter your nickname first!');
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }

    const fullCode = code.join('');
    if (fullCode.length !== 4) {
      setError('Enter the full 4-digit code!');
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }

    // Dramatic search effect
    setSearching(true);
    setTimeout(() => {
      const room = getRoomByCode(fullCode);
      setSearching(false);
      if (!room) {
        setError('Room not found! Check the code.');
        setShake(true);
        setTimeout(() => setShake(false), 500);
        return;
      }
      onRoomJoined(room, nickname.trim());
    }, 600);
  };

  const allDigitsFilled = code.every(d => d !== '');

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4">
      <div className="absolute top-1/3 right-1/3 w-80 h-80 bg-arcade-cyan/10 rounded-full blur-[100px] animate-float-slow" />
      <div className="absolute bottom-1/3 left-1/3 w-64 h-64 bg-arcade-green/8 rounded-full blur-[80px] animate-float" />

      <div className="relative z-10 w-full max-w-md animate-scale-in">
        {/* Back button */}
        <button
          onClick={onBack}
          className="mb-6 flex items-center gap-2 text-arcade-muted hover:text-arcade-cyan transition-all duration-300 group"
        >
          <span className="group-hover:-translate-x-1 transition-transform duration-200 text-lg">←</span>
          <span className="font-[family-name:var(--font-orbitron)] text-xs tracking-wider">BACK TO MENU</span>
        </button>

        <div className="glass-strong rounded-2xl p-8 neon-cyan relative overflow-hidden">
          <div className="absolute inset-0 scanlines pointer-events-none opacity-15 rounded-2xl" />
          <div className="absolute top-0 left-0 right-0 h-px overflow-hidden energy-line" />

          {/* Corner pixels */}
          <div className="absolute top-3 left-3 flex gap-0.5 opacity-30">
            <div className="w-1.5 h-1.5 bg-arcade-cyan" />
            <div className="w-1.5 h-1.5 bg-arcade-green" />
          </div>
          <div className="absolute top-3 right-3 flex gap-0.5 opacity-30">
            <div className="w-1.5 h-1.5 bg-arcade-green" />
            <div className="w-1.5 h-1.5 bg-arcade-cyan" />
          </div>

          <div className="relative z-10">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="inline-block mb-3">
                <div className="text-3xl animate-float">🔗</div>
              </div>
              <h2 className="font-[family-name:var(--font-pixel)] text-xl bg-gradient-to-r from-arcade-cyan to-arcade-green bg-clip-text text-transparent mb-2">
                JOIN ROOM
              </h2>
              <p className="text-arcade-muted text-[10px] font-[family-name:var(--font-orbitron)] tracking-[0.2em]">
                ENTER THE ARENA
              </p>
              <div className="mt-3 flex justify-center gap-0.5">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="w-2 h-0.5 bg-arcade-cyan/30 rounded-full" />
                ))}
              </div>
            </div>

            {/* Nickname input */}
            <div className="mb-6">
              <label className="flex items-center gap-2 text-arcade-muted text-xs font-[family-name:var(--font-orbitron)] tracking-wider mb-2">
                <span>👤</span>
                YOUR GAMER TAG
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => {
                    setNickname(e.target.value);
                    setError('');
                  }}
                  placeholder="Enter your nickname..."
                  maxLength={20}
                  className="w-full bg-arcade-bg/60 border border-arcade-border rounded-lg px-4 py-3.5 text-white placeholder-arcade-muted/30 focus:outline-none focus:border-arcade-cyan focus:shadow-[0_0_20px_rgba(6,182,212,0.2)] transition-all duration-300 font-[family-name:var(--font-inter)]"
                />
                {nickname.length > 0 && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-arcade-green text-xs animate-scale-in">✓</div>
                )}
              </div>
            </div>

            {/* Code input */}
            <div className="mb-6">
              <label className="flex items-center gap-2 text-arcade-muted text-xs font-[family-name:var(--font-orbitron)] tracking-wider mb-3">
                <span>🔑</span>
                ROOM CODE
              </label>
              <div className={`flex justify-center gap-3 ${shake ? 'animate-shake' : ''}`}>
                {code.map((digit, i) => (
                  <div key={i} className="relative">
                    <input
                      ref={(el) => { inputRefs.current[i] = el; }}
                      type="text"
                      inputMode="numeric"
                      value={digit}
                      onChange={(e) => handleCodeChange(i, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(i, e)}
                      onPaste={i === 0 ? handlePaste : undefined}
                      maxLength={1}
                      className={`w-16 h-20 text-center glass rounded-xl text-3xl font-[family-name:var(--font-pixel)] text-arcade-cyan text-neon-cyan focus:outline-none transition-all duration-300 border ${
                        digit ? 'border-arcade-cyan/40 neon-cyan scale-105' : 'border-arcade-border focus:border-arcade-cyan'
                      } focus:scale-110`}
                    />
                    {/* Active indicator dot */}
                    {digit && (
                      <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-arcade-cyan animate-pulse" />
                    )}
                  </div>
                ))}
              </div>
              {/* Code progress */}
              <div className="flex justify-center mt-3 gap-1.5">
                {code.map((d, i) => (
                  <div
                    key={i}
                    className={`h-0.5 w-6 rounded-full transition-all duration-300 ${d ? 'bg-arcade-cyan' : 'bg-arcade-border/30'}`}
                  />
                ))}
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="mb-4 text-center text-arcade-red text-[10px] font-[family-name:var(--font-orbitron)] tracking-wider animate-slide-up flex items-center justify-center gap-2 glass rounded-lg py-2 border border-arcade-red/20">
                <span>⚠️</span>
                {error}
              </div>
            )}

            {/* Join button */}
            <button
              onClick={handleJoin}
              disabled={searching}
              className={`w-full py-4 rounded-lg text-white font-[family-name:var(--font-orbitron)] text-sm font-bold tracking-wider transition-all duration-300 hover:scale-[1.02] active:scale-95 animate-gradient relative overflow-hidden group disabled:opacity-70 ${
                allDigitsFilled && nickname.trim()
                  ? 'bg-gradient-to-r from-arcade-cyan to-arcade-green hover:shadow-[0_0_40px_rgba(6,182,212,0.4)]'
                  : 'bg-gradient-to-r from-arcade-cyan/60 to-arcade-green/60'
              }`}
              style={{ backgroundSize: '200% 200%' }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              <span className="relative z-10 flex items-center justify-center gap-2">
                {searching ? (
                  <>
                    <span className="animate-spin">🔍</span>
                    SEARCHING...
                  </>
                ) : (
                  <>
                    <span>🎮</span>
                    JOIN ARENA
                  </>
                )}
              </span>
            </button>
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
                backgroundColor: '#06b6d4',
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
