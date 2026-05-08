import { io, type Socket } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

export function createSocket(token?: string) {
  return io(SOCKET_URL, {
    transports: ['websocket'],
    auth: token ? { token } : undefined,
    autoConnect: true
  });
}

export type AppSocket = Socket;
