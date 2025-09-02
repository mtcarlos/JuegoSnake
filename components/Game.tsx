import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Direction, Position, GameState, GRID_SIZE, Settings, Theme, SnakeColor, Difficulty, DIFFICULTY_SETTINGS } from '../types';

// Type declaration for Framer Motion from CDN
declare global {
  interface Window {
    framer: any;
  }
}

// --- ICONS ---
const FoodIcon: React.FC = () => ( <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-full h-full text-white"><path fillRule="evenodd" d="M12.963 2.286a.75.75 0 00-1.071 1.052A9.75 9.75 0 0118 15.75a.75.75 0 001.5 0 11.25 11.25 0 00-6.537-10.412zM15.75 18a.75.75 0 000-1.5h-3.528A7.5 7.5 0 0015 7.5a.75.75 0 00-1.5 0 6 6 0 01-6 6H4.5a.75.75 0 000 1.5h4.528a7.5 7.5 0 00-2.8 5.442.75.75 0 001.472.288 6 6 0 012.55-4.472H15.75z" clipRule="evenodd" /></svg>);
const PauseIcon: React.FC<{className?: string}> = ({className}) => ( <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path fillRule="evenodd" d="M6.75 5.25a.75.75 0 01.75.75v12a.75.75 0 01-1.5 0V6a.75.75 0 01.75-.75zm9 0a.75.75 0 01.75.75v12a.75.75 0 01-1.5 0V6a.75.75 0 01.75-.75z" clipRule="evenodd" /></svg>);
const PlayIcon: React.FC<{className?: string}> = ({className}) => ( <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path fillRule="evenodd" d="M4.5 5.653c0-1.426 1.529-2.33 2.779-1.643l11.54 6.647c1.295.742 1.295 2.545 0 3.286L7.279 20.99c-1.25.717-2.779-.217-2.779-1.643V5.653z" clipRule="evenodd" /></svg>);
const SettingsIcon: React.FC<{className?: string}> = ({className}) => ( <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path fillRule="evenodd" d="M11.078 2.25c-.917 0-1.699.663-1.85 1.567L9.05 5.85C8.56 6.035 8.1 6.276 7.67 6.564l-2.43-1.157a1.875 1.875 0 00-2.282.818l-1.5 2.598a1.875 1.875 0 00.423 2.573l1.878 1.528c-.013.26-.022.523-.022.787s.009.527.022.787l-1.878 1.528a1.875 1.875 0 00-.423 2.573l1.5 2.598a1.875 1.875 0 002.282.818l2.43-1.157c.43.288.89.53 1.38.715l.178 2.034a1.875 1.875 0 001.85 1.567h3a1.875 1.875 0 001.85-1.567l.178-2.034c.49-.185.95-.426 1.38-.715l2.43 1.157a1.875 1.875 0 002.282-.818l1.5-2.598a1.875 1.875 0 00-.423-2.573l-1.878-1.528c.013-.26.022-.523.022-.787s-.009-.527-.022-.787l1.878-1.528a1.875 1.875 0 00.423-2.573l-1.5-2.598a1.875 1.875 0 00-2.282-.818l-2.43 1.157c-.43-.288-.89-.53-1.38-.715l-.178-2.034A1.875 1.875 0 0014.078 2.25h-3zM12 15.75a3.75 3.75 0 100-7.5 3.75 3.75 0 000 7.5z" clipRule="evenodd" /></svg>);
const CloseIcon: React.FC<{className?: string}> = ({className}) => ( <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path fillRule="evenodd" d="M5.47 5.47a.75.75 0 011.06 0L12 10.94l5.47-5.47a.75.75 0 111.06 1.06L13.06 12l5.47 5.47a.75.75 0 11-1.06 1.06L12 13.06l-5.47 5.47a.75.75 0 01-1.06-1.06L10.94 12 5.47 6.53a.75.75 0 010-1.06z" clipRule="evenodd" /></svg>);
const SoundOnIcon: React.FC<{className?: string}> = ({className}) => ( <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 4.06c0-1.336-1.616-2.005-2.56-1.06l-4.5 4.5H4.508c-1.141 0-2.318.664-2.66 1.905A9.76 9.76 0 001.5 12c0 .898.121 1.768.348 2.595.341 1.24 1.518 1.905 2.66 1.905H6.44l4.5 4.5c.944.945 2.56.276 2.56-1.06V4.06zM18.584 12c0-1.857-.87-3.54-2.248-4.654a.75.75 0 00-1.186.891A3.743 3.743 0 0115.75 12c0 1.25-.6 2.368-1.516 3.033a.75.75 0 10.891 1.186A5.233 5.233 0 0018.584 12z" /><path d="M19.167 3.333a.75.75 0 10-1.333 1.333c2.422 2.422 3.667 5.68 3.667 9.333s-1.245 6.912-3.667 9.333a.75.75 0 101.333 1.333C23.016 20.984 24.667 16.66 24.667 12s-1.65-8.984-5.5-12.667z" /></svg>);
const SoundOffIcon: React.FC<{className?: string}> = ({className}) => ( <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 4.06c0-1.336-1.616-2.005-2.56-1.06l-4.5 4.5H4.508c-1.141 0-2.318.664-2.66 1.905A9.76 9.76 0 001.5 12c0 .898.121 1.768.348 2.595.341 1.24 1.518 1.905 2.66 1.905H6.44l4.5 4.5c.944.945 2.56.276 2.56-1.06V4.06zM16.28 12a1.712 1.712 0 01-.438 1.146l.934.933a3.213 3.213 0 00.04-4.23l-.935.934a1.712 1.712 0 01.399 1.217z" /><path d="M19.653 15.11a.75.75 0 01-1.061-1.06l-1.58-1.581a5.236 5.236 0 00-1.742-6.108l-1.58-1.581a.75.75 0 111.06-1.06l1.58 1.581a6.736 6.736 0 012.242 7.811l1.58 1.58a.75.75 0 01-1.06 1.061z" /></svg>);

// --- THEME AND COLOR CONSTANTS ---
const THEMES: Record<Theme, { bodyBg: string; gridBg: string; text: string; headerText: string; scoreText: string; foodBg: string; }> = {
  light: { bodyBg: 'bg-slate-50', gridBg: 'bg-slate-200/50', text: 'text-slate-800', headerText: 'text-slate-900', scoreText: 'text-blue-500', foodBg: 'bg-blue-500' },
  dark: { bodyBg: 'bg-gray-900', gridBg: 'bg-gray-800/50', text: 'text-slate-200', headerText: 'text-white', scoreText: 'text-blue-500', foodBg: 'bg-blue-500' },
  retro: { bodyBg: 'bg-[#C2C28E]', gridBg: 'bg-[#6A6A4F]', text: 'text-[#353528]', headerText: 'text-[#353528]', scoreText: 'text-[#353528]', foodBg: 'bg-[#353528]' },
};
const SNAKE_COLORS: Record<SnakeColor, { head: string; body: string; }> = {
  green: { head: 'bg-green-400', body: 'bg-green-500' },
  blue: { head: 'bg-blue-400', body: 'bg-blue-500' },
  purple: { head: 'bg-purple-400', body: 'bg-purple-500' },
  orange: { head: 'bg-orange-400', body: 'bg-orange-500' },
};
const DIFFICULTIES: Difficulty[] = ['easy', 'normal', 'hard'];

// --- HELPER FUNCTIONS ---
const generateInitialSnake = (): Position[] => [
  { x: Math.floor(GRID_SIZE / 2), y: Math.floor(GRID_SIZE / 2) },
  { x: Math.floor(GRID_SIZE / 2) - 1, y: Math.floor(GRID_SIZE / 2) },
  { x: Math.floor(GRID_SIZE / 2) - 2, y: Math.floor(GRID_SIZE / 2) },
];

const getDefaultSettings = (): Settings => {
  if (typeof window === 'undefined') {
    return { theme: 'dark', snakeColor: 'green', difficulty: 'normal', sound: true };
  }
  const savedSettings = localStorage.getItem('snakeSettings');
  if (savedSettings) {
    return { ...JSON.parse(savedSettings) };
  }
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  return {
    theme: prefersDark ? 'dark' : 'light',
    snakeColor: 'green',
    difficulty: 'normal',
    sound: true,
  };
};

// --- MAIN COMPONENT ---
const Game: React.FC = () => {
  // A more robust fallback for framer-motion from CDN to prevent crash on load
  const motionFallback = {
    div: (props: any) => <div {...props} />,
    button: (props: any) => <button {...props} />,
    h2: (props: any) => <h2 {...props} />,
    p: (props: any) => <p {...props} />,
  };
  const AnimatePresenceFallback = ({ children }: { children: React.ReactNode }) => <>{children}</>;
  const { motion, AnimatePresence } = window.framer || { motion: motionFallback, AnimatePresence: AnimatePresenceFallback };

  const [settings, setSettings] = useState<Settings>(getDefaultSettings);
  const [gameState, setGameState] = useState<GameState>('IDLE');
  const [snake, setSnake] = useState<Position[]>(generateInitialSnake);
  const [food, setFood] = useState<Position>({ x: 0, y: 0 });
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const [score, setScore] = useState<number>(0);
  const [tickRate, setTickRate] = useState<number>(DIFFICULTY_SETTINGS.normal.start);
  const [highScore, setHighScore] = useState<number>(() => typeof window !== 'undefined' ? parseInt(localStorage.getItem('snakeHighScore') || '0', 10) : 0);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const [cellSize, setCellSize] = useState(0);
  const gridRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<Position | null>(null);
  const directionRef = useRef<Direction>(direction);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // --- SOUND ---
  const playSound = (type: 'eat' | 'gameOver') => {
    if (!settings.sound) return;
    if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    const audioCtx = audioCtxRef.current;
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
    if (type === 'eat') {
      oscillator.type = 'square';
      oscillator.frequency.setValueAtTime(440, audioCtx.currentTime);
      oscillator.frequency.linearRampToValueAtTime(880, audioCtx.currentTime + 0.1);
      gainNode.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + 0.1);
    } else {
      oscillator.type = 'sawtooth';
      oscillator.frequency.setValueAtTime(220, audioCtx.currentTime);
      oscillator.frequency.linearRampToValueAtTime(110, audioCtx.currentTime + 0.3);
      gainNode.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + 0.3);
    }
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.3);
  };

  // --- GAME LOGIC ---
  const generateFoodPosition = useCallback((currentSnake: Position[]): Position => {
    let newFoodPosition: Position;
    do { newFoodPosition = { x: Math.floor(Math.random() * GRID_SIZE), y: Math.floor(Math.random() * GRID_SIZE) }; }
    while (currentSnake.some(segment => segment.x === newFoodPosition.x && segment.y === newFoodPosition.y));
    return newFoodPosition;
  }, []);

  const startGame = () => {
    setIsSettingsOpen(false);
    const initialSnake = generateInitialSnake();
    setSnake(initialSnake);
    setFood(generateFoodPosition(initialSnake));
    setDirection('RIGHT');
    directionRef.current = 'RIGHT';
    setScore(0);
    const diffSettings = DIFFICULTY_SETTINGS[settings.difficulty];
    setTickRate(diffSettings.start);
    setGameState('PLAYING');
  };

  const gameOver = useCallback(() => {
    playSound('gameOver');
    setGameState('GAME_OVER');
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('snakeHighScore', score.toString());
    }
  }, [score, highScore, settings.sound]);

  const moveSnake = useCallback(() => {
    setSnake(prevSnake => {
      const newSnake = [...prevSnake];
      const head = { ...newSnake[0] };
      switch (directionRef.current) {
        case 'UP': head.y -= 1; break;
        case 'DOWN': head.y += 1; break;
        case 'LEFT': head.x -= 1; break;
        case 'RIGHT': head.x += 1; break;
      }
      if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE || newSnake.some(segment => segment.x === head.x && segment.y === head.y)) {
        gameOver();
        return prevSnake;
      }
      newSnake.unshift(head);
      if (head.x === food.x && head.y === food.y) {
        playSound('eat');
        setScore(s => s + 1);
        setFood(generateFoodPosition(newSnake));
        const diff = DIFFICULTY_SETTINGS[settings.difficulty];
        setTickRate(tr => Math.max(diff.min, tr - diff.inc));
      } else {
        newSnake.pop();
      }
      return newSnake;
    });
  }, [food, gameOver, generateFoodPosition, settings.difficulty]);
  
  const togglePause = () => {
    if (gameState === 'PLAYING') setGameState('PAUSED');
    else if (gameState === 'PAUSED') setGameState('PLAYING');
  };

  const handleTouchStart = (e: React.TouchEvent) => touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const touchEnd = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    const dx = touchEnd.x - touchStartRef.current.x;
    const dy = touchEnd.y - touchStartRef.current.y;
    const currentDirection = directionRef.current;
    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx > 0 && currentDirection !== 'LEFT') directionRef.current = 'RIGHT';
      else if (dx < 0 && currentDirection !== 'RIGHT') directionRef.current = 'LEFT';
    } else {
      if (dy > 0 && currentDirection !== 'UP') directionRef.current = 'DOWN';
      else if (dy < 0 && currentDirection !== 'DOWN') directionRef.current = 'UP';
    }
    setDirection(directionRef.current);
    touchStartRef.current = null;
  };

  // --- EFFECTS ---
  useEffect(() => {
    localStorage.setItem('snakeSettings', JSON.stringify(settings));
    document.body.className = '';
    document.body.classList.add(THEMES[settings.theme].bodyBg, 'transition-colors', 'duration-500');
  }, [settings]);
  
  useEffect(() => {
    const gridEl = gridRef.current;
    if (!gridEl) return;
    const resizeObserver = new ResizeObserver(() => setCellSize(gridEl.offsetWidth / GRID_SIZE));
    resizeObserver.observe(gridEl);
    return () => resizeObserver.disconnect();
  }, []);

  // Game Loop
  useEffect(() => {
    if (gameState !== 'PLAYING') return;
    const gameInterval = setInterval(moveSnake, tickRate);
    return () => clearInterval(gameInterval);
  }, [gameState, tickRate, moveSnake]);

  // Keyboard and Touch Controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if(isSettingsOpen) return;
      const keyMap: { [key: string]: Direction } = { 'ArrowUp': 'UP', 'w': 'UP', 'ArrowDown': 'DOWN', 's': 'DOWN', 'ArrowLeft': 'LEFT', 'a': 'LEFT', 'ArrowRight': 'RIGHT', 'd': 'RIGHT' };
      const newDirection = keyMap[e.key];
      if (e.key === ' ' || e.key === 'p') {
        e.preventDefault();
        togglePause();
      }
      if (newDirection) {
        e.preventDefault();
        const currentDirection = directionRef.current;
        if ((newDirection === 'UP' && currentDirection !== 'DOWN') || (newDirection === 'DOWN' && currentDirection !== 'UP') || (newDirection === 'LEFT' && currentDirection !== 'RIGHT') || (newDirection === 'RIGHT' && currentDirection !== 'LEFT')) {
          directionRef.current = newDirection;
          setDirection(newDirection);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSettingsOpen, gameState]);

  const themeClasses = THEMES[settings.theme];
  const snakeColorClasses = SNAKE_COLORS[settings.snakeColor];

  // --- RENDER ---
  return (
    <div className={`flex flex-col items-center gap-4 w-full max-w-lg md:max-w-xl ${themeClasses.text}`}>
      <div className="flex justify-between items-center w-full px-2">
        <h1 className={`text-3xl font-bold tracking-tighter ${themeClasses.headerText}`}>
          Sleek<span className={SNAKE_COLORS.green.body.replace('bg','text')}>Snake</span>
        </h1>
        <div className="flex items-center gap-4">
            <div className="text-right">
                <div className={`text-lg font-semibold ${themeClasses.headerText}`}>
                  Score: <span className={themeClasses.scoreText}>{score}</span>
                </div>
                <div className={`text-sm font-light ${themeClasses.text} opacity-70`}>
                  High Score: {highScore}
                </div>
            </div>
            <button onClick={togglePause} className={`${themeClasses.headerText} p-2 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed`} disabled={gameState !== 'PLAYING' && gameState !== 'PAUSED'} aria-label="Pause or Resume Game">
              { gameState === 'PLAYING' ? <PauseIcon className="w-6 h-6" /> : <PlayIcon className="w-6 h-6" /> }
            </button>
            <button onClick={() => setIsSettingsOpen(true)} className={`${themeClasses.headerText} p-2 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors`} aria-label="Open Settings">
                <SettingsIcon className="w-6 h-6" />
            </button>
        </div>
      </div>
      <div className={`relative w-full aspect-square ${themeClasses.gridBg} rounded-2xl shadow-inner overflow-hidden border border-slate-300/50 dark:border-gray-700/50`} onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} ref={gridRef}>
        <AnimatePresence>
          {gameState !== 'PLAYING' && (
            <motion.div key="overlay" className="absolute inset-0 bg-black/40 backdrop-blur-sm z-20 flex flex-col items-center justify-center p-8 text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {gameState === 'IDLE' && <motion.button className="bg-green-500 text-white font-bold py-3 px-8 rounded-full text-xl shadow-lg shadow-green-500/30 hover:bg-green-400 transition-colors focus:outline-none focus:ring-4 ring-green-300 dark:ring-green-800" onClick={startGame} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1, transition: { delay: 0.2, type: 'spring' } }} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>Play</motion.button>}
              {gameState === 'PAUSED' && <motion.h2 className="text-5xl font-bold text-white" initial={{y:-20, opacity:0}} animate={{y:0, opacity:1}}>Paused</motion.h2>}
              {gameState === 'GAME_OVER' && (<>
                  <motion.h2 className="text-5xl font-bold text-white mb-2" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1, transition: { delay: 0.1 } }}>Game Over</motion.h2>
                  <motion.p className="text-2xl text-slate-200 mb-6" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1, transition: { delay: 0.2 } }}>Final Score: {score}</motion.p>
                  <motion.button className="bg-blue-500 text-white font-bold py-3 px-8 rounded-full text-xl shadow-lg shadow-blue-500/30 hover:bg-blue-400 transition-colors focus:outline-none focus:ring-4 ring-blue-300 dark:ring-blue-800" onClick={startGame} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1, transition: { delay: 0.3, type: 'spring' } }} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>Restart</motion.button>
              </>)}
            </motion.div>
          )}
        </AnimatePresence>
        
        {snake.map((segment, index) => <div key={index} className={`absolute ${index === 0 ? snakeColorClasses.head : snakeColorClasses.body}`} style={{ width: cellSize, height: cellSize, transform: `translate(${segment.x * cellSize}px, ${segment.y * cellSize}px)`, borderRadius: index === 0 ? '40%' : '25%', transition: `transform ${tickRate}ms linear`, zIndex: snake.length - index, }}/>)}

        <AnimatePresence>
        {gameState === 'PLAYING' && (<motion.div key="food" className={`absolute ${themeClasses.foodBg} rounded-full p-1 shadow-lg shadow-blue-500/50`} style={{ width: cellSize, height: cellSize, transform: `translate(${food.x * cellSize}px, ${food.y * cellSize}px)`, }} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 30 }}><FoodIcon /></motion.div>)}
        </AnimatePresence>
      </div>
      <div className={`text-center text-xs ${themeClasses.text} opacity-60`}>
        { gameState === 'IDLE' || gameState === 'GAME_OVER' ? 'Press Play to start' : 'Use Arrow Keys/WASD or Swipe to move. Space to pause.'}
      </div>

      {/* Settings Modal */}
      <AnimatePresence>
        {isSettingsOpen && (
          <motion.div key="settings-backdrop" className="absolute inset-0 bg-black/60 backdrop-blur-md z-30 flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="relative w-full max-w-md bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-6" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Settings</h2>
                <button onClick={() => setIsSettingsOpen(false)} className="text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors"><CloseIcon className="w-7 h-7" /></button>
              </div>
              <div className="space-y-6">
                {/* Theme Setting */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Theme</label>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.keys(THEMES).map(theme => (
                      <button key={theme} onClick={() => setSettings(s => ({ ...s, theme: theme as Theme }))} className={`capitalize py-2 px-3 rounded-lg text-sm transition-all ${settings.theme === theme ? 'bg-blue-500 text-white font-semibold ring-2 ring-blue-300' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600'}`}>{theme}</button>
                    ))}
                  </div>
                </div>
                 {/* Snake Color Setting */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Snake Color</label>
                  <div className="grid grid-cols-4 gap-2">
                    {Object.keys(SNAKE_COLORS).map(color => (
                       <button key={color} onClick={() => setSettings(s => ({ ...s, snakeColor: color as SnakeColor }))} className={`w-full h-10 rounded-lg transition-all flex items-center justify-center ${SNAKE_COLORS[color as SnakeColor].body} ${settings.snakeColor === color ? 'ring-4 ring-offset-2 ring-offset-white dark:ring-offset-slate-800 ring-blue-500' : ''}`} aria-label={`Set snake color to ${color}`}/>
                    ))}
                  </div>
                </div>
                {/* Difficulty Setting */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Difficulty</label>
                   <div className="grid grid-cols-3 gap-2">
                    {DIFFICULTIES.map(diff => (
                      <button key={diff} onClick={() => setSettings(s => ({ ...s, difficulty: diff as Difficulty }))} className={`capitalize py-2 px-3 rounded-lg text-sm transition-all ${settings.difficulty === diff ? 'bg-blue-500 text-white font-semibold ring-2 ring-blue-300' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600'}`}>{diff}</button>
                    ))}
                  </div>
                </div>
                {/* Sound Setting */}
                 <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Sound</label>
                  <button onClick={() => setSettings(s => ({ ...s, sound: !s.sound }))} className={`w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm transition-all ${settings.sound ? 'bg-green-500 text-white' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600'}`}>
                    {settings.sound ? <SoundOnIcon className="w-5 h-5" /> : <SoundOffIcon className="w-5 h-5" />}
                    <span>{settings.sound ? 'Enabled' : 'Disabled'}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Game;