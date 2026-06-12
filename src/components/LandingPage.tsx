import { useState, useEffect } from 'react';

interface LandingPageProps {
  onCreateRoom: () => void;
  onJoinRoom: () => void;
  onAdmin: () => void;
}

function ArcadeFrame() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Top border arcade lights */}
      <div className="absolute top-0 left-0 right-0 h-1 flex">
        {Array.from({ length: 40 }).map((_, i) => (
          <div
            key={`top-${i}`}
            className="flex-1 h-full animate-pulse"
            style={{
              backgroundColor: `hsl(${(i * 15 + Date.now() / 50) % 360}, 80%, 50%)`,
              opacity: 0.15,
              animationDelay: `${i * 0.1}s`,
              animationDuration: `${1.5 + (i % 3) * 0.5}s`,
            }}
          />
        ))}
      </div>
      {/* Bottom border */}
      <div className="absolute bottom-0 left-0 right-0 h-1 flex">
        {Array.from({ length: 40 }).map((_, i) => (
          <div
            key={`bot-${i}`}
            className="flex-1 h-full animate-pulse"
            style={{
              backgroundColor: `hsl(${(i * 15 + 180) % 360}, 80%, 50%)`,
              opacity: 0.15,
              animationDelay: `${i * 0.12}s`,
              animationDuration: `${1.5 + (i % 3) * 0.5}s`,
            }}
          />
        ))}
      </div>
      {/* Corner pixel art decorations */}
      {[
        'top-6 left-6',
        'top-6 right-6',
        'bottom-6 left-6',
        'bottom-6 right-6',
      ].map((pos, idx) => (
        <div key={idx} className={`absolute ${pos} opacity-20`}>
          <div className="grid grid-cols-3 gap-px">
            {Array.from({ length: 9 }).map((_, j) => (
              <div
                key={j}
                className="w-1.5 h-1.5 animate-pulse"
                style={{
                  backgroundColor: j % 2 === 0 ? '#8b5cf6' : '#06b6d4',
                  animationDelay: `${j * 0.2}s`,
                }}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function FloatingIcons() {
  const icons = ['🎮', '🕹️', '👾', '🏆', '⚔️', '🛡️', '💎', '🔮', '⭐', '🎯'];
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {icons.map((icon, i) => (
        <div
          key={i}
          className="absolute text-xl opacity-[0.06] animate-float"
          style={{
            left: `${10 + (i * 8) % 80}%`,
            top: `${5 + (i * 13) % 85}%`,
            animationDelay: `${i * 0.7}s`,
            animationDuration: `${4 + (i % 3) * 2}s`,
            fontSize: `${16 + (i % 4) * 6}px`,
          }}
        >
          {icon}
        </div>
      ))}
    </div>
  );
}

export default function LandingPage({ onCreateRoom, onJoinRoom, onAdmin }: LandingPageProps) {
  const [showContent, setShowContent] = useState(false);
  const [glitchTitle, setGlitchTitle] = useState(false);
  const [titleText, setTitleText] = useState('');
  const [showButtons, setShowButtons] = useState(false);
  const fullTitle = 'ZELATON';

  useEffect(() => {
    const t = setTimeout(() => setShowContent(true), 200);
    return () => clearTimeout(t);
  }, []);

  // Typewriter effect for title
  useEffect(() => {
    if (!showContent) return;
    let idx = 0;
    const interval = setInterval(() => {
      if (idx <= fullTitle.length) {
        setTitleText(fullTitle.slice(0, idx));
        idx++;
      } else {
        clearInterval(interval);
        setTimeout(() => setShowButtons(true), 300);
      }
    }, 150);
    return () => clearInterval(interval);
  }, [showContent]);

  useEffect(() => {
    const interval = setInterval(() => {
      setGlitchTitle(true);
      setTimeout(() => setGlitchTitle(false), 200);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center px-4 overflow-hidden">
      <ArcadeFrame />
      <FloatingIcons />

      {/* Background orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-arcade-purple/10 rounded-full blur-[120px] animate-float-slow" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-arcade-cyan/10 rounded-full blur-[100px] animate-float" />
      <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-arcade-pink/8 rounded-full blur-[80px] animate-float-slow" style={{ animationDelay: '2s' }} />

      {showContent && (
        <div className="relative z-10 text-center max-w-2xl w-full">
          {/* Pixel art health bar decoration */}
          <div className="flex justify-center mb-8 animate-fade-in">
            <div className="flex items-center gap-2 glass rounded-full px-4 py-2">
              <span className="text-[10px] font-[family-name:var(--font-pixel)] text-arcade-green">HP</span>
              <div className="flex gap-0.5">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div
                    key={i}
                    className="w-3 h-2 rounded-[1px] animate-pulse"
                    style={{
                      backgroundColor: i < 8 ? '#10b981' : '#1a1a2e',
                      animationDelay: `${i * 0.1}s`,
                    }}
                  />
                ))}
              </div>
              <span className="text-[10px] font-[family-name:var(--font-pixel)] text-arcade-green">80%</span>
            </div>
          </div>

          {/* Animated pixel decorators above title */}
          <div className="flex justify-center mb-4 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <div className="flex gap-2 items-center">
              <div className="flex gap-1">
                {['bg-arcade-purple', 'bg-arcade-cyan', 'bg-arcade-pink', 'bg-arcade-green', 'bg-arcade-yellow'].map((color, i) => (
                  <div
                    key={i}
                    className={`w-2.5 h-2.5 ${color} animate-float`}
                    style={{ animationDelay: `${i * 0.2}s` }}
                  />
                ))}
              </div>
              <div className="w-16 h-px bg-gradient-to-r from-arcade-purple to-transparent" />
              <span className="text-[8px] font-[family-name:var(--font-pixel)] text-arcade-muted/40 tracking-widest">ARCADE</span>
              <div className="w-16 h-px bg-gradient-to-l from-arcade-cyan to-transparent" />
              <div className="flex gap-1">
                {['bg-arcade-yellow', 'bg-arcade-green', 'bg-arcade-pink', 'bg-arcade-cyan', 'bg-arcade-purple'].map((color, i) => (
                  <div
                    key={i}
                    className={`w-2.5 h-2.5 ${color} animate-float`}
                    style={{ animationDelay: `${i * 0.2 + 1}s` }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Logo / Title with typewriter */}
          <div className="mb-4">
            <div className="relative inline-block">
              <h1
                className={`font-[family-name:var(--font-pixel)] text-4xl md:text-6xl font-bold bg-gradient-to-r from-arcade-purple via-arcade-cyan to-arcade-pink bg-clip-text text-transparent animate-gradient ${glitchTitle ? 'glitch-text' : ''}`}
                style={{ backgroundSize: '200% 200%' }}
              >
                {titleText}
                <span className="blink-caret ml-1">&nbsp;</span>
              </h1>
              {/* Reflection */}
              <div className="absolute -bottom-6 left-0 right-0 h-6 overflow-hidden opacity-20" style={{ transform: 'scaleY(-1)' }}>
                <h1
                  className="font-[family-name:var(--font-pixel)] text-4xl md:text-6xl font-bold bg-gradient-to-r from-arcade-purple via-arcade-cyan to-arcade-pink bg-clip-text text-transparent"
                  style={{ backgroundSize: '200% 200%', filter: 'blur(2px)' }}
                >
                  {titleText}
                </h1>
              </div>
            </div>
            <div className="mt-8 font-[family-name:var(--font-orbitron)] text-lg tracking-[0.5em] text-arcade-cyan/80 text-neon-cyan animate-fade-in" style={{ animationDelay: '1.2s' }}>
              CHAT ARENA
            </div>
          </div>

          {/* Subtitle */}
          <p className="font-[family-name:var(--font-inter)] text-arcade-muted text-sm md:text-base mb-8 max-w-md mx-auto leading-relaxed animate-fade-in" style={{ animationDelay: '1.5s' }}>
            🎮 Private arcade chat rooms for gamers.<br />
            Create a room, share the code, start chatting.
          </p>

          {/* Stats bar */}
          <div className="flex justify-center gap-6 mb-8 animate-fade-in" style={{ animationDelay: '1.7s' }}>
            {[
              { icon: '🔒', label: 'PRIVATE', value: 'ROOMS' },
              { icon: '⚡', label: 'INSTANT', value: 'CONNECT' },
              { icon: '🎯', label: 'ZERO', value: 'TRACKING' },
            ].map((stat, i) => (
              <div key={i} className="text-center group">
                <div className="text-lg mb-1 group-hover:animate-float">{stat.icon}</div>
                <div className="text-[8px] font-[family-name:var(--font-pixel)] text-arcade-purple">{stat.label}</div>
                <div className="text-[7px] font-[family-name:var(--font-orbitron)] text-arcade-muted/50">{stat.value}</div>
              </div>
            ))}
          </div>

          {/* Scanline divider */}
          <div className="relative w-64 h-px mx-auto mb-8 overflow-hidden energy-line animate-fade-in" style={{ animationDelay: '1.8s' }}>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-arcade-purple/50 to-transparent" />
          </div>

          {/* Action buttons */}
          {showButtons && (
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8">
              <button
                onClick={onCreateRoom}
                className="group relative w-64 sm:w-auto px-8 py-4 rounded-xl glass neon-purple overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-[0_0_40px_rgba(139,92,246,0.4)] active:scale-95 animate-slide-in-left"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-arcade-purple/20 to-arcade-cyan/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="absolute inset-0 scanlines opacity-20 pointer-events-none" />
                {/* Animated border */}
                <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-arcade-purple to-transparent animate-gradient" style={{ backgroundSize: '200% 200%' }} />
                  <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-arcade-cyan to-transparent animate-gradient" style={{ backgroundSize: '200% 200%', animationDelay: '1.5s' }} />
                </div>
                <span className="relative z-10 font-[family-name:var(--font-orbitron)] text-sm font-bold tracking-wider text-white flex items-center gap-3 justify-center">
                  <span className="text-lg group-hover:animate-float">🕹️</span>
                  CREATE ROOM
                </span>
              </button>

              <button
                onClick={onJoinRoom}
                className="group relative w-64 sm:w-auto px-8 py-4 rounded-xl glass neon-cyan overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-[0_0_40px_rgba(6,182,212,0.4)] active:scale-95 animate-slide-in-right"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-arcade-cyan/20 to-arcade-green/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="absolute inset-0 scanlines opacity-20 pointer-events-none" />
                <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-arcade-cyan to-transparent animate-gradient" style={{ backgroundSize: '200% 200%' }} />
                  <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-arcade-green to-transparent animate-gradient" style={{ backgroundSize: '200% 200%', animationDelay: '1.5s' }} />
                </div>
                <span className="relative z-10 font-[family-name:var(--font-orbitron)] text-sm font-bold tracking-wider text-white flex items-center gap-3 justify-center">
                  <span className="text-lg group-hover:animate-float">🔗</span>
                  JOIN ROOM
                </span>
              </button>
            </div>
          )}

          {/* Admin link - very subtle */}
          {showButtons && (
            <button
              onClick={onAdmin}
              className="text-arcade-muted/20 hover:text-arcade-red/40 transition-all duration-500 text-[10px] font-[family-name:var(--font-pixel)] flex items-center gap-2 mx-auto animate-fade-in hover:scale-110"
              style={{ animationDelay: '0.5s' }}
            >
              <span>⚙️</span>
              <span className="tracking-widest">ADMIN</span>
            </button>
          )}

          {/* Bottom pixel spectrum */}
          <div className="mt-12 flex justify-center gap-0.5 animate-fade-in" style={{ animationDelay: '2s' }}>
            {Array.from({ length: 30 }).map((_, i) => (
              <div
                key={i}
                className="w-1 rounded-t-sm animate-pulse"
                style={{
                  height: `${4 + Math.sin(i * 0.5) * 8 + Math.cos(i * 0.3) * 4}px`,
                  backgroundColor: `hsl(${260 + i * 4}, 70%, ${35 + Math.sin(i * 0.7) * 15}%)`,
                  opacity: 0.3 + Math.sin(i * 0.3) * 0.15,
                  animationDelay: `${i * 0.08}s`,
                  animationDuration: `${1 + (i % 5) * 0.3}s`,
                }}
              />
            ))}
          </div>

          {/* Footer text */}
          <div className="mt-6 text-[9px] font-[family-name:var(--font-pixel)] text-arcade-muted/20 tracking-[0.3em] crt-flicker">
            ▶ INSERT COIN TO START ◀
          </div>
        </div>
      )}
    </div>
  );
}
