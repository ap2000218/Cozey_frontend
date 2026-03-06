import React from 'react';
import type { VideoItem } from '../types/video';
import { CarouselControls } from './CarouselControls';
import { CARD_WIDTH } from '../constants/carousel';

type CarouselSlideProps = {
  video: VideoItem;
  isActive: boolean;
  isMuted: boolean;
  isPlaying: boolean;
  isEnded: boolean;
  videoRef: (el: HTMLVideoElement | null) => void;
  onEnded: () => void;
  onToggleMute: () => void;
  onTogglePlayPause: () => void;
};

export const CarouselSlide: React.FC<CarouselSlideProps> = ({
  video,
  isActive,
  isMuted,
  isPlaying,
  isEnded,
  videoRef,
  onEnded,
  onToggleMute,
  onTogglePlayPause,
}) => (
  <div
    className={`carousel-slide${isActive ? ' carousel-slide-active' : ''}`}
    aria-hidden={!isActive}
    style={{ width: CARD_WIDTH, minWidth: CARD_WIDTH }}
  >
    <div className="carousel-video-wrapper">
      <video
        ref={videoRef}
        className="carousel-video"
        src={video.src}
        muted={isMuted}
        playsInline
        onEnded={onEnded}
        tabIndex={isActive ? 0 : -1}
        style={{ pointerEvents: isActive ? 'auto' : 'none' }}
      />

      {isActive && (
        <CarouselControls
          isMuted={isMuted}
          isPlaying={isPlaying}
          isEnded={isEnded}
          onToggleMute={onToggleMute}
          onTogglePlayPause={onTogglePlayPause}
        />
      )}
    </div>

    <div className="carousel-caption">
      <span className="carousel-title">{video.title}</span>
    </div>
  </div>
);
