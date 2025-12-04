import { render, screen } from '@testing-library/react';
import FoundSolutions from './FoundSolutions';

describe('FoundSolutions Component', () => {
  test('renders header and words', () => {
    const words = ['CAT', 'DOG', 'BIRD'];
    render(<FoundSolutions headerText="Found Words" words={words} />);
    
    // Use partial text match since header includes count
    expect(screen.getByText(/Found Words/)).toBeInTheDocument();
    expect(screen.getByText('CAT')).toBeInTheDocument();
    expect(screen.getByText('DOG')).toBeInTheDocument();
    expect(screen.getByText('BIRD')).toBeInTheDocument();
  });

  test('does not render header when no words', () => {
    const { container } = render(<FoundSolutions headerText="Found Words" words={[]} />);
    expect(container.querySelector('h4')).not.toBeInTheDocument();
  });

  test('displays correct word count', () => {
    const words = ['CAT', 'DOG'];
    render(<FoundSolutions headerText="Found Words" words={words} />);
    expect(screen.getByText(/2/)).toBeInTheDocument();
  });
});