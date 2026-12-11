import React from 'react';
import type {PravaQuestion} from '../types';

export const RoadSignSvg: React.FC<{type: PravaQuestion['signType']}> = ({type}) => {
  if (type === 'stop') {
    return (
      <svg viewBox="0 0 80 80" className="w-16 h-16 shrink-0" aria-label="To'xtash belgisi">
        <polygon
          points="24,6 56,6 74,24 74,56 56,74 24,74 6,56 6,24"
          fill="#DC2626"
          stroke="#FFFFFF"
          strokeWidth="3"
        />
        <text
          x="40"
          y="45"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="16"
          fontWeight="700"
          fontFamily="sans-serif"
        >
          STOP
        </text>
      </svg>
    );
  }

  if (type === 'speed60') {
    return (
      <svg viewBox="0 0 80 80" className="w-16 h-16 shrink-0" aria-label="60 km/soat cheklov belgisi">
        <circle cx="40" cy="40" r="34" fill="#FFFFFF" stroke="#DC2626" strokeWidth="7" />
        <text
          x="40"
          y="48"
          textAnchor="middle"
          fill="#0F172A"
          fontSize="24"
          fontWeight="800"
          fontFamily="sans-serif"
        >
          60
        </text>
      </svg>
    );
  }

  if (type === 'pedestrian') {
    return (
      <svg viewBox="0 0 80 80" className="w-16 h-16 shrink-0" aria-label="Piyodalar o'tish joyi">
        <rect x="8" y="8" width="64" height="64" rx="8" fill="#0284C7" />
        <polygon points="40,16 66,62 14,62" fill="#FFFFFF" />
        <circle cx="40" cy="34" r="4" fill="#0F172A" />
        <path d="M36 40 L44 40 L47 54 L42 54 L40 46 L37 54 L33 54 Z" fill="#0F172A" />
      </svg>
    );
  }

  if (type === 'no_entry') {
    return (
      <svg viewBox="0 0 80 80" className="w-16 h-16 shrink-0" aria-label="Kirish taqiqlangan">
        <circle cx="40" cy="40" r="34" fill="#DC2626" />
        <rect x="16" y="34" width="48" height="12" rx="2" fill="#FFFFFF" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 80 80" className="w-16 h-16 shrink-0" aria-label="Teng ahamiyatli yo'l">
      <polygon
        points="40,10 72,66 8,66"
        fill="#FFFFFF"
        stroke="#DC2626"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <path d="M28 48 L52 48 M40 36 L40 60" stroke="#0F172A" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
};
