import YouTube, { type YouTubeEvent, type YouTubeProps } from 'react-youtube';

import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { useState } from 'react';

interface Props {
  /** ID del video de YouTube — SIEMPRE viene del backend, nunca hardcodeado */
  videoId: string;
  title?: string;
  autoplay?: boolean;
  onEnd?: () => void;
  onPlay?: () => void;
}

export function YoutubePlayer({ videoId, title = 'Lección', autoplay = false, onEnd, onPlay }: Props) {
  const [ready, setReady] = useState(false);

  const opts: YouTubeProps['opts'] = {
    width: '100%',
    height: '100%',
    playerVars: {
      autoplay: autoplay ? 1 : 0,
      rel: 0,
      modestbranding: 1,
      controls: 1,
      origin: typeof window !== 'undefined' ? window.location.origin : '',
    },
  };

  const handleReady = (_e: YouTubeEvent) => setReady(true);
  const handleEnd   = (_e: YouTubeEvent) => onEnd?.();
  const handlePlay  = (_e: YouTubeEvent) => onPlay?.();

  return (
    <div className="relative w-full overflow-hidden rounded-lg bg-black" style={{ aspectRatio: '16/9' }}>
      {/* Skeleton mientras el player carga */}
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center bg-surface-secondary">
          <LoadingSpinner size="lg" />
        </div>
      )}
      <YouTube
        videoId={videoId}
        title={title}
        opts={opts}
        onReady={handleReady}
        onEnd={handleEnd}
        onPlay={handlePlay}
        iframeClassName="absolute inset-0 h-full w-full border-0"
        className="absolute inset-0 h-full w-full"
        style={{ opacity: ready ? 1 : 0, transition: 'opacity 0.3s' }}
      />
    </div>
  );
}
