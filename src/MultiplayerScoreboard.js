import React, { useEffect, useState } from 'react';
import { db } from './firebase';
import { doc, onSnapshot } from 'firebase/firestore';

function MultiplayerScoreboard({ roomCode }) {
  const [players, setPlayers] = useState([]);

  useEffect(() => {
    if (!roomCode) return;

    const roomRef = doc(db, 'rooms', roomCode);
    const unsubscribe = onSnapshot(roomRef, (doc) => {
      if (doc.exists()) {
        const roomData = doc.data();
        const playerList = Object.entries(roomData.players || {})
          .map(([id, data]) => ({ id, ...data }))
          .sort((a, b) => b.score - a.score); // Sort by score
        setPlayers(playerList);
      }
    });

    return () => unsubscribe();
  }, [roomCode]);

  return (
    <div style={{
      position: 'fixed',
      top: '100px',
      right: '20px',
      backgroundColor: 'white',
      padding: '15px',
      borderRadius: '10px',
      boxShadow: '0 4px 8px rgba(0,0,0,0.2)',
      minWidth: '200px'
    }}>
      <h3 style={{ margin: '0 0 10px 0' }}>🏆 Live Scoreboard</h3>
      <ol style={{ paddingLeft: '20px', margin: 0 }}>
        {players.map((player, index) => (
          <li key={player.id} style={{
            padding: '5px 0',
            fontWeight: index === 0 ? 'bold' : 'normal',
            color: index === 0 ? '#FFD700' : 'inherit'
          }}>
            {player.name}: {player.score} words
          </li>
        ))}
      </ol>
    </div>
  );
}

export default MultiplayerScoreboard;