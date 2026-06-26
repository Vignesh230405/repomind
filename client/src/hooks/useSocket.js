import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

// Custom hook that creates and manages a Socket.IO connection
// Returns the socket instance so components can emit events and listen
const useSocket = () => {
  const socketRef = useRef(null);

  useEffect(() => {
    // Connect to the backend Socket.IO server
    socketRef.current = io('http://localhost:5000', {
      withCredentials: true,
    });

    socketRef.current.on('connect', () => {
      console.log('[Socket] Connected:', socketRef.current.id);
    });

    socketRef.current.on('disconnect', () => {
      console.log('[Socket] Disconnected');
    });

    // Cleanup on component unmount
    return () => {
      if (socketRef.current) socketRef.current.disconnect();
    };
  }, []);

  return socketRef.current;
};

export default useSocket;