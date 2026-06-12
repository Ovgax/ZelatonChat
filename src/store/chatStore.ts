export interface Message {
  id: string;
  roomId: string;
  sender: string;
  text: string;
  timestamp: number;
}

export interface Room {
  id: string;
  code: string;
  createdAt: number;
  creatorName: string;
}

const ROOMS_KEY = 'zelaton_rooms';
const MESSAGES_KEY = 'zelaton_messages';
const SYNC_KEY = 'zelaton_sync';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

function generateRoomCode(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

export function getRooms(): Room[] {
  try {
    const data = localStorage.getItem(ROOMS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function getRoom(roomId: string): Room | undefined {
  return getRooms().find(r => r.id === roomId);
}

export function getRoomByCode(code: string): Room | undefined {
  return getRooms().find(r => r.code === code);
}

export function createRoom(creatorName: string): Room {
  const rooms = getRooms();
  let code = generateRoomCode();
  while (rooms.some(r => r.code === code)) {
    code = generateRoomCode();
  }
  const room: Room = {
    id: generateId(),
    code,
    createdAt: Date.now(),
    creatorName,
  };
  rooms.push(room);
  localStorage.setItem(ROOMS_KEY, JSON.stringify(rooms));
  triggerSync();
  return room;
}

export function getMessages(roomId: string): Message[] {
  try {
    const data = localStorage.getItem(MESSAGES_KEY);
    const all: Message[] = data ? JSON.parse(data) : [];
    return all.filter(m => m.roomId === roomId).sort((a, b) => a.timestamp - b.timestamp);
  } catch {
    return [];
  }
}

export function getAllMessages(): Message[] {
  try {
    const data = localStorage.getItem(MESSAGES_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function sendMessage(roomId: string, sender: string, text: string): Message {
  const all = getAllMessages();
  const msg: Message = {
    id: generateId(),
    roomId,
    sender,
    text,
    timestamp: Date.now(),
  };
  all.push(msg);
  localStorage.setItem(MESSAGES_KEY, JSON.stringify(all));
  triggerSync();
  return msg;
}

function triggerSync() {
  localStorage.setItem(SYNC_KEY, Date.now().toString());
}

export function onStorageChange(callback: () => void): () => void {
  const handler = (e: StorageEvent) => {
    if (e.key === SYNC_KEY || e.key === MESSAGES_KEY || e.key === ROOMS_KEY) {
      callback();
    }
  };
  window.addEventListener('storage', handler);

  // Also poll for same-tab updates
  const interval = setInterval(callback, 1000);

  return () => {
    window.removeEventListener('storage', handler);
    clearInterval(interval);
  };
}

export function deleteRoom(roomId: string): void {
  const rooms = getRooms().filter(r => r.id !== roomId);
  localStorage.setItem(ROOMS_KEY, JSON.stringify(rooms));
  
  const messages = getAllMessages().filter(m => m.roomId !== roomId);
  localStorage.setItem(MESSAGES_KEY, JSON.stringify(messages));
  triggerSync();
}
