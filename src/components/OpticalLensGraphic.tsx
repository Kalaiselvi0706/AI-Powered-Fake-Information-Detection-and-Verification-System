import { useState } from 'react';

const STITCH_LENS_IMAGE_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrB4bDokmdita8Y6LyAsuXWha25T3lVt3cB-RULCg-027-a9I--NG5S80Q9yk6ZNNQMajiqsaEMdVWXG_Bh9KSf4xTMY6WHBIkdzcSVpCx6E_G6D5HL_XZiG9L8CZ36AkMsXfO3-svx-xA3Ric39XwLzHbVTBVPACAqNVWjxtLO4E4eyeeQ08m0xWokuLRbJO8MmVDRb8IFCIr0zDAHBN6MYpbPXQQDoy0Q9nSXD5XJgGsqRB1Fj5ZqflCS62ih1svWtD8xUWwU';

interface OpticalLensGraphicProps {
  className?: string;
  alt?: string;
}

export function OpticalLensGraphic({
  className = 'w-full h-full object-contain lens-blend',
  alt = '3D holographic glass magnifying lens scanning a floating digital news article with verification indicators',
}: OpticalLensGraphicProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full flex items-center justify-center p-6"
      >
        <svg viewBox="0 0 240 240" className="w-full h-full max-w-[280px] drop-shadow-xl" fill="none">
          <defs>
            <linearGradient id="lensRingGrad" x1="20" y1="20" x2="220" y2="220" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#7BD0FF" />
              <stop offset="50%" stopColor="#0041C6" />
              <stop offset="100%" stopColor="#C8BFFF" />
            </linearGradient>
            <radialGradient id="lensGlassGrad" cx="45%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
              <stop offset="55%" stopColor="#E3F3FF" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#C8BFFF" stopOpacity="0.25" />
            </radialGradient>
          </defs>
          <circle cx="110" cy="108" r="76" fill="url(#lensGlassGrad)" stroke="url(#lensRingGrad)" strokeWidth="6" />
          <circle cx="110" cy="108" r="54" stroke="#5D4AC5" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="6 6" />
          <path d="M88 108L103 123L136 90" stroke="#0041C6" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M164 162L204 202" stroke="url(#lensRingGrad)" strokeWidth="14" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={STITCH_LENS_IMAGE_URL}
      alt={alt}
      referrerPolicy="no-referrer"
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

export function BrandLogoMark({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" stroke="#0041C6" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="4.25" stroke="#5D4AC5" strokeWidth="1.6" />
      <circle cx="14.2" cy="9.8" r="1.25" fill="#7BD0FF" />
    </svg>
  );
}
