import { useState } from 'react';
import { LOCAL_LOGO_FALLBACK, STITCH_LOGO_URL } from '../data/siamfeedData';

interface BrandLogoProps {
  className?: string;
  alt?: string;
}

export function BrandLogo({
  className = 'w-11 h-11 rounded-full object-cover border-2 border-primary-container shrink-0',
  alt = 'โลโก้ ไก่นำโชค บริษัท สยามฟีดแอนด์ฟู้ด จำกัด',
}: BrandLogoProps) {
  const [srcStage, setSrcStage] = useState<'stitch' | 'local' | 'svg'>('stitch');

  if (srcStage === 'svg') {
    return (
      <div
        className={`${className} bg-primary-container text-on-primary-container flex items-center justify-center font-headline text-label-lg select-none`}
        aria-label={alt}
      >
        สฟ
      </div>
    );
  }

  return (
    <img
      src={srcStage === 'stitch' ? STITCH_LOGO_URL : LOCAL_LOGO_FALLBACK}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => {
        setSrcStage((prev) => (prev === 'stitch' ? 'local' : 'svg'));
      }}
      className={className}
    />
  );
}
