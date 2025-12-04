import { render, screen } from '@testing-library/react';
import SummaryResults from './SummaryResults';

describe('SummaryResults Component', () => {
  test('displays correct word count and formatted time', () => {
    const words = ['CAT', 'DOG', 'BIRD'];
    const totalTime = 125; // 2 minutes 5 seconds
    
    render(<SummaryResults words={words} totalTime={totalTime} />);
    
    expect(screen.getByText(/3/)).toBeInTheDocument(); // word count
    expect(screen.getByText(/2:05/)).toBeInTheDocument(); // formatted time
  });

  test('formats time correctly with padding', () => {
    const words = ['CAT'];
    const totalTime = 65; // 1 minute 5 seconds
    
    render(<SummaryResults words={words} totalTime={totalTime} />);
    
    expect(screen.getByText(/1:05/)).toBeInTheDocument();
  });
});