import React, { useState } from 'react';

interface EAILogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showText?: boolean;
  textClassName?: string;
  subtextClassName?: string;
}

const sizeMap = {
  xs: { img: 'h-7 w-7', text: 'text-xs', sub: 'text-[9px]' },
  sm: { img: 'h-9 w-9', text: 'text-sm', sub: 'text-[10px]' },
  md: { img: 'h-11 w-11', text: 'text-base', sub: 'text-[11px]' },
  lg: { img: 'h-14 w-14', text: 'text-lg', sub: 'text-xs' },
  xl: { img: 'h-20 w-20', text: 'text-xl', sub: 'text-sm' },
};

export const EAILogo: React.FC<EAILogoProps> = ({
  size = 'sm',
  className = '',
  showText = false,
  textClassName = '',
  subtextClassName = '',
}) => {
  const [imageError, setImageError] = useState(false);
  const dimensions = sizeMap[size] || sizeMap.sm;

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Official Circular EAI Emblem */}
      <div
        className={`${dimensions.img} rounded-full overflow-hidden shrink-0 shadow-xs border border-slate-200 dark:border-slate-700 bg-white flex items-center justify-center relative`}
      >
        {!imageError ? (
          <img
            src="/assets/eai_official_logo.jpg"
            alt="Educate Africa Institute (EAI) Official Logo"
            className="w-full h-full object-cover rounded-full"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="w-full h-full bg-[#0F2137] text-[#D49A3D] font-serif font-bold flex items-center justify-center text-xs">
            EAI
          </div>
        )}
      </div>

      {/* Optional Integrated Institutional Typography */}
      {showText && (
        <div className="flex flex-col leading-tight">
          <span
            className={`font-serif font-bold text-[#0F2137] dark:text-slate-100 tracking-tight ${dimensions.text} ${textClassName}`}
          >
            Educate Africa Institute
          </span>
          <span
            className={`text-slate-500 dark:text-slate-400 font-medium ${dimensions.sub} ${subtextClassName}`}
          >
            Promoting Quality Education • Ghana
          </span>
        </div>
      )}
    </div>
  );
};
