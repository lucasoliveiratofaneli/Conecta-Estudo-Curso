import React, { useState } from 'react';
import { BRAND_LOGO_URL } from '../data/seedData';

interface AvatarProps {
  src?: string;
  name: string;
  sizeClass?: string;
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
  src,
  name,
  sizeClass = 'w-8 h-8',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  if (!src || failed) {
    return (
      <div
        aria-label={name}
        className={`${sizeClass} rounded-full bg-primary-fixed text-on-primary-fixed font-semibold flex items-center justify-center text-xs shrink-0 select-none ${className}`}
      >
        {initials || 'CE'}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${sizeClass} rounded-full object-cover shrink-0 bg-surface-container-high ${className}`}
    />
  );
};

interface MediaThumbProps {
  src?: string;
  alt: string;
  icon?: string;
  className?: string;
}

export const MediaThumb: React.FC<MediaThumbProps> = ({
  src,
  alt,
  icon = 'description',
  className = 'w-16 h-16 rounded-lg',
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`${className} bg-gradient-to-br from-primary-fixed to-secondary-fixed text-primary-container flex items-center justify-center shrink-0`}
      >
        <span className="material-symbols-outlined text-[24px]">{icon}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} object-cover shrink-0 bg-surface-container-high`}
    />
  );
};

export const BrandLogo: React.FC<{ className?: string }> = ({ className = 'h-8 w-8' }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`${className} rounded-lg bg-primary-container text-on-primary flex items-center justify-center shrink-0`}
      >
        <span className="material-symbols-outlined text-[20px]">school</span>
      </div>
    );
  }

  return (
    <img
      src={BRAND_LOGO_URL}
      alt="Conecta Estudo"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} object-contain shrink-0 rounded-md`}
    />
  );
};
