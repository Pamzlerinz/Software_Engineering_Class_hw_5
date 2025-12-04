import { render, screen } from '@testing-library/react';
import Board from './Board';

describe('Board Component', () => {
  test('renders board with grid', () => {
    const mockGrid = [
      ['A', 'B', 'C'],
      ['D', 'E', 'F'],
      ['G', 'H', 'I']
    ];
    
    render(<Board board={mockGrid} />);
    
    // Check if letters are rendered
    expect(screen.getByText('A')).toBeInTheDocument();
    expect(screen.getByText('E')).toBeInTheDocument();
    expect(screen.getByText('I')).toBeInTheDocument();
  });

  test('renders board container', () => {
    const mockGrid = [['A']];
    const { container } = render(<Board board={mockGrid} />);
    // Check for Material-UI Grid component
    expect(container.querySelector('[class*="MuiGrid"]')).toBeInTheDocument();
  });

  test('renders correct number of tiles', () => {
    const mockGrid = [
      ['A', 'B'],
      ['C', 'D']
    ];
    const { container } = render(<Board board={mockGrid} />);
    const tiles = container.querySelectorAll('[class*="MuiPaper"]');
    expect(tiles.length).toBe(4); // 2x2 grid = 4 tiles
  });
});