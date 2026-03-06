import React from 'react';
import { VIDEOS } from '../data/videos';
import { useVideoCarousel } from '../hooks/useVideoCarousel';
import { CarouselHeader } from './CarouselHeader';
import { CarouselSlide } from './CarouselSlide';
import { CarouselDots } from './CarouselDots';

export const VideoCarousel: React.FC = () => {
  const {
    extendedVideos,
    videos,
    currentIndex,
    realIndex,
    trackOffset,
    isPlaying,
    isMuted,
    isEnded,
    isJumping,
    videoRefs,
    handlePrev,
    handleNext,
    togglePlayPause,
    toggleMute,
    handleVideoEnded,
  } = useVideoCarousel({ videos: VIDEOS });

  return (
    <section className="carousel" aria-label="Cozey media carousel">
      <CarouselHeader title="A day in the life" onPrev={handlePrev} onNext={handleNext} />

      <div className="carousel-frame">
        <div className="carousel-viewport">
          <div
            className="carousel-track"
            style={{
              transform: `translateX(-${trackOffset}px)`,
              transition: isJumping ? 'none' : undefined,
            }}
          >
            {extendedVideos.map((video, index) => (
              <CarouselSlide
                key={`${video.src}-${index}`}
                video={video}
                isActive={index === currentIndex}
                isMuted={isMuted}
                isPlaying={isPlaying}
                isEnded={isEnded}
                videoRef={(el) => {
                  videoRefs.current[index] = el;
                }}
                onEnded={handleVideoEnded}
                onToggleMute={toggleMute}
                onTogglePlayPause={togglePlayPause}
              />
            ))}
          </div>
        </div>
      </div>

      <CarouselDots count={videos.length} activeIndex={realIndex} />
    </section>
  );
};
