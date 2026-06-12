import { useState, useEffect } from 'react';
import { getRooms, getMessages, onStorageChange, deleteRoom, Room, Message } from '../store/chatStore';

interface AdminPanelProps {
  onBack: () => void;
  onEnterRoom: (room: Room) => void;
}

export default function AdminPanel({ onBack, onEnterRoom }: AdminPanelProps) {
  const [authenticated, setAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [allMessages, setAllMessages] = useState<Message[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [loginAnim, setLoginAnim] = useState(false);

  const loadAll = () => {
    setRooms(getRooms());
  };

  useEffect(() => {
    if (authenticated) {
      loadAll();
      const unsub = onStorageChange(loadAll);
      return unsub;
    }
  }, [authenticated]);

  useEffect(() => {
    if (selectedRoom) {
      const loadRoomMsgs = () => {
        const msgs = getMessages(selectedRoom);
        setAllMessages(msgs);
      };
      loadRoomMsgs();
      const unsub = onStorageChange(loadRoomMsgs);
      return unsub;
    }
  }, [selectedRoom]);

  const handleLogin = () => {
    if (username === '1274' && password === '1274') {
      setLoginAnim(true);
      setTimeout(() => {
        setAuthenticated(true);
        setError('');
      }, 800);
    } else {
      setError('ACCESS DENIED');
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }
  };

  const handleDelete = (roomId: string) => {
    deleteRoom(roomId);
    setShowDeleteConfirm(null);
    if (selectedRoom === roomId) {
      setSelectedRoom(null);
      setAllMessages([]);
    }
    loadAll();
  };

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const getRoomMessageCount = (roomId: string): number => {
    try {
      const data = localStorage.getItem('zelaton_messages');
      const all: Message[] = data ? JSON.parse(data) : [];
      return all.filter(m => m.roomId === roomId).length;
    } catch { return 0; }
  };

  const getTotalMessages = (): number => {
    try {
      const data = localStorage.getItem('zelaton_messages');
      const all: Message[] = data ? JSON.parse(data) : [];
      return all.length;
    } catch { return 0; }
  };

  // ========== LOGIN SCREEN ==========
  if (!authenticated) {
    return (
      <div className="relative min-h-screen flex items-center justify-center px-4">
        <div className="absolute top-1/3 left-1/2 w-80 h-80 bg-arcade-red/8 rounded-full blur-[100px] animate-float-slow" />
        <div className="absolute bottom-1/3 right-1/3 w-64 h-64 bg-arcade-yellow/6 rounded-full blur-[80px] animate-float" />

        <div className={`relative z-10 w-full max-w-md ${loginAnim ? 'animate-scale-in' : 'animate-scale-in'}`}>
          <button
            onClick={onBack}
            className="mb-6 flex items-center gap-2 text-arcade-muted hover:text-arcade-red transition-all duration-300 group"
          >
            <span className="group-hover:-translate-x-1 transition-transform duration-200 text-lg">←</span>
            <span className="font-[family-name:var(--font-orbitron)] text-xs tracking-wider">BACK TO MENU</span>
          </button>

          <div className={`glass-strong rounded-2xl p-8 neon-pink relative overflow-hidden transition-all duration-500 ${loginAnim ? 'scale-95 opacity-50' : ''}`}>
            <div className="absolute inset-0 scanlines pointer-events-none opacity-15 rounded-2xl" />
            <div className="absolute top-0 left-0 right-0 h-px overflow-hidden energy-line" />

            {/* Warning stripes */}
            <div className="absolute top-0 left-0 right-0 h-1 opacity-30"
              style={{
                background: 'repeating-linear-gradient(90deg, #ef4444 0px, #ef4444 10px, transparent 10px, transparent 20px)',
              }}
            />

            <div className="relative z-10">
              <div className="text-center mb-8">
                <div className="inline-block mb-3 relative">
                  <div className="text-4xl animate-float">🔐</div>
                  <div className="absolute -inset-4 bg-arcade-red/5 rounded-full blur-xl" />
                </div>
                <h2 className="font-[family-name:var(--font-pixel)] text-lg bg-gradient-to-r from-arcade-red to-arcade-yellow bg-clip-text text-transparent mb-2">
                  ADMIN ACCESS
                </h2>
                <p className="text-arcade-muted text-[10px] font-[family-name:var(--font-orbitron)] tracking-[0.2em]">
                  ⚠️ RESTRICTED AREA ⚠️
                </p>
                <div className="mt-3 flex justify-center gap-0.5">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="w-2 h-0.5 bg-arcade-red/30 rounded-full animate-pulse" style={{ animationDelay: `${i * 0.1}s` }} />
                  ))}
                </div>
              </div>

              <div className="space-y-4 mb-6">
                <div>
                  <label className="flex items-center gap-2 text-arcade-muted text-xs font-[family-name:var(--font-orbitron)] tracking-wider mb-2">
                    <span>👤</span> USERNAME
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => { setUsername(e.target.value); setError(''); }}
                    onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                    className={`w-full bg-arcade-bg/60 border rounded-lg px-4 py-3.5 text-white placeholder-arcade-muted/30 focus:outline-none focus:border-arcade-red focus:shadow-[0_0_20px_rgba(239,68,68,0.15)] transition-all duration-300 font-[family-name:var(--font-inter)] ${shake ? 'animate-shake border-arcade-red' : 'border-arcade-border'}`}
                    placeholder="Enter username..."
                    autoComplete="off"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-2 text-arcade-muted text-xs font-[family-name:var(--font-orbitron)] tracking-wider mb-2">
                    <span>🔑</span> PASSWORD
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setError(''); }}
                    onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                    className={`w-full bg-arcade-bg/60 border rounded-lg px-4 py-3.5 text-white placeholder-arcade-muted/30 focus:outline-none focus:border-arcade-red focus:shadow-[0_0_20px_rgba(239,68,68,0.15)] transition-all duration-300 font-[family-name:var(--font-inter)] ${shake ? 'animate-shake border-arcade-red' : 'border-arcade-border'}`}
                    placeholder="Enter password..."
                    autoComplete="off"
                  />
                </div>
              </div>

              {error && (
                <div className="mb-4 text-center glass rounded-lg py-2.5 border border-arcade-red/20 animate-slide-up">
                  <span className="text-arcade-red text-[10px] font-[family-name:var(--font-pixel)] tracking-wider flex items-center justify-center gap-2">
                    <span>⛔</span> {error}
                  </span>
                </div>
              )}

              <button
                onClick={handleLogin}
                className="w-full py-4 rounded-lg bg-gradient-to-r from-arcade-red to-arcade-yellow text-white font-[family-name:var(--font-orbitron)] text-sm font-bold tracking-wider hover:shadow-[0_0_40px_rgba(239,68,68,0.3)] transition-all duration-300 hover:scale-[1.02] active:scale-95 animate-gradient relative overflow-hidden group"
                style={{ backgroundSize: '200% 200%' }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                <span className="relative z-10 flex items-center justify-center gap-2">
                  <span>⚡</span> AUTHENTICATE
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ========== ADMIN DASHBOARD ==========
  return (
    <div className="relative min-h-screen flex flex-col">
      <div className="fixed top-0 left-0 w-72 h-72 bg-arcade-red/5 rounded-full blur-[100px] animate-float-slow pointer-events-none" />
      <div className="fixed bottom-0 right-0 w-64 h-64 bg-arcade-yellow/5 rounded-full blur-[80px] animate-float pointer-events-none" />

      {/* Header */}
      <div className="sticky top-0 z-30 glass-strong border-b border-arcade-border/30">
        <div className="absolute bottom-0 left-0 right-0 h-px overflow-hidden energy-line" />
        {/* Warning stripe */}
        <div className="absolute top-0 left-0 right-0 h-0.5 opacity-20"
          style={{
            background: 'repeating-linear-gradient(90deg, #ef4444 0px, #ef4444 8px, transparent 8px, transparent 16px)',
          }}
        />
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="w-9 h-9 rounded-lg glass flex items-center justify-center text-arcade-muted hover:text-arcade-red transition-all duration-300 hover:scale-110 border border-arcade-border/30 group"
            >
              <span className="group-hover:-translate-x-0.5 transition-transform">←</span>
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-[family-name:var(--font-orbitron)] text-sm font-bold text-white tracking-wider">
                  COMMAND CENTER
                </h2>
                <span className="text-[9px] px-2 py-0.5 rounded-full bg-arcade-red/20 text-arcade-red font-[family-name:var(--font-pixel)] border border-arcade-red/30 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-arcade-red animate-pulse" />
                  ADMIN
                </span>
              </div>
              <p className="text-[10px] text-arcade-muted font-[family-name:var(--font-inter)]">
                👻 Ghost mode • Full access
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="hidden sm:flex items-center gap-4">
            <div className="text-center glass rounded-lg px-3 py-1.5 border border-arcade-border/20">
              <div className="text-arcade-cyan font-[family-name:var(--font-pixel)] text-sm">{rooms.length}</div>
              <div className="text-[8px] text-arcade-muted font-[family-name:var(--font-orbitron)] tracking-wider">ROOMS</div>
            </div>
            <div className="text-center glass rounded-lg px-3 py-1.5 border border-arcade-border/20">
              <div className="text-arcade-pink font-[family-name:var(--font-pixel)] text-sm">{getTotalMessages()}</div>
              <div className="text-[8px] text-arcade-muted font-[family-name:var(--font-orbitron)] tracking-wider">MSGS</div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 max-w-6xl mx-auto w-full px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4" style={{ minHeight: 'calc(100vh - 140px)' }}>
          {/* Rooms list */}
          <div className="lg:col-span-1">
            <h3 className="font-[family-name:var(--font-pixel)] text-[10px] text-arcade-muted mb-3 tracking-wider flex items-center gap-2">
              <span>📡</span> ALL ROOMS ({rooms.length})
            </h3>
            <div className="space-y-2 max-h-[calc(100vh-200px)] overflow-y-auto pr-1">
              {rooms.length === 0 && (
                <div className="glass rounded-xl p-8 text-center animate-fade-in border border-arcade-border/10">
                  <div className="text-3xl mb-3 animate-float">🏜️</div>
                  <p className="text-arcade-muted text-xs font-[family-name:var(--font-pixel)]">NO ROOMS</p>
                  <p className="text-arcade-muted/50 text-[10px] font-[family-name:var(--font-inter)] mt-1">
                    Rooms will appear here when created
                  </p>
                </div>
              )}
              {rooms.map((room, index) => {
                const msgCount = getRoomMessageCount(room.id);
                const isSelected = selectedRoom === room.id;
                return (
                  <div
                    key={room.id}
                    className={`relative glass rounded-xl p-4 cursor-pointer transition-all duration-300 hover:scale-[1.02] group animate-slide-up border ${
                      isSelected ? 'neon-purple border-arcade-purple/40' : 'border-transparent hover:border-arcade-purple/20'
                    }`}
                    style={{ animationDelay: `${index * 0.05}s` }}
                    onClick={() => setSelectedRoom(room.id)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="relative w-2 h-2">
                          <div className="absolute inset-0 rounded-full bg-arcade-green animate-ping opacity-30" />
                          <div className="w-2 h-2 rounded-full bg-arcade-green" />
                        </div>
                        <span className="font-[family-name:var(--font-pixel)] text-xs text-arcade-cyan text-neon-cyan">
                          #{room.code}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => { e.stopPropagation(); onEnterRoom(room); }}
                          className="w-7 h-7 rounded-md glass flex items-center justify-center text-xs text-arcade-green hover:bg-arcade-green/20 transition-all border border-transparent hover:border-arcade-green/30 hover:scale-110"
                          title="Enter as admin"
                        >
                          🎮
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); setShowDeleteConfirm(room.id); }}
                          className="w-7 h-7 rounded-md glass flex items-center justify-center text-xs text-arcade-red hover:bg-arcade-red/20 transition-all border border-transparent hover:border-arcade-red/30 hover:scale-110"
                          title="Delete room"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-arcade-muted font-[family-name:var(--font-inter)]">
                      Creator: <span className="text-arcade-text/80">{room.creatorName}</span>
                    </p>
                    <div className="flex items-center gap-3 mt-2 text-[9px] text-arcade-muted/50 font-[family-name:var(--font-inter)]">
                      <span className="flex items-center gap-1">💬 {msgCount}</span>
                      <span className="flex items-center gap-1">📅 {formatTime(room.createdAt)}</span>
                    </div>

                    {/* Selection indicator */}
                    {isSelected && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-arcade-purple rounded-r-full" />
                    )}

                    {/* Delete confirmation overlay */}
                    {showDeleteConfirm === room.id && (
                      <div className="absolute inset-0 rounded-xl bg-arcade-bg/95 backdrop-blur-md flex items-center justify-center gap-3 animate-fade-in z-10 border border-arcade-red/20">
                        <span className="text-[10px] text-arcade-red font-[family-name:var(--font-pixel)]">DELETE?</span>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDelete(room.id); }}
                          className="px-3 py-1.5 rounded-md bg-arcade-red/20 text-arcade-red text-xs border border-arcade-red/30 hover:bg-arcade-red/30 transition-colors font-[family-name:var(--font-orbitron)]"
                        >
                          YES
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); setShowDeleteConfirm(null); }}
                          className="px-3 py-1.5 rounded-md glass text-arcade-muted text-xs border border-arcade-border hover:border-arcade-muted/40 transition-colors font-[family-name:var(--font-orbitron)]"
                        >
                          NO
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Messages preview */}
          <div className="lg:col-span-2">
            <h3 className="font-[family-name:var(--font-pixel)] text-[10px] text-arcade-muted mb-3 tracking-wider flex items-center gap-2">
              <span>👁️</span> {selectedRoom ? `MESSAGES (${allMessages.length})` : 'SELECT A ROOM'}
            </h3>
            <div className="glass-strong rounded-xl p-4 relative overflow-hidden border border-arcade-border/10" style={{ height: 'calc(100vh - 200px)' }}>
              <div className="absolute inset-0 scanlines pointer-events-none opacity-[0.05] rounded-xl" />
              <div className="absolute top-0 left-0 right-0 h-px overflow-hidden energy-line" />

              <div className="h-full overflow-y-auto">
                {!selectedRoom ? (
                  <div className="flex flex-col items-center justify-center h-full animate-fade-in">
                    <div className="relative mb-4">
                      <div className="text-5xl animate-float">👻</div>
                      <div className="absolute -inset-6 bg-arcade-purple/3 rounded-full blur-xl" />
                    </div>
                    <p className="font-[family-name:var(--font-pixel)] text-xs text-arcade-muted/30 mb-2">
                      GHOST MODE
                    </p>
                    <p className="text-xs text-arcade-muted/20 font-[family-name:var(--font-inter)] text-center max-w-xs">
                      Select a room from the left panel to spy on messages
                    </p>
                    <div className="mt-4 flex gap-1.5">
                      {[0, 1, 2].map(i => (
                        <div key={i} className="w-1.5 h-1.5 rounded-full bg-arcade-purple/20 animate-pulse" style={{ animationDelay: `${i * 0.3}s` }} />
                      ))}
                    </div>
                  </div>
                ) : allMessages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full animate-fade-in">
                    <div className="text-3xl mb-3 animate-float">📭</div>
                    <p className="font-[family-name:var(--font-pixel)] text-xs text-arcade-muted/30">
                      EMPTY ROOM
                    </p>
                    <p className="text-[10px] text-arcade-muted/20 mt-1 font-[family-name:var(--font-inter)]">
                      No messages in this room yet
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3 relative z-10">
                    {allMessages.map((msg, index) => (
                      <div
                        key={msg.id}
                        className="flex items-start gap-3 msg-appear glass rounded-lg p-3 border border-arcade-border/10 hover:border-arcade-border/20 transition-all duration-200"
                        style={{ animationDelay: `${Math.min(index * 0.02, 0.2)}s` }}
                      >
                        {/* Avatar */}
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-arcade-purple to-arcade-cyan flex-shrink-0 flex items-center justify-center relative overflow-hidden">
                          <div className="absolute inset-0 opacity-20" style={{
                            backgroundImage: 'linear-gradient(rgba(0,0,0,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.2) 1px, transparent 1px)',
                            backgroundSize: '3px 3px',
                          }} />
                          <span className="text-[9px] font-bold text-white font-[family-name:var(--font-pixel)] relative z-10">
                            {msg.sender.replace('👑 ', '').charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] font-[family-name:var(--font-orbitron)] text-arcade-cyan tracking-wider">
                              {msg.sender}
                            </span>
                            <span className="text-[8px] text-arcade-muted/30 font-[family-name:var(--font-inter)]">
                              {formatTime(msg.timestamp)}
                            </span>
                          </div>
                          <p className="text-sm text-arcade-text/70 font-[family-name:var(--font-inter)] break-words leading-relaxed">
                            {msg.text}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
