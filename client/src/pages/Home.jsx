import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Monitor, Smartphone, Play } from 'lucide-react';

export default function Home() {
    const navigate = useNavigate();
    const [playerName, setPlayerName] = useState('');

    return (
        <div className="home-container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--bg-primary)' }}>
            <div className="glass-panel animate-fade-in" style={{ padding: '3rem', maxWidth: '400px', width: '90%', textAlign: 'center' }}>
                <h1 style={{ marginBottom: '2rem', fontSize: '2.5rem', color: 'var(--accent)' }}>Catan</h1>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div>
                        <h3 style={{ marginBottom: '1rem', color: 'var(--text-muted)' }}>Host a Game</h3>
                        <button className="btn" style={{ width: '100%' }} onClick={() => navigate('/board')}>
                            <Monitor size={20} /> Open Board View
                        </button>
                    </div>

                    <div style={{ padding: '1.5rem 0', borderTop: '1px solid var(--glass-border)', borderBottom: '1px solid var(--glass-border)' }}>
                        <h3 style={{ marginBottom: '1rem', color: 'var(--text-muted)' }}>Join a Game</h3>
                        <input
                            type="text"
                            className="input-field"
                            placeholder="Your Name"
                            value={playerName}
                            onChange={(e) => setPlayerName(e.target.value)}
                            style={{ marginBottom: '1rem' }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && playerName.trim()) {
                                    navigate(`/player?name=${encodeURIComponent(playerName.trim())}`);
                                }
                            }}
                        />
                        <button
                            className="btn"
                            style={{ width: '100%', backgroundColor: playerName.trim() ? 'var(--res-wood)' : 'var(--bg-secondary)' }}
                            disabled={!playerName.trim()}
                            onClick={() => navigate(`/player?name=${encodeURIComponent(playerName.trim())}`)}
                        >
                            <Smartphone size={20} /> Join as Player
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
