import React from 'react';

type CarouselControlsProps = {
  isMuted: boolean;
  isPlaying: boolean;
  isEnded: boolean;
  onToggleMute: () => void;
  onTogglePlayPause: () => void;
};

export const CarouselControls: React.FC<CarouselControlsProps> = ({
  isMuted,
  isPlaying,
  isEnded,
  onToggleMute,
  onTogglePlayPause,
}) => (
  <div className="carousel-controls">
    <button
      type="button"
      className="control-button"
      onClick={onToggleMute}
      aria-label={isMuted ? 'Unmute video' : 'Mute video'}
    >
      <img
        src={isMuted ? '/icons/sound-off.svg' : '/icons/sound-on.svg'}
        alt={isMuted ? 'Sound off' : 'Sound on'}
      />
    </button>

    <button
      type="button"
      className="control-button"
      onClick={onTogglePlayPause}
      aria-label={isEnded || !isPlaying ? 'Start video' : 'Pause video'}
    >
      <img
        src={isEnded || !isPlaying ? '/icons/play.svg' : '/icons/pause.svg'}
        alt={isEnded || !isPlaying ? 'Start' : 'Pause'}
      />
    </button>
  </div>
);
