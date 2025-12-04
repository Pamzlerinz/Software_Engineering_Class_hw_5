import React from 'react';
import { auth, googleProvider } from './firebase';
import { signInWithPopup, signOut } from 'firebase/auth';
import Button from '@material-ui/core/Button';

function Login({ user, setUser }) {

  const signInWithGoogle = async () => {
    console.log('Sign in button clicked!');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      setUser(result.user);
      console.log('Signed in:', result.user.displayName);
    } catch (error) {
      if (error.code === 'auth/popup-closed-by-user') {
        alert('Sign-in popup was closed. Please try again and allow the popup.');
      } else if (error.code === 'auth/popup-blocked') {
        alert('Popup was blocked by your browser. Please allow popups for this site.');
      } else {
        console.error('Error signing in:', error);
        alert('Error: ' + error.message);
      }
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setUser(null);
      console.log('Signed out');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  if (!user) {
    return (
      <div style={{ textAlign: 'center', padding: '20px' }}>
        <Button 
          variant="contained" 
          color="primary" 
          onClick={signInWithGoogle}
          style={{ margin: '10px' }}
        >
          Sign in with Google
        </Button>
        <p style={{ fontSize: '12px', color: '#666' }}>
          Note: Please allow popups if prompted by your browser
        </p>
      </div>
    );
  }

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center',
      padding: '10px 20px',
      backgroundColor: '#f5f5f5',
      borderRadius: '5px',
      margin: '10px'
    }}>
      <span>Welcome, {user.displayName}!</span>
      <Button onClick={handleSignOut} variant="outlined" size="small">
        Sign Out
      </Button>
    </div>
  );
}

export default Login;