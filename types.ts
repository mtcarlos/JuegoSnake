export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
export type Position = { x: number; y: number };
export type GameState = 'IDLE' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export type Theme = 'light' | 'dark' | 'retro';
export type SnakeColor = 'green' | 'blue' | 'purple' | 'orange';
export type Difficulty = 'easy' | 'normal' | 'hard';

export type Settings = {
  theme: Theme;
  snakeColor: SnakeColor;
  difficulty: Difficulty;
  sound: boolean;
};

export const GRID_SIZE = 20;

export const DIFFICULTY_SETTINGS = {
  easy: { start: 200, min: 100, inc: 2 },
  normal: { start: 150, min: 60, inc: 4 },
  hard: { start: 100, min: 40, inc: 6 },
};