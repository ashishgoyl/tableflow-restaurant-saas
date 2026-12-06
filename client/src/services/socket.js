import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || (import.meta.env.DEV ? 'http://localhost:5001' : undefined);

let socket = null;

export const getSocket = () => {
  if (!socket) {
    socket = io(SOCKET_URL || undefined, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 2000
    });

    socket.on('connect', () => {
      console.log('⚡ Connected to TableFlow real-time socket:', socket.id);
    });

    socket.on('disconnect', () => {
      console.log('🔌 Disconnected from socket');
    });
  }
  return socket;
};

export default getSocket;
