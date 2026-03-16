import express from 'express';
import { Server } from 'socket.io';
import { createServer } from 'http';
import cors from 'cors';
import { GameManager } from './game/GameManager.js';

const app = express();
app.use(cors());

const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST']
    }
});

// Initialize Game Manager
const game = new GameManager();

io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    // Board connects
    socket.on('joinAsBoard', () => {
        console.log(`Board view connected: ${socket.id}`);
        socket.emit('gameStateUpdate', game.getStateForBoard());
    });

    // Player connects
    socket.on('joinGame', (playerName) => {
        const success = game.addPlayer(socket.id, playerName);
        if (success) {
            console.log(`Player joined: ${playerName} (${socket.id})`);
            io.emit('boardStateUpdate', game.getStateForBoard()); // Update board
            // Update all individual players with their localized state
            for (const id in game.players) {
                io.to(id).emit('playerStateUpdate', game.getStateForPlayer(id));
            }
        } else {
            socket.emit('error', 'Cannot join game right now.');
        }
    });

    socket.on('startGame', () => {
        const success = game.startGame();
        if (success) {
            io.emit('boardStateUpdate', game.getStateForBoard());
            for (const id in game.players) {
                io.to(id).emit('playerStateUpdate', game.getStateForPlayer(id));
            }
        }
    });

    socket.on('submitDiceRoll', (value) => {
        const success = game.submitDiceRoll(socket.id, value);
        if (success) {
            io.emit('boardStateUpdate', game.getStateForBoard());
            for (const id in game.players) {
                io.to(id).emit('playerStateUpdate', game.getStateForPlayer(id));
            }
        }
    });

    socket.on('endTurn', () => {
        const success = game.endTurn(socket.id);
        if (success) {
            io.emit('boardStateUpdate', game.getStateForBoard());
            for (const id in game.players) {
                io.to(id).emit('playerStateUpdate', game.getStateForPlayer(id));
            }
        }
    });

    socket.on('disconnect', () => {
        console.log(`User disconnected: ${socket.id}`);
        game.removePlayer(socket.id);
        io.emit('boardStateUpdate', game.getStateForBoard());
        for (const id in game.players) {
            io.to(id).emit('playerStateUpdate', game.getStateForPlayer(id));
        }
    });
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`[Game Server] Listening on port ${PORT}`);
});
