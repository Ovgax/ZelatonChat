import { useState, useEffect } from 'react';
import ParticleBackground from './components/ParticleBackground';
import LandingPage from './components/LandingPage';
import CreateRoom from './components/CreateRoom';
import JoinRoom from './components/JoinRoom';
import ChatRoom from './components/ChatRoom';
import AdminPanel from './components/AdminPanel';
import { Room } from './store/chatStore';

type Page = 'landing' | 'create' | 'join' | 'chat' | 'admin' | 'admin-chat';

export default function App() {
  const [page, setPage] = useState<Page>('landing');
  const [currentRoom, setCurrentRoom] = useState<Room | null>(null);
  const [nickname, setNickname] = useState('');

  const [transitioning, setTransitioning] = useState(false);

  const navigateTo = (newPage: Page) => {
    setTransitioning(true);
    setTimeout(() => {
      setPage(newPage);
      setTransitioning(false);
    }, 300);
  };

  const handleCreateRoom = () => navigateTo('create');
  const handleJoinRoom = () => navigateTo('join');
  const handleAdmin = () => navigateTo('admin');

  const handleRoomCreated = (room: Room, nick: string) => {
    setCurrentRoom(room);
    setNickname(nick);
    navigateTo('chat');
  };

  const handleRoomJoined = (room: Room, nick: string) => {
    setCurrentRoom(room);
    setNickname(nick);
    navigateTo('chat');
  };

  const handleAdminEnterRoom = (room: Room) => {
    setCurrentRoom(room);
    setNickname('Admin');
    navigateTo('admin-chat');
  };

  const handleLeaveChat = () => {
    setCurrentRoom(null);
    setNickname('');
    navigateTo('landing');
  };

  const handleLeaveAdminChat = () => {
    setCurrentRoom(null);
    setNickname('');
    navigateTo('admin');
  };

  const handleBack = () => {
    navigateTo('landing');
  };

  // Keyboard shortcut for admin (Ctrl+Shift+A)
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'A') {
        e.preventDefault();
        navigateTo('admin');
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <div className="min-h-screen bg-arcade-bg pixel-grid relative overflow-hidden">
      <ParticleBackground />

      {/* CRT overlay */}
      <div className="fixed inset-0 pointer-events-none z-50 scanlines opacity-[0.03]" />

      {/* Vignette effect */}
      <div
        className="fixed inset-0 pointer-events-none z-40"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.4) 100%)',
        }}
      />

      {/* Page content */}
      <div
        className={`relative z-10 transition-all duration-300 ${
          transitioning ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
        }`}
      >
        {page === 'landing' && (
          <LandingPage
            onCreateRoom={handleCreateRoom}
            onJoinRoom={handleJoinRoom}
            onAdmin={handleAdmin}
          />
        )}
        {page === 'create' && (
          <CreateRoom onRoomCreated={handleRoomCreated} onBack={handleBack} />
        )}
        {page === 'join' && (
          <JoinRoom onRoomJoined={handleRoomJoined} onBack={handleBack} />
        )}
        {page === 'chat' && currentRoom && (
          <ChatRoom
            room={currentRoom}
            nickname={nickname}
            onLeave={handleLeaveChat}
          />
        )}
        {page === 'admin' && (
          <AdminPanel onBack={handleBack} onEnterRoom={handleAdminEnterRoom} />
        )}
        {page === 'admin-chat' && currentRoom && (
          <ChatRoom
            room={currentRoom}
            nickname={nickname}
            onLeave={handleLeaveAdminChat}
            isAdmin={true}
          />
        )}
      </div>

      {/* Corner decorations */}
      <div className="fixed top-4 left-4 z-30 flex gap-1 opacity-30">
        <div className="w-2 h-2 bg-arcade-purple rounded-sm" />
        <div className="w-2 h-2 bg-arcade-cyan rounded-sm" />
        <div className="w-2 h-2 bg-arcade-pink rounded-sm" />
      </div>
      <div className="fixed top-4 right-4 z-30 flex gap-1 opacity-30">
        <div className="w-2 h-2 bg-arcade-green rounded-sm" />
        <div className="w-2 h-2 bg-arcade-yellow rounded-sm" />
        <div className="w-2 h-2 bg-arcade-red rounded-sm" />
      </div>
      <div className="fixed bottom-4 left-4 z-30 opacity-20">
        <span className="font-[family-name:var(--font-pixel)] text-[8px] text-arcade-muted tracking-widest">
          ZELATON v1.0
        </span>
      </div>
      <div className="fixed bottom-4 right-4 z-30 opacity-20">
        <span className="font-[family-name:var(--font-pixel)] text-[8px] text-arcade-muted tracking-widest crt-flicker">
          ● ONLINE
        </span>
      </div>
    </div>
  );
}
