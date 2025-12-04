import React from 'react';

function SummaryResults({ words, totalTime}) {
  
  // Convert total time (in seconds) to minutes and seconds
  const minutes = Math.floor(totalTime / 60);
  const seconds = Math.floor(totalTime % 60);
  
  // Format as MM:SS
  const formattedTime = `${minutes}:${seconds.toString().padStart(2, '0')}`;

  return (
    <div className="Summary-results-list">
      <h2>SUMMARY</h2>
     
      <div>
        <li key="12">Total Words Found: {words.length}</li>
      </div>
      
      <div>
        <li key="15">Total Time: {formattedTime}</li>
      </div>    
    </div>
  );
}

export default SummaryResults;
