import type { VideoItem } from '../types/video';

/**
 * Builds extended video list for seamless infinite loop: [last, ...copies..., first]
 */
export function buildExtendedVideos(
  videos: VideoItem[],
  copies: number = 3
): VideoItem[] {
  if (videos.length === 0) return [];

  const last = videos[videos.length - 1];
  const first = videos[0];
  const middle = Array(copies)
    .fill(null)
    .flatMap(() => [...videos]);

  return [last, ...middle, first];
}
