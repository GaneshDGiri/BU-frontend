import React, { useState } from 'react';

interface VCreaTekLogoProps {
  className?: string;
  compact?: boolean;
}

export const VCreaTekLogo: React.FC<VCreaTekLogoProps> = ({
  className = 'h-7 w-auto',
  compact = false,
}) => {
  const [failed, setFailed] = useState(false);

  const win =
    typeof window !== 'undefined'
      ? (window as unknown as { __VCT_LOGO_DATA_URI__?: string; __VCT_LOGO_SRC__?: string })
      : undefined;

  const src = win?.__VCT_LOGO_DATA_URI__ || win?.__VCT_LOGO_SRC__ || '/assets/aistudio/VCT_Logo_e8102323.png';

  if (failed) {
    return (
      <span className="inline-flex items-center font-bold tracking-tight text-[#2F246F] text-sm">
        VCreaTek
      </span>
    );
  }

  return (
    <img
      src={src}
      alt="VCreaTek"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${compact ? 'h-6' : className} w-auto object-contain select-none`}
    />
  );
};
