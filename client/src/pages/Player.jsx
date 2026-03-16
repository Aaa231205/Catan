import { useSearchParams } from 'react-router-dom';
import { useGameSocket } from '../hooks/useGameSocket';
import { useState } from 'react';
import { Dice5, Check, Package, Layers } from 'lucide-react';

export default function Player() {
    const [searchParams] = useSearchParams();
    const name = searchParams.get('name') || 'Unknown Player';
    const { socket, gameState, isConnected, error } = useGameSocket('player', name);

    const [diceInput, setDiceInput] = useState('');

    if (error) {
        return <div style={{ color: 'red', padding: '2rem' }}>Error: {error}</div>;
    }

    if (!isConnected || !gameState) {
        return <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Connecting...</div>;
    }

    const myId = gameState.myId;
    const me = gameState.players[myId];
    const isMyTurn = gameState.playerOrder[gameState.turnIndex] === myId && gameState.gameStage === 'playing';

    const submitRoll = () => {
        const val = parseInt(diceInput);
        if (!isNaN(val) && val >= 2 && val <= 12) {
            socket.emit('submitDiceRoll', val);
            setDiceInput('');
        }
    };

    const endTurn = () => {
        socket.emit('endTurn');
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: 'var(--bg-primary)', overflow: 'hidden' }}>
            {/* Top Bar */}
            <div className="glass-panel" style={{ padding: '1rem', margin: '0.5rem', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <div style={{ color: me?.color || 'white', fontWeight: 'bold', fontSize: '1.2rem' }}>{name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Score: {me?.score || 0}</div>
                </div>
                <div style={{
                    padding: '0.5rem 1rem',
                    borderRadius: '20px',
                    background: isMyTurn ? 'var(--accent)' : 'rgba(255,255,255,0.1)',
                    color: isMyTurn ? 'white' : 'var(--text-muted)',
                    fontSize: '0.9rem',
                    fontWeight: isMyTurn ? 'bold' : 'normal'
                }}>
                    {isMyTurn ? "Your Turn" : "Waiting for turn..."}
                </div>
            </div>

            {/* Main Content Area */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '0.5rem' }}>

                {/* Actions (Only visible if playing and my turn) */}
                {gameState.gameStage === 'playing' && isMyTurn ? (
                    <div className="glass-panel animate-fade-in" style={{ padding: '1.5rem', marginBottom: '1rem', borderRadius: '16px' }}>
                        <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Dice5 size={18} /> Enter Dice Roll:</h3>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <input
                                type="number"
                                min="2" max="12"
                                className="input-field"
                                value={diceInput}
                                onChange={e => setDiceInput(e.target.value)}
                                placeholder="2-12"
                            />
                            <button
                                className="btn"
                                onClick={submitRoll}
                                disabled={!diceInput || isNaN(parseInt(diceInput)) || parseInt(diceInput) < 2 || parseInt(diceInput) > 12}
                                style={{ background: 'var(--res-wood)' }}
                            >
                                Submit
                            </button>
                        </div>

                        <div style={{ marginTop: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                            <button className="btn" style={{ background: 'rgba(255,255,255,0.1)', color: 'white' }}>Build</button>
                            <button className="btn" style={{ background: 'rgba(255,255,255,0.1)', color: 'white' }}>Trade</button>
                        </div>

                        <button className="btn" style={{ width: '100%', marginTop: '1rem', background: 'var(--res-brick)' }} onClick={endTurn}>
                            <Check size={18} /> End Turn
                        </button>
                    </div>
                ) : gameState.gameStage === 'waiting' ? (
                    <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                        Waiting for host to start the game...
                    </div>
                ) : null}

                {/* Inventory View */}
                {me && (
                    <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '16px', marginBottom: '1rem' }}>
                        <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Package size={18} /> Resources</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                            {Object.entries(me.resources).map(([res, count]) => (
                                <div key={res} style={{
                                    background: `var(--res-${res})`,
                                    borderRadius: '8px',
                                    padding: '1rem 0.5rem',
                                    textAlign: 'center',
                                    color: 'white',
                                    textShadow: '0 1px 2px rgba(0,0,0,0.5)',
                                    boxShadow: 'inset 0 0 10px rgba(0,0,0,0.2)'
                                }}>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{count}</div>
                                    <div style={{ fontSize: '0.75rem', textTransform: 'capitalize' }}>{res}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}
