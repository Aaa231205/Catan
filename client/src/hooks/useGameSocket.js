import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const socket = io(`http://${window.location.hostname}:3001`, {
    autoConnect: false
});

export const useGameSocket = (role, playerName = null) => {
    const [gameState, setGameState] = useState(null);
    const [error, setError] = useState(null);
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        socket.connect();

        socket.on('connect', () => {
            setIsConnected(true);
            setError(null);
            if (role === 'board') {
                socket.emit('joinAsBoard');
            } else if (role === 'player' && playerName) {
                socket.emit('joinGame', playerName);
            }
        });

        socket.on('disconnect', () => {
            setIsConnected(false);
        });

        socket.on('error', (msg) => {
            setError(msg);
        });

        const stateHandler = role === 'board' ? 'boardStateUpdate' : 'playerStateUpdate';

        socket.on(stateHandler, (state) => {
            setGameState(state);
        });

        return () => {
            socket.off('connect');
            socket.off('disconnect');
            socket.off('error');
            socket.off(stateHandler);
            socket.disconnect();
        };
    }, [role, playerName]);

    return { socket, gameState, isConnected, error };
};
