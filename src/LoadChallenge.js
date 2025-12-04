import React, { useState, useEffect } from 'react';
import { db } from './firebase';
import { collection, getDocs } from 'firebase/firestore';
import Button from '@material-ui/core/Button';
import Dialog from '@material-ui/core/Dialog';
import DialogTitle from '@material-ui/core/DialogTitle';
import DialogContent from '@material-ui/core/DialogContent';
import List from '@material-ui/core/List';
import ListItem from '@material-ui/core/ListItem';
import ListItemText from '@material-ui/core/ListItemText';

function LoadChallenge({ onLoadChallenge }) {
  const [challenges, setChallenges] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    fetchChallenges();
  }, []);

  const fetchChallenges = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'challenges'));
      const challengeList = [];
      querySnapshot.forEach((doc) => {
        challengeList.push({ id: doc.id, ...doc.data() });
      });
      setChallenges(challengeList);
      console.log('Loaded challenges:', challengeList);
    } catch (error) {
      console.error('Error fetching challenges:', error);
    }
  };

  const handleOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleSelectChallenge = (challenge) => {
    onLoadChallenge(challenge);
    handleClose();
  };

  return (
    <div className="load-challenge">
      <Button 
        variant="contained" 
        color="secondary" 
        onClick={handleOpen}
        style={{ margin: '10px' }}
      >
        Load Challenge
      </Button>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>Select a Challenge</DialogTitle>
        <DialogContent>
          <List>
            {challenges.map((challenge) => (
              <ListItem 
                button 
                key={challenge.id}
                onClick={() => handleSelectChallenge(challenge)}
              >
                <ListItemText
                  primary={challenge.name}
                  secondary={`High Score: ${challenge.highScore} by ${challenge.highScoreUser || 'No one yet'}`}
                />
              </ListItem>
            ))}
          </List>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default LoadChallenge;