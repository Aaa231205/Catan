// Manages the overall game state

export const TILES = [
    'wood', 'wood', 'wood', 'wood',
    'sheep', 'sheep', 'sheep', 'sheep',
    'wheat', 'wheat', 'wheat', 'wheat',
    'brick', 'brick', 'brick',
    'ore', 'ore', 'ore',
    'desert'
];

export const NUMBERS = [
    2, 3, 3, 4, 4, 5, 5, 6, 6, 8, 8, 9, 9, 10, 10, 11, 11, 12
];

function shuffle(array) {
    let currentIndex = array.length, randomIndex;
    while (currentIndex !== 0) {
        randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;
        [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
    }
    return array;
}

export class GameManager {
    constructor() {
        this.players = {}; // Maps socket ID to player data
        this.playerOrder = []; // Array of socket IDs to determine turn order
        this.turnIndex = 0;
        this.board = this.generateBoard();
        this.gameStage = 'waiting'; // waiting, setup, playing, ended
        this.diceRoll = null;
        this.chatLogs = [];
    }

    generateBoard() {
        const shuffledTiles = shuffle([...TILES]);
        const shuffledNumbers = shuffle([...NUMBERS]);

        // Hex grid coordinates (q, r, s)
        // For a standard Catan board (radius 2)
        const hexCords = [
            { q: 0, r: -2, s: 2 }, { q: 1, r: -2, s: 1 }, { q: 2, r: -2, s: 0 },
            { q: -1, r: -1, s: 2 }, { q: 0, r: -1, s: 1 }, { q: 1, r: -1, s: 0 }, { q: 2, r: -1, s: -1 },
            { q: -2, r: 0, s: 2 }, { q: -1, r: 0, s: 1 }, { q: 0, r: 0, s: 0 }, { q: 1, r: 0, s: -1 }, { q: 2, r: 0, s: -2 },
            { q: -2, r: 1, s: 1 }, { q: -1, r: 1, s: 0 }, { q: 0, r: 1, s: -1 }, { q: 1, r: 1, s: -2 },
            { q: -2, r: 2, s: 0 }, { q: -1, r: 2, s: -1 }, { q: 0, r: 2, s: -2 }
        ];

        let numberIndex = 0;
        const hexes = hexCords.map((cord, i) => {
            const type = shuffledTiles[i];
            const number = type === 'desert' ? null : shuffledNumbers[numberIndex++];
            return {
                ...cord,
                type,
                number,
                hasRobber: type === 'desert'
            };
        });

        return {
            hexes,
            settlements: {}, // mapping Node ID -> { player: socketId, type: 'settlement' | 'city' }
            roads: {} // mapping Edge ID -> socketId
        };
    }

    addPlayer(socketId, name) {
        if (this.gameStage !== 'waiting') return false;

        const colors = ['#dc2626', '#2563eb', '#d97706', '#f8fafc']; // red, blue, orange, white
        const color = colors[Object.keys(this.players).length % 4];

        this.players[socketId] = {
            id: socketId,
            name,
            color,
            resources: { wood: 0, brick: 0, sheep: 0, wheat: 0, ore: 0 },
            devCards: [],
            knightsPlayed: 0,
            longestRoad: 0,
            score: 0,
            hasLongestRoad: false,
            hasLargestArmy: false
        };

        this.playerOrder.push(socketId);
        this.logEvent(`${name} joined the game.`);
        return true;
    }

    removePlayer(socketId) {
        const name = this.players[socketId]?.name;
        delete this.players[socketId];
        this.playerOrder = this.playerOrder.filter(id => id !== socketId);
        if (name) {
            this.logEvent(`${name} left the game.`);
        }
    }

    startGame() {
        if (this.playerOrder.length < 2) return false;
        this.gameStage = 'setup';
        this.turnIndex = 0;
        this.logEvent(`Game started! It's ${this.getCurrentPlayer().name}'s turn.`);
        return true;
    }

    getCurrentPlayer() {
        if (this.playerOrder.length === 0) return null;
        return this.players[this.playerOrder[this.turnIndex]];
    }

    logEvent(message) {
        this.chatLogs.push({ time: new Date().toISOString(), message });
        // Keep only last 50
        if (this.chatLogs.length > 50) this.chatLogs.shift();
    }

    // Handle manual dice roll
    submitDiceRoll(socketId, value) {
        if (this.gameStage !== 'playing') return false;
        const currentPlayer = this.getCurrentPlayer();
        if (currentPlayer.id !== socketId) return false;

        this.diceRoll = value;
        this.logEvent(`${currentPlayer.name} rolled a ${value}.`);

        if (value === 7) {
            this.logEvent(`A 7 was rolled! The robber is moving...`);
            // Robber logic would go here
        } else {
            this.distributeResources(value);
        }
        return true;
    }

    distributeResources(rollValue) {
        // This requires node-to-hex mapping. For now we will structure it.
        // In a full implementation, we find all hexes with `rollValue`,
        // then find all settlements adjacent to those hexes.
    }

    endTurn(socketId) {
        const currentPlayer = this.getCurrentPlayer();
        if (currentPlayer && currentPlayer.id === socketId) {
            this.turnIndex = (this.turnIndex + 1) % this.playerOrder.length;
            this.diceRoll = null;
            this.logEvent(`${currentPlayer.name} ended their turn. It is now ${this.getCurrentPlayer().name}'s turn.`);
            return true;
        }
        return false;
    }

    getStateForBoard() {
        return {
            board: this.board,
            players: this.players, // Board can see everything (or we can hide resources)
            turnIndex: this.turnIndex,
            playerOrder: this.playerOrder,
            gameStage: this.gameStage,
            diceRoll: this.diceRoll,
            chatLogs: this.chatLogs
        };
    }

    getStateForPlayer(socketId) {
        // Hide other players' private info
        const sanitizedPlayers = {};
        for (const id in this.players) {
            if (id === socketId) {
                sanitizedPlayers[id] = this.players[id]; // Full info for self
            } else {
                const p = this.players[id];
                sanitizedPlayers[id] = {
                    name: p.name,
                    color: p.color,
                    score: p.score,
                    resourceCount: Object.values(p.resources).reduce((a, b) => a + b, 0),
                    devCardCount: p.devCards.length,
                    knightsPlayed: p.knightsPlayed,
                    hasLongestRoad: p.hasLongestRoad,
                    hasLargestArmy: p.hasLargestArmy
                };
            }
        }

        return {
            board: this.board, // Players need board state to render map
            players: sanitizedPlayers,
            turnIndex: this.turnIndex,
            playerOrder: this.playerOrder,
            gameStage: this.gameStage,
            diceRoll: this.diceRoll,
            chatLogs: this.chatLogs,
            myId: socketId
        };
    }
}
