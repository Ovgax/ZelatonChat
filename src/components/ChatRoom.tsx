import { useState, useEffect, useRef } from 'react';
import { getMessages, sendMessage, onStorageChange, Room, Message } from '../store/chatStore';

interface ChatRoomProps {
  room: Room;
  nickname: string;
  onLeave: () => void;
  isAdmin?: boolean;
}

function PixelAvatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' }) {
  const colors = [
    ['#8b5cf6', '#06b6d4'],
    ['#ec4899', '#8b5cf6'],
    ['#06b6d4', '#10b981'],
    ['#f59e0b', '#ec4899'],
    ['#10b981', '#06b6d4'],
    ['#ef4444', '#f59e0b'],
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const pair = colors[Math.abs(hash) % colors.length];
  const s = size === 'sm' ? 'w-6 h-6 text-[8px]' : 'w-8 h-8 text-[10px]';

  return (
    <div
      className={`${s} rounded-lg flex items-center justify-center font-bold text-white relative overflow-hidden flex-shrink-0`}
      style={{ background: `linear-gradient(135deg, ${pair[0]}, ${pair[1]})` }}
    >
      {/* Pixel grid overlay */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: 'linear-gradient(rgba(0,0,0,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.15) 1px, transparent 1px)',
          backgroundSize: '3px 3px',
        }}
      />
      <span className="relative z-10 font-[family-name:var(--font-pixel)]">
        {name.replace('👑 ', '').charAt(0).toUpperCase()}
      </span>
    </div>
  );
}

export default function ChatRoom({ room, nickname, onLeave, isAdmin }: ChatRoomProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [showInfo, setShowInfo] = useState(false);
  const [sendAnim, setSendAnim] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const prevMsgCount = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const loadMessages = () => {
    const msgs = getMessages(room.id);
    setMessages(msgs);
  };

  useEffect(() => {
    loadMessages();
    const unsub = onStorageChange(loadMessages);
    return unsub;
  }, [room.id]);

  useEffect(() => {
    if (messages.length > prevMsgCount.current) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
    prevMsgCount.current = messages.length;
  }, [messages]);

  const handleSend = () => {
    const text = input.trim();
    if (!text) return;
    setSendAnim(true);
    setTimeout(() => setSendAnim(false), 400);
    sendMessage(room.id, isAdmin ? `👑 ${nickname}` : nickname, text);
    setInput('');
    inputRef.current?.focus();
  };

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const isOwnMessage = (msg: Message) => {
    return msg.sender === nickname || msg.sender === `👑 ${nickname}`;
  };

  return (
    <div className="relative min-h-screen flex flex-col" ref={containerRef}>
      {/* Background effects */}
      <div className="fixed top-0 left-0 w-72 h-72 bg-arcade-purple/5 rounded-full blur-[100px] animate-float-slow pointer-events-none" />
      <div className="fixed bottom-0 right-0 w-64 h-64 bg-arcade-cyan/5 rounded-full blur-[80px] animate-float pointer-events-none" />
      <div className="fixed top-1/2 right-1/4 w-48 h-48 bg-arcade-pink/3 rounded-full blur-[60px] animate-float-slow pointer-events-none" style={{ animationDelay: '3s' }} />

      {/* Header */}
      <div className="sticky top-0 z-30 glass-strong border-b border-arcade-border/30">
        <div className="absolute bottom-0 left-0 right-0 h-px overflow-hidden energy-line" />
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onLeave}
              className="w-9 h-9 rounded-lg glass flex items-center justify-center text-arcade-muted hover:text-arcade-purple hover:border-arcade-purple/40 transition-all duration-300 hover:scale-110 active:scale-90 border border-arcade-border/30 group"
            >
              <span className="group-hover:-translate-x-0.5 transition-transform">←</span>
            </button>
            <div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5">
                  {/* Animated room indicator */}
                  <div className="relative w-2.5 h-2.5">
                    <div className="absolute inset-0 rounded-full bg-arcade-green animate-ping opacity-40" />
                    <div className="relative w-2.5 h-2.5 rounded-full bg-arcade-green" />
                  </div>
                  <h2 className="font-[family-name:var(--font-orbitron)] text-sm font-bold text-white tracking-wider">
                    ROOM
                  </h2>
                </div>
                <span className="font-[family-name:var(--font-pixel)] text-xs text-arcade-cyan text-neon-cyan px-2 py-0.5 glass rounded-md border border-arcade-cyan/20">
                  #{room.code}
                </span>
                {isAdmin && (
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-arcade-yellow/20 text-arcade-yellow font-[family-name:var(--font-pixel)] border border-arcade-yellow/30 animate-pulse">
                    👑 ADMIN
                  </span>
                )}
              </div>
              <p className="text-[10px] text-arcade-muted font-[family-name:var(--font-inter)] mt-0.5">
                Created by <span className="text-arcade-purple/60">{room.creatorName}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowInfo(!showInfo)}
              className={`w-9 h-9 rounded-lg glass flex items-center justify-center text-arcade-muted hover:text-arcade-cyan transition-all duration-300 hover:scale-110 border ${showInfo ? 'border-arcade-cyan/40 neon-cyan' : 'border-arcade-border/30'}`}
            >
              <span className="text-sm">ℹ️</span>
            </button>
          </div>
        </div>

        {/* Room info panel */}
        {showInfo && (
          <div className="max-w-3xl mx-auto px-4 pb-3 animate-slide-up">
            <div className="glass rounded-lg p-3 text-xs border border-arcade-border/20">
              <div className="flex flex-wrap items-center gap-4 text-arcade-muted font-[family-name:var(--font-inter)]">
                <span className="flex items-center gap-1.5">
                  <span>🎮</span>
                  Room: <span className="text-arcade-cyan font-[family-name:var(--font-pixel)] text-[10px]">{room.code}</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span>👤</span>
                  You: <span className="text-arcade-purple">{nickname}</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span>💬</span>
                  Messages: <span className="text-arcade-pink">{messages.length}</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span>🔒</span>
                  <span className="text-arcade-green">Encrypted</span>
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-4 py-4 max-w-3xl mx-auto w-full">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full py-20 animate-fade-in">
            <div className="relative">
              <div className="text-5xl mb-6 animate-float">🎮</div>
              <div className="absolute -inset-4 bg-arcade-purple/5 rounded-full blur-xl" />
            </div>
            <p className="font-[family-name:var(--font-pixel)] text-sm text-arcade-muted/40 text-center mb-2">
              WAITING FOR PLAYERS
            </p>
            <p className="text-xs text-arcade-muted/25 font-[family-name:var(--font-inter)] text-center max-w-xs">
              Share room code <span className="text-arcade-cyan/50 font-[family-name:var(--font-pixel)]">#{room.code}</span> with your friend to start chatting
            </p>
            {/* Loading dots */}
            <div className="mt-6 flex gap-2">
              {[0, 1, 2].map(i => (
                <div
                  key={i}
                  className="w-2 h-2 rounded-full bg-arcade-purple/30 animate-pulse"
                  style={{ animationDelay: `${i * 0.3}s` }}
                />
              ))}
            </div>
            {/* Pixel art sword decoration */}
            <div className="mt-8 flex gap-0.5 opacity-15">
              {Array.from({ length: 12 }).map((_, i) => (
                <div
                  key={i}
                  className="w-1.5 rounded-sm animate-pulse"
                  style={{
                    height: `${3 + Math.abs(6 - i) * 1.5}px`,
                    backgroundColor: '#8b5cf6',
                    animationDelay: `${i * 0.1}s`,
                  }}
                />
              ))}
            </div>
          </div>
        )}

        <div className="space-y-3">
          {messages.map((msg, index) => {
            const own = isOwnMessage(msg);
            return (
              <div
                key={msg.id}
                className={`flex ${own ? 'justify-end' : 'justify-start'} msg-appear`}
                style={{ animationDelay: `${Math.min(index * 0.02, 0.2)}s` }}
              >
                <div className={`max-w-[80%] flex gap-2 ${own ? 'flex-row-reverse' : 'flex-row'}`}>
                  {/* Avatar */}
                  <div className="flex-shrink-0 mt-auto mb-5">
                    <PixelAvatar name={msg.sender} size="sm" />
                  </div>

                  <div className={`flex flex-col ${own ? 'items-end' : 'items-start'}`}>
                    {/* Sender name */}
                    {!own && (
                      <span className="text-[10px] font-[family-name:var(--font-orbitron)] text-arcade-muted/60 tracking-wider mb-1 ml-1">
                        {msg.sender}
                      </span>
                    )}

                    {/* Message bubble */}
                    <div
                      className={`relative px-4 py-2.5 transition-all duration-200 hover:scale-[1.01] ${
                        own
                          ? 'rounded-2xl rounded-br-md bg-gradient-to-br from-arcade-purple/25 to-arcade-cyan/15 border border-arcade-purple/25'
                          : 'rounded-2xl rounded-bl-md glass border border-arcade-border/20'
                      }`}
                    >
                      {/* Subtle scanlines on messages */}
                      <div className="absolute inset-0 scanlines opacity-[0.03] pointer-events-none rounded-2xl" />
                      <p className="relative z-10 text-sm text-arcade-text font-[family-name:var(--font-inter)] leading-relaxed break-words">
                        {msg.text}
                      </p>
                    </div>

                    {/* Timestamp */}
                    <span className={`text-[9px] text-arcade-muted/30 mt-1 ${own ? 'mr-2' : 'ml-2'} font-[family-name:var(--font-inter)] flex items-center gap-1`}>
                      {formatTime(msg.timestamp)}
                      {own && <span className="text-arcade-cyan/40">✓</span>}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input area */}
      <div className="sticky bottom-0 z-30 glass-strong border-t border-arcade-border/30">
        <div className="absolute top-0 left-0 right-0 h-px overflow-hidden energy-line" />
        <div className="max-w-3xl mx-auto px-4 py-3">
          <div className="flex gap-3 items-end">
            <div className="flex-1 relative">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder={isAdmin ? "Message as admin..." : "Type your message..."}
                maxLength={500}
                className="w-full bg-arcade-bg/60 border border-arcade-border/40 rounded-xl px-4 py-3 text-white placeholder-arcade-muted/30 focus:outline-none focus:border-arcade-purple/60 focus:shadow-[0_0_20px_rgba(139,92,246,0.12)] transition-all duration-300 font-[family-name:var(--font-inter)] text-sm pr-16"
              />
              {/* Character counter */}
              {input.length > 0 && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                  <span className={`text-[9px] font-[family-name:var(--font-inter)] ${input.length > 450 ? 'text-arcade-red/50' : 'text-arcade-muted/25'}`}>
                    {input.length}/500
                  </span>
                </div>
              )}
              {/* Typing indicator line */}
              {input.length > 0 && (
                <div className="absolute bottom-0 left-4 right-4 h-px bg-gradient-to-r from-arcade-purple/30 via-arcade-cyan/30 to-transparent animate-gradient" style={{ backgroundSize: '200% 200%' }} />
              )}
            </div>
            <button
              onClick={handleSend}
              disabled={!input.trim()}
              className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-90 disabled:opacity-20 disabled:hover:scale-100 disabled:hover:shadow-none group relative overflow-hidden ${
                sendAnim ? 'scale-90' : ''
              } ${input.trim() ? 'bg-gradient-to-r from-arcade-purple to-arcade-cyan hover:shadow-[0_0_30px_rgba(139,92,246,0.4)]' : 'glass border border-arcade-border/30'}`}
            >
              {/* Animated shine on button */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              <svg className="w-5 h-5 text-white relative z-10 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>

          {/* Pixel decoration under input */}
          <div className="flex justify-center mt-2 gap-0.5 opacity-10">
            {Array.from({ length: 20 }).map((_, i) => (
              <div
                key={i}
                className="w-1 h-0.5 rounded-full"
                style={{
                  backgroundColor: i % 2 === 0 ? '#8b5cf6' : '#06b6d4',
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
