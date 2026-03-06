import React from 'react';
import { VideoCarousel } from './components/VideoCarousel';

const App: React.FC = () => {
  return (
    <div className="app-root">
      <header className="app-header">
        <h1 className="app-title">Cozey</h1>
      </header>
      <main className="app-main">
        <VideoCarousel />
      </main>
    </div>
  );
};

export default App;
