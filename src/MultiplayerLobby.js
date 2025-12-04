import React, { useState, useEffect } from 'react';
import { db } from './firebase';
import Button from '@material-ui/core/Button';
import TextField from '@material-ui/core/TextField';
import Dialog from '@material-ui/core/Dialog';
import DialogTitle from '@material-ui/core/DialogTitle';
import DialogContent from '@material-ui/core/DialogContent';
import DialogActions from '@material-ui/core/DialogActions';
import List from '@material-ui/core/List';
import ListItem from '@material-ui/core/ListItem';
import ListItemText from '@material-ui/core/ListItemText';
import { collection, doc, setDoc, getDoc, onSnapshot, updateDoc, getDocs } from 'firebase/firestore';


function MultiplayerLobby({ user, onStartMultiplayerGame }) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState(null); // 'create' or 'join'
  const [roomCode, setRoomCode] = useState('');
  const [currentRoom, setCurrentRoom] = useState(null);
  const [players, setPlayers] = useState([]);
  const [selectedChallenge, setSelectedChallenge] = useState(null);
  const [challenges, setChallenges] = useState([]);

  useEffect(() => {
    if (open && mode === 'create') {
      fetchChallenges();
    }
  }, [open, mode]);

  // Listen to room updates
	// eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (currentRoom) {
      const roomRef = doc(db, 'rooms', currentRoom.code);
      const unsubscribe = onSnapshot(roomRef, (doc) => {
        if (doc.exists()) {
          const roomData = doc.data();
          setPlayers(Object.entries(roomData.players || {}).map(([id, data]) => ({
            id,
            ...data
          })));

          // If game started, trigger game start
          if (roomData.gameStarted && !currentRoom.gameStarted) {
            onStartMultiplayerGame(roomData, currentRoom.code);
          }
        }
      });

      return () => unsubscribe();
    }
  }, [currentRoom]);

  const fetchChallenges = async () => {
    const querySnapshot = await getDocs(collection(db, 'challenges'));
    const challengeList = [];
    querySnapshot.forEach((doc) => {
      challengeList.push({ id: doc.id, ...doc.data() });
    });
    setChallenges(challengeList);
  };

  const generateRoomCode = () => {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  };

  const createRoom = async () => {
    if (!selectedChallenge) {
      alert('Please select a challenge first!');
      return;
    }

    const code = generateRoomCode();
    const roomRef = doc(db, 'rooms', code);

    const roomData = {
      challengeId: selectedChallenge.id,
      challengeName: selectedChallenge.name,
      hostId: user.uid,
      createdAt: new Date().toISOString(),
      gameStarted: false,
      gameEnded: false,
      duration: 180, // 3 minutes
      players: {
        [user.uid]: {
          name: user.displayName,
          score: 0,
          wordsFound: []
        }
      }
    };

    await setDoc(roomRef, roomData);
    setCurrentRoom({ code, ...roomData });
    setMode('waiting');
  };

  const joinRoom = async () => {
    if (!roomCode.trim()) {
      alert('Please enter a room code!');
      return;
    }

    const roomRef = doc(db, 'rooms', roomCode.toUpperCase());
    const roomSnap = await getDoc(roomRef);

    if (!roomSnap.exists()) {
      alert('Room not found!');
      return;
    }

    const roomData = roomSnap.data();

    if (roomData.gameStarted) {
      alert('Game already started!');
      return;
    }

    // Add player to room
    await updateDoc(roomRef, {
      [`players.${user.uid}`]: {
        name: user.displayName,
        score: 0,
        wordsFound: []
      }
    });

    setCurrentRoom({ code: roomCode.toUpperCase(), ...roomData });
    setMode('waiting');
  };

  const startGame = async () => {
    if (currentRoom.hostId !== user.uid) {
      alert('Only the host can start the game!');
      return;
    }

    const roomRef = doc(db, 'rooms', currentRoom.code);
    await updateDoc(roomRef, {
      gameStarted: true,
      startTime: new Date().toISOString()
    });
  };

  const leaveRoom = () => {
    setCurrentRoom(null);
    setMode(null);
    setOpen(false);
  };

  if (mode === 'waiting' && currentRoom) {
    return (
      <Dialog open={true} maxWidth="sm" fullWidth>
        <DialogTitle>
          Multiplayer Lobby - Room: {currentRoom.code}
        </DialogTitle>
        <DialogContent>
          <p><strong>Challenge:</strong> {currentRoom.challengeName}</p>
          <p><strong>Players in lobby:</strong></p>
          <List>
            {players.map((player) => (
              <ListItem key={player.id}>
                <ListItemText
                  primary={player.name + (player.id === currentRoom.hostId ? ' (Host)' : '')}
                />
              </ListItem>
            ))}
          </List>
          {currentRoom.hostId === user.uid && (
            <p style={{ color: '#666', fontSize: '14px' }}>
              Share room code <strong>{currentRoom.code}</strong> with friends!
            </p>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={leaveRoom}>Leave Room</Button>
          {currentRoom.hostId === user.uid && (
            <Button onClick={startGame} color="primary" variant="contained">
              Start Game
            </Button>
          )}
        </DialogActions>
      </Dialog>
    );
  }

  return (
    <>
      <Button
        variant="contained"
        style={{ margin: '10px', backgroundColor: '#9C27B0', color: 'white' }}
        onClick={() => {
          setOpen(true);
          setMode(null);
        }}
      >
        🎮 Multiplayer Mode
      </Button>

      <Dialog open={open && !currentRoom} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Multiplayer Mode</DialogTitle>
        <DialogContent>
          {!mode && (
            <div style={{ textAlign: 'center', padding: '20px' }}>
              <Button
                variant="contained"
                color="primary"
                onClick={() => setMode('create')}
                style={{ margin: '10px', width: '200px' }}
              >
                Create Room
              </Button>
              <br />
              <Button
                variant="contained"
                color="secondary"
                onClick={() => setMode('join')}
                style={{ margin: '10px', width: '200px' }}
              >
                Join Room
              </Button>
            </div>
          )}

          {mode === 'create' && (
            <div>
              <p>Select a challenge for multiplayer:</p>
              <List>
                {challenges.map((challenge) => (
                  <ListItem
                    button
                    key={challenge.id}
                    selected={selectedChallenge?.id === challenge.id}
                    onClick={() => setSelectedChallenge(challenge)}
                  >
                    <ListItemText primary={challenge.name} />
                  </ListItem>
                ))}
              </List>
            </div>
          )}

          {mode === 'join' && (
            <div style={{ padding: '20px' }}>
              <TextField
                label="Enter Room Code"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                variant="outlined"
                fullWidth
                inputProps={{ style: { textTransform: 'uppercase' } }}
              />
            </div>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setOpen(false); setMode(null); }}>Cancel</Button>
          {mode === 'create' && (
            <Button onClick={createRoom} color="primary" disabled={!selectedChallenge}>
              Create
            </Button>
          )}
          {mode === 'join' && (
            <Button onClick={joinRoom} color="primary">
              Join
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </>
  );
}

export default MultiplayerLobby;