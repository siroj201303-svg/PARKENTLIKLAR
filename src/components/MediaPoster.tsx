import React, {useState} from 'react';
import {Film, ShoppingBag, Utensils} from 'lucide-react';

interface MediaPosterProps {
  src?: string;
  alt: string;
  fallbackTitle: string;
  fallbackSubtitle?: string;
  kind?: 'movie' | 'product' | 'food';
  className?: string;
}

export const MediaPoster: React.FC<MediaPosterProps> = ({
  src,
  alt,
  fallbackTitle,
  fallbackSubtitle,
  kind = 'movie',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    const Icon = kind === 'product' ? ShoppingBag : kind === 'food' ? Utensils : Film;
    return (
      <div
        className={`relative flex flex-col justify-between p-4 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 text-white overflow-hidden select-none ${className}`}
      >
        <div className="flex items-center justify-between text-slate-400">
          <Icon className="w-4 h-4" />
          {fallbackSubtitle && (
            <span className="font-mono text-[11px] tracking-tight text-slate-300 truncate max-w-[120px]">
              {fallbackSubtitle}
            </span>
          )}
        </div>
        <div>
          <p className="font-display text-sm font-semibold leading-snug text-white line-clamp-2">
            {fallbackTitle}
          </p>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
};
