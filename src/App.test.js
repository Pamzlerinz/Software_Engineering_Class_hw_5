import { render, screen } from '@testing-library/react';
import App from './App';

test('renders sign in button when not authenticated', () => {
  render(<App />);
  const signInButton = screen.getByRole('button', { name: /Sign in with Google/i });
  expect(signInButton).toBeInTheDocument();
});

test('renders welcome message for non-authenticated users', () => {
  render(<App />);
  const welcomeText = screen.getByText(/Sign in to play challenges and compete/i);
  expect(welcomeText).toBeInTheDocument();
});

test('renders logo', () => {
  render(<App />);
  const logo = screen.getByAltText(/Bison Boggle Logo/i);
  expect(logo).toBeInTheDocument();
});