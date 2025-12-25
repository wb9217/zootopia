
import React, { useState } from 'react';

interface AvatarProps {
  src: string;
  name: string;
  species: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const Avatar: React.FC<AvatarProps> = ({ src, name, species, className = '', size = 'md' }) => {
  const [error, setError] = useState(false);

  const getFallbackIcon = () => {
    const s = species.toLowerCase();
    if (s.includes('fox')) return 'fa-dog';
    if (s.includes('rabbit')) return 'fa-carrot';
    if (s.includes('buffalo')) return 'fa-cow';
    if (s.includes('cheetah') || s.includes('leopard')) return 'fa-cat';
    return 'fa-paw';
  };

  const sizeClasses = {
    sm: 'w-6 h-6 p-0.5',
    md: 'w-10 h-10 p-1.5',
    lg: 'w-16 h-16 p-2'
  };

  return (
    <div className={`${sizeClasses[size]} rounded bg-white/10 border border-white/10 flex items-center justify-center overflow-hidden ${className}`}>
      {!error ? (
        <img 
          src={src} 
          alt={name} 
          className="w-full h-full object-contain" 
          onError={() => setError(true)}
        />
      ) : (
        <i className={`fa-solid ${getFallbackIcon()} text-slate-500 text-xs`} />
      )}
    </div>
  );
};

export default Avatar;
