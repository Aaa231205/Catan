import { useGameSocket } from '../hooks/useGameSocket';
import { Users, Dice5, AlertCircle } from 'lucide-react';
import HexBoard from '../components/HexBoard';

export default function Board() {
    const { socket, gameState, isConnected, error } = useGameSocket('board');

    if (error) {
        return <div style={{ color: 'red', padding: '2rem' }}><AlertCircle /> Error: {error}</div>;
    }

    if (!isConnected) {
        return <div style={{ padding: '2rem', color: 'var(--text-muted)' }}>Connecting to local server...</div>;
    }

    if (!gameState) {
        return <div style={{ padding: '2rem', color: 'var(--text-muted)' }}>Loading game state...</div>;
    }

    const handleStartGame = () => {
        socket.emit('startGame');
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh' }}>
            {/* Sidebar for players and stats */}
            <div className="glass-panel" style={{ width: '300px', margin: '1rem', padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                    <Users color="var(--accent)" /> Players
                </h2>

                <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {Object.values(gameState.players).map(p => (
                        <div key={p.id} style={{
                            padding: '1rem',
                            background: 'rgba(0,0,0,0.2)',
                            borderRadius: '8px',
                            borderLeft: `4px solid ${p.color}`,
                            opacity: gameState.playerOrder[gameState.turnIndex] === p.id ? 1 : 0.6
                        }}>
                            <div style={{ fontWeight: 'bold' }}>{p.name}</div>
                            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Score: {p.score} | Cards: {p.devCards?.length || 0}</div>
                        </div>
                    ))}

                    {Object.keys(gameState.players).length === 0 && (
                        <div style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '2rem' }}>
                            Waiting for players to join...
                        </div>
                    )}
                </div>

                {gameState.gameStage === 'waiting' && Object.keys(gameState.players).length >= 2 && (
                    <button className="btn" onClick={handleStartGame} style={{ marginTop: '1rem' }}>
                        <Dice5 size={20} /> Start Game
                    </button>
                )}
            </div>

            {/* Main Board Area */}
            <div style={{ flex: 1, position: 'relative', display: 'flex', flexDirection: 'column' }}>
                <div style={{ padding: '1rem', textAlign: 'center', zIndex: 10 }}>
                    {gameState.gameStage === 'playing' && (
                        <div className="glass-panel" style={{ display: 'inline-block', padding: '1rem 2rem' }}>
                            <div style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>Current Turn</div>
                            <h2 style={{ color: gameState.players[gameState.playerOrder[gameState.turnIndex]]?.color || 'white' }}>
                                {gameState.players[gameState.playerOrder[gameState.turnIndex]]?.name}
                            </h2>
                        </div>
                    )}
                    {gameState.diceRoll && (
                        <div className="glass-panel animate-fade-in" style={{ display: 'inline-block', padding: '1rem 2rem', marginLeft: '1rem', background: 'var(--accent)' }}>
                            <div style={{ fontSize: '0.9rem', opacity: 0.8 }}>Dice Roll</div>
                            <h1 style={{ fontSize: '2.5rem', margin: 0 }}>{gameState.diceRoll}</h1>
                        </div>
                    )}
                </div>

                {/* Hex Grid Map will go here */}
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <HexBoard board={gameState.board} />
                </div>

                {/* Game Log */}
                <div className="glass-panel" style={{ position: 'absolute', bottom: '1rem', right: '1rem', width: '350px', maxHeight: '200px', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--glass-border)', fontSize: '0.9rem', fontWeight: 'bold' }}>Game Log</div>
                    <div style={{ padding: '1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column-reverse', gap: '0.5rem', fontSize: '0.85rem' }}>
                        {[...gameState.chatLogs].reverse().map((log, i) => (
                            <div key={i} style={{ color: 'var(--text-muted)' }}>
                                <span style={{ opacity: 0.5 }}>{new Date(log.time).toLocaleTimeString()}</span> {log.message}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
