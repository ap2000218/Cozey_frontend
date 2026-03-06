import { useEffect, useMemo, useRef, useState } from 'react';
import type { VideoItem } from '../types/video';
import { buildExtendedVideos } from '../utils/carousel';
import { CARD_WIDTH, CARD_GAP } from '../constants/carousel';
import { LOOP_COPIES } from '../constants/carousel';

type UseVideoCarouselOptions = {
  videos: VideoItem[];
  initialIndex?: number;
};

export function useVideoCarousel({ videos, initialIndex = 1 }: UseVideoCarouselOptions) {
  const extendedVideos = useMemo(
    () => buildExtendedVideos(videos, LOOP_COPIES),
    [videos]
  );

  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [isEnded, setIsEnded] = useState(false);
  const [isJumping, setIsJumping] = useState(false);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  const activeVideo = videoRefs.current[currentIndex] ?? null;

  const realIndex =
    currentIndex === 0
      ? videos.length - 1
      : currentIndex === extendedVideos.length - 1
        ? 0
        : (currentIndex - 1) % videos.length;

  const trackOffset = currentIndex * (CARD_WIDTH + CARD_GAP);

  useEffect(() => {
    setIsEnded(false);
    videoRefs.current.forEach((video, index) => {
      if (!video) return;

      if (index === currentIndex) {
        const playPromise = video.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              setIsPlaying(true);
              setIsEnded(false);
            })
            .catch(() => setIsPlaying(!video.paused));
        } else {
          setIsPlaying(!video.paused);
        }
      } else {
        video.pause();
        video.currentTime = 0;
      }
    });
  }, [currentIndex]);

  useEffect(() => {
    if (currentIndex >= extendedVideos.length - 1) {
      setIsJumping(true);
      setCurrentIndex(1);
    } else if (currentIndex <= 0) {
      setIsJumping(true);
      setCurrentIndex(videos.length);
    }
  }, [currentIndex, extendedVideos.length, videos.length]);

  useEffect(() => {
    if (!isJumping) return;
    const id = requestAnimationFrame(() => {
      setIsJumping(false);
    });
    return () => cancelAnimationFrame(id);
  }, [isJumping]);

  useEffect(() => {
    if (!activeVideo) return;
    activeVideo.muted = isMuted;
  }, [isMuted, activeVideo]);

  const handlePrev = () => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
    setIsPlaying(true);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => Math.min(prev + 1, extendedVideos.length - 1));
    setIsPlaying(true);
  };

  const togglePlayPause = () => {
    const video = videoRefs.current[currentIndex] ?? null;
    if (!video) return;
    if (video.paused || video.ended) {
      if (video.ended) {
        video.currentTime = 0;
        setIsEnded(false);
      }
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(!video.paused));
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const handleVideoEnded = () => {
    setIsPlaying(false);
    setIsEnded(true);
  };

  const toggleMute = () => {
    const video = videoRefs.current[currentIndex] ?? null;
    if (!video) return;
    const nextMuted = !isMuted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  return {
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
  };
}
