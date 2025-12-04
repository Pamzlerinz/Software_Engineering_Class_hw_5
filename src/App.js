import React, { useState, useEffect } from 'react';
import { GAME_STATE } from './GameState.js';
import Board from './Board.js';
import GuessInput from './GuessInput.js';
import FoundSolutions from './FoundSolutions.js';
import SummaryResults from './SummaryResults.js';
import ToggleGameState from './ToggleGameState.js';
import LoadChallenge from './LoadChallenge.js';
import Login from './Login.js';
import DarkModeToggle from './DarkModeToggle';
import MultiplayerLobby from './MultiplayerLobby';
import MultiplayerScoreboard from './MultiplayerScoreboard';
import { auth, db } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, addDoc, doc, updateDoc, getDoc } from 'firebase/firestore';
import logo from './logo.svg';
import './App.css';

function App() {
  const [allSolutions, setAllSolutions] = useState([]);
  const [foundSolutions, setFoundSolutions] = useState([]);
  const [gameState, setGameState] = useState(GAME_STATE.BEFORE);
  const [grid, setGrid] = useState([]);
  const [totalTime, setTotalTime] = useState(0);
  const [size, setSize] = useState(3);
  const [game, setGame] = useState({});
  const [user, setUser] = useState(null);
  const [currentChallenge, setCurrentChallenge] = useState(null);
  const [isChallenge, setIsChallenge] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [isMultiplayer, setIsMultiplayer] = useState(false);
  const [multiplayerRoomCode, setMultiplayerRoomCode] = useState(null);

  // Check auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUser(user);
        console.log('User signed in:', user.displayName);
      } else {
        setUser(null);
        console.log('No user signed in');
      }
    });
    
    return unsubscribe;
  }, []);

  // Function to add challenges to Firebase (run once)
  const addChallenges = async () => {
    const challenges = [
      {
        name: "Easy Challenge",
        size: 4,
        grid: JSON.stringify([
          ["A","B","C","D"],
          ["E","F","G","H"],
          ["I","J","K","L"],
          ["M","N","O","P"]
        ]),
        highScore: 0,
        highScoreUser: ""
      },
      {
        name: "Medium Challenge",
        size: 4,
        grid: JSON.stringify([
          ["T","R","I","E"],
          ["H","A","N","D"],
          ["O","U","S","E"],
          ["M","O","T","H"]
        ]),
        highScore: 0,
        highScoreUser: ""
      },
      {
        name: "Hard Challenge",
        size: 5,
        grid: JSON.stringify([
          ["S","T","A","R","T"],
          ["H","O","U","S","E"],
          ["P","L","A","N","T"],
          ["W","O","R","L","D"],
          ["F","I","R","E","S"]
        ]),
        highScore: 0,
        highScoreUser: ""
      }
    ];

    for (const challenge of challenges) {
      try {
        await addDoc(collection(db, 'challenges'), challenge);
        console.log('Added challenge:', challenge.name);
      } catch (error) {
        console.error('Error adding challenge:', error);
      }
    }
    alert('All challenges added to Firebase!');
  };

  // Handle starting multiplayer game
  const handleStartMultiplayerGame = async (roomData, roomCode) => {
    setIsMultiplayer(true);
    setMultiplayerRoomCode(roomCode);
    
    // Load the challenge
    const challengeRef = doc(db, 'challenges', roomData.challengeId);
    const challengeSnap = await getDoc(challengeRef);
    
    if (challengeSnap.exists()) {
      const challenge = { id: challengeSnap.id, ...challengeSnap.data() };
      await handleLoadChallenge(challenge);
    }
  };

  // Handle loading a challenge
  const handleLoadChallenge = async (challenge) => {
    console.log('Loading challenge:', challenge);
    setCurrentChallenge(challenge);
    
    // Parse grid from string
    const parsedGrid = JSON.parse(challenge.grid);
    setGrid(parsedGrid);
    
    setSize(challenge.size);
    setIsChallenge(true);
    setGameState(GAME_STATE.IN_PROGRESS);
    
    // Get solutions from Django for this specific grid
    try {
      const url = "https://smartexodus-bisonalmond-8000.codio.io/api/game/create/" + challenge.size;
      const response = await fetch(url);
      const data = await response.json();
      const tmpAllSolutions = Convert(data.foundwords);
      setAllSolutions(tmpAllSolutions);
      setFoundSolutions([]);
    } catch (error) {
      console.error('Error getting solutions:', error);
      setAllSolutions([]);
      setFoundSolutions([]);
    }
  };

  // Convert a string into an array of tokens that are strings
  const Convert = (s) => {
    s = s.replace(/'/g, '');
    s = s.replace('[', '');
    s = s.replace(']', '');
    const tokens = s.split(",")
      .map(token => token.trim())
      .filter(token => token !== '');
    return tokens;
  }

  // useEffect will trigger when gameState or size changes
  // Fetch a new game from Django backend (only for random games, not challenges)
  useEffect(() => {
    if (gameState === GAME_STATE.IN_PROGRESS && !isChallenge) {
      const url = "https://smartexodus-bisonalmond-8000.codio.io/api/game/create/" + size;
      fetch(url)
        .then((response) => response.json())
        .then((data) => {
          setGame(data);
          const s = data.grid.replace(/'/g, '"');
          setGrid(JSON.parse(s));
          setFoundSolutions([]);
        })
        .catch((err) => {
          console.log(err.message);
        });
    }
  }, [gameState, size, isChallenge]);

  // useEffect will trigger when grid or game.foundwords are updated
  useEffect(() => {
    if (typeof game.foundwords !== "undefined" && !isChallenge) {
      let tmpAllSolutions = Convert(game.foundwords);
      setAllSolutions(tmpAllSolutions);
    }
  }, [grid, game.foundwords, isChallenge]);

  // Update high score when challenge game ends
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (gameState === GAME_STATE.ENDED && isChallenge && user && currentChallenge) {
      const score = foundSolutions.length;
      
      // Don't update high scores for multiplayer games (handled separately)
      if (!isMultiplayer) {
        if (score >= currentChallenge.highScore) {
          updateHighScore(currentChallenge.id, score, user.displayName);
        } else {
          alert(`Good try! You found ${score} words. High score is ${currentChallenge.highScore} by ${currentChallenge.highScoreUser}.`);
        }
      }
      
      setIsChallenge(false);
      setIsMultiplayer(false);
      setMultiplayerRoomCode(null);
    }
  }, [gameState, isChallenge, user, currentChallenge, foundSolutions.length]);

  const updateHighScore = async (challengeId, score, userName) => {
    try {
      const challengeRef = doc(db, 'challenges', challengeId);
      const previousHighScore = currentChallenge.highScore;
      const previousHolder = currentChallenge.highScoreUser;
      
      await updateDoc(challengeRef, {
        highScore: score,
        highScoreUser: userName
      });
      
      console.log('New high score!', score);
      
      // Display rank change message
      if (previousHighScore === 0) {
        alert(`🎉 Congratulations! You're the FIRST to complete this challenge with ${score} words!`);
      } else if (score > previousHighScore) {
        alert(`🏆 NEW HIGH SCORE! You beat ${previousHolder}'s score of ${previousHighScore} with ${score} words!`);
      } else if (score === previousHighScore) {
        alert(`🤝 You tied ${previousHolder}'s high score of ${score} words!`);
      }
    } catch (error) {
      console.error('Error updating high score:', error);
    }
  };

  function correctAnswerFound(answer) {
    console.log("New correct answer:" + answer);
    const newFoundSolutions = [...foundSolutions, answer];
    setFoundSolutions(newFoundSolutions);
    
    // Update multiplayer room if in multiplayer mode
    if (isMultiplayer && multiplayerRoomCode && user) {
      const roomRef = doc(db, 'rooms', multiplayerRoomCode);
      updateDoc(roomRef, {
        [`players.${user.uid}.score`]: newFoundSolutions.length,
        [`players.${user.uid}.wordsFound`]: newFoundSolutions
      }).catch(error => {
        console.error('Error updating multiplayer score:', error);
      });
    }
  }

  const missedWords = allSolutions ? allSolutions.filter(word => !foundSolutions.includes(word)) : [];

  return (
    <div className={`App ${darkMode ? 'dark-mode' : ''}`}>
      <DarkModeToggle darkMode={darkMode} setDarkMode={setDarkMode} />
      
      <img src={logo} width="25%" height="25%" className="logo" alt="Bison Boggle Logo" />
      
      {/* Login section - always visible at top */}
      <Login user={user} setUser={setUser} />
      
      {/* Temporary button to add challenges - REMOVE AFTER CLICKING ONCE */}
      {user && (
        <button 
          onClick={addChallenges} 
          style={{
            margin: '10px', 
            padding: '10px 20px', 
            backgroundColor: '#FF9800', 
            color: 'white', 
            border: 'none', 
            borderRadius: '5px', 
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          Add Challenges to Firebase (Click Once)
        </button>
      )}
      
      {/* Only show game controls if user is logged in */}
      {user ? (
        <>    
          <ToggleGameState 
            gameState={gameState}
            setGameState={(state) => setGameState(state)} 
            setSize={(state) => setSize(state)}
            setTotalTime={(state) => setTotalTime(state)}
          />

          {/* Load Challenge and Multiplayer buttons - show in BEFORE and ENDED states */}
          {(gameState === GAME_STATE.BEFORE || gameState === GAME_STATE.ENDED) && (
            <div style={{ textAlign: 'center', margin: '20px' }}>
              <LoadChallenge onLoadChallenge={handleLoadChallenge} />
              <MultiplayerLobby 
                user={user} 
                onStartMultiplayerGame={handleStartMultiplayerGame}
              />
            </div>
          )}

          {gameState === GAME_STATE.IN_PROGRESS && (
            <div>
              {/* Show multiplayer scoreboard if in multiplayer mode */}
              {isMultiplayer && <MultiplayerScoreboard roomCode={multiplayerRoomCode} />}
              
              {isChallenge && (
                <div style={{ textAlign: 'center', padding: '10px', backgroundColor: '#FFF3E0', margin: '10px', borderRadius: '5px' }}>
                  <strong>🏆 Challenge Mode: {currentChallenge?.name}</strong>
                  {isMultiplayer && <span> | 🎮 Multiplayer Room: {multiplayerRoomCode}</span>}
                </div>
              )}
              <Board board={grid} />
              <GuessInput 
                allSolutions={allSolutions}
                foundSolutions={foundSolutions}
                correctAnswerCallback={(answer) => correctAnswerFound(answer)}
              />
              <FoundSolutions headerText="Solutions you've found" words={foundSolutions} />
            </div>
          )}

          {gameState === GAME_STATE.ENDED && (
            <div>
              <Board board={grid} />
              <SummaryResults words={foundSolutions} totalTime={totalTime} />
              <FoundSolutions headerText="Solutions you've found" words={foundSolutions} />
              <FoundSolutions headerText="Missed Words:" words={missedWords} />
            </div>
          )}
        </>
      ) : (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <h2>Please sign in with Google to play Boggle!</h2>
          <p>Sign in to play challenges and compete on the leaderboard! 🎮</p>
        </div>
      )}
    </div>
  );
}

export default App;