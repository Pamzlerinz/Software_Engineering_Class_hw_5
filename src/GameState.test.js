import { GAME_STATE } from './GameState';

describe('GameState', () => {
  test('should have BEFORE state', () => {
    expect(GAME_STATE.BEFORE).toBe('BEFORE');
  });

  test('should have IN_PROGRESS state', () => {
    expect(GAME_STATE.IN_PROGRESS).toBe('IN_PROGRESS');
  });

  test('should have ENDED state', () => {
    expect(GAME_STATE.ENDED).toBe('ENDED');
  });
});