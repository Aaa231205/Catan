import React from 'react';

const HEX_SIZE = 50;
const HEX_WIDTH = Math.sqrt(3) * HEX_SIZE;
const HEX_HEIGHT = 2 * HEX_SIZE;

const resourceColors = {
    wood: 'var(--res-wood)',
    brick: 'var(--res-brick)',
    sheep: 'var(--res-sheep)',
    wheat: 'var(--res-wheat)',
    ore: 'var(--res-ore)',
    desert: 'var(--res-desert)'
};

// Points for a flat-topped hexagon centered at 0,0
const hexPoints = [
    [HEX_SIZE, 0],
    [HEX_SIZE / 2, HEX_WIDTH / 2],
    [-HEX_SIZE / 2, HEX_WIDTH / 2],
    [-HEX_SIZE, 0],
    [-HEX_SIZE / 2, -HEX_WIDTH / 2],
    [HEX_SIZE / 2, -HEX_WIDTH / 2]
].map(p => p.join(',')).join(' ');

export default function HexBoard({ board }) {
    if (!board || !board.hexes) return null;

    // Axial coordinate to pixel conversion (flat topped)
    const qToX = (q, r) => HEX_SIZE * 3 / 2 * q;
    const rToY = (q, r) => HEX_SIZE * Math.sqrt(3) * (r + q / 2);

    // Center the board
    const offsetX = 400;
    const offsetY = 300;

    return (
        <svg width="800" height="600" viewBox="0 0 800 600" style={{ filter: 'drop-shadow(0 10px 15px rgba(0,0,0,0.5))' }}>
            <defs>
                {Object.entries(resourceColors).map(([res, color]) => (
                    <filter id={`glow-${res}`} key={res}>
                        <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                        <feMerge>
                            <feMergeNode in="coloredBlur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                ))}
            </defs>

            {/* Draw Hexes */}
            <g stroke="#1e293b" strokeWidth="2">
                {board.hexes.map((hex, i) => {
                    const x = offsetX + qToX(hex.q, hex.r);
                    const y = offsetY + rToY(hex.q, hex.r);

                    return (
                        <g key={`hex-${i}`} transform={`translate(${x}, ${y})`}>
                            <polygon
                                points={hexPoints}
                                fill={resourceColors[hex.type]}
                                style={{ transition: 'fill 0.3s ease' }}
                            />

                            {/* Number Token */}
                            {hex.number && (
                                <g>
                                    <circle cx="0" cy="0" r="15" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1" />
                                    <text
                                        x="0" y="5"
                                        textAnchor="middle"
                                        fill={hex.number === 6 || hex.number === 8 ? '#dc2626' : '#0f172a'}
                                        fontSize="18"
                                        fontWeight="bold"
                                        style={{ userSelect: 'none' }}
                                    >
                                        {hex.number}
                                    </text>
                                    <text x="0" y="12" textAnchor="middle" fill={hex.number === 6 || hex.number === 8 ? '#dc2626' : '#0f172a'} fontSize="10">
                                        {'.'.repeat(Math.min(5, 6 - Math.abs(7 - hex.number)))}
                                    </text>
                                </g>
                            )}

                            {/* Robber */}
                            {hex.hasRobber && (
                                <circle cx="0" cy="0" r="10" fill="#1e293b" />
                            )}
                        </g>
                    );
                })}
            </g>

            {/* Draw Roads and Settlements (Placeholders for now, relying on edges/nodes) */}
            <g>
                {/* We would map over board.roads and board.settlements here */}
            </g>
        </svg>
    );
}
