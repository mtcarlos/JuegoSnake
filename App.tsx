import React from 'react';
import Game from './components/Game';

const App: React.FC = () => {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center font-sans p-4">
      <Game />
    </div>
  );
};

export default App;