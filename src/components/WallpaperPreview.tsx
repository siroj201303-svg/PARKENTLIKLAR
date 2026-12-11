import React, {useEffect, useRef} from 'react';
import type {WallpaperItem} from '../types';
import {renderWallpaperToCanvas} from '../utils/wallpaperCanvas';

interface WallpaperPreviewProps {
  wallpaper: WallpaperItem;
  className?: string;
}

export const WallpaperPreview: React.FC<WallpaperPreviewProps> = ({
  wallpaper,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (canvasRef.current) {
      renderWallpaperToCanvas(canvasRef.current, wallpaper, 270, 480);
    }
  }, [wallpaper]);

  return (
    <canvas
      ref={canvasRef}
      aria-label={wallpaper.title}
      className={`block w-full h-full object-cover ${className}`}
    />
  );
};
