import { useId } from 'react';

interface VisualProps {
  className?: string;
}

export function VerificationShieldGraphic({ className = 'w-full h-full' }: VisualProps) {
  const id = useId().replace(/:/g, '');
  const ring = `${id}-ring`;
  const glass = `${id}-glass`;
  const purple = `${id}-purple`;
  const glow = `${id}-glow`;

  return (
    <svg viewBox="0 0 420 420" fill="none" className={className} role="img" aria-label="Futuristic AI verification shield">
      <defs>
        <linearGradient id={ring} x1="80" y1="55" x2="340" y2="365" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7BD0FF"/>
          <stop offset=".48" stopColor="#0041C6"/>
          <stop offset="1" stopColor="#C8BFFF"/>
        </linearGradient>
        <radialGradient id={glass} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(170 140) rotate(48) scale(245)">
          <stop stopColor="#FFFFFF" stopOpacity=".92"/>
          <stop offset=".38" stopColor="#7BD0FF" stopOpacity=".28"/>
          <stop offset=".72" stopColor="#2D5BE3" stopOpacity=".18"/>
          <stop offset="1" stopColor="#5D4AC5" stopOpacity=".32"/>
        </radialGradient>
        <linearGradient id={purple} x1="130" y1="92" x2="300" y2="355" gradientUnits="userSpaceOnUse">
          <stop stopColor="#C8BFFF"/>
          <stop offset="1" stopColor="#5D4AC5"/>
        </linearGradient>
        <filter id={glow} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <ellipse cx="210" cy="358" rx="112" ry="24" fill="#0041C6" fillOpacity=".12" filter={`url(#${glow})`}/>
      <path d="M210 52L325 98V195C325 273 281 331 210 366C139 331 95 273 95 195V98L210 52Z" fill={`url(#${glass})`} stroke={`url(#${ring})`} strokeWidth="7"/>
      <path d="M210 73L306 111V194C306 258 271 308 210 340C149 308 114 258 114 194V111L210 73Z" stroke="#FFFFFF" strokeOpacity=".52" strokeWidth="2"/>
      <path d="M210 91L286 121V192C286 244 259 286 210 314C161 286 134 244 134 192V121L210 91Z" stroke={`url(#${purple})`} strokeOpacity=".55" strokeWidth="2" strokeDasharray="8 7"/>
      <path d="M164 203L199 238L270 158" stroke="#FFFFFF" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" filter={`url(#${glow})`}/>
      <path d="M164 203L199 238L270 158" stroke={`url(#${ring})`} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/>
      <g fill="#7BD0FF" filter={`url(#${glow})`}>
        <circle cx="75" cy="125" r="4"/><circle cx="337" cy="140" r="3"/><circle cx="344" cy="275" r="4"/>
        <circle cx="91" cy="292" r="3"/>
      </g>
      <g stroke="#C8BFFF" strokeOpacity=".55">
        <path d="M75 125L112 147M337 140L305 158M344 275L311 259M91 292L126 270"/>
      </g>
    </svg>
  );
}

export function DigitalGlobeGraphic({ className = 'w-full h-full' }: VisualProps) {
  const id = useId().replace(/:/g, '');
  const globe = `${id}-globe`;
  const glow = `${id}-glow`;

  return (
    <svg viewBox="0 0 260 260" fill="none" className={className} role="img" aria-label="Digital AI network globe">
      <defs>
        <radialGradient id={globe} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(95 82) rotate(48) scale(190)">
          <stop stopColor="#FFFFFF" stopOpacity=".88"/>
          <stop offset=".45" stopColor="#7BD0FF" stopOpacity=".26"/>
          <stop offset="1" stopColor="#5D4AC5" stopOpacity=".34"/>
        </radialGradient>
        <filter id={glow} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <circle cx="130" cy="130" r="91" fill={`url(#${globe})`} stroke="#7BD0FF" strokeOpacity=".65" strokeWidth="2"/>
      <ellipse cx="130" cy="130" rx="43" ry="91" stroke="#C8BFFF" strokeOpacity=".42" strokeWidth="1.5"/>
      <ellipse cx="130" cy="130" rx="78" ry="91" stroke="#7BD0FF" strokeOpacity=".25" strokeWidth="1"/>
      <path d="M40 130H220M55 91H205M55 169H205M72 54C103 72 157 72 188 54M72 206C103 188 157 188 188 206" stroke="#C8BFFF" strokeOpacity=".38" strokeWidth="1.5"/>
      <g stroke="#7BD0FF" strokeOpacity=".58" strokeWidth="1.3">
        <path d="M48 102L92 75L128 96L171 61L205 89"/>
        <path d="M55 158L96 137L133 164L181 141L211 161"/>
        <path d="M92 75L96 137M128 96L133 164M171 61L181 141"/>
      </g>
      <g fill="#FFFFFF" filter={`url(#${glow})`}>
        <circle cx="48" cy="102" r="4"/><circle cx="92" cy="75" r="3"/><circle cx="128" cy="96" r="4"/>
        <circle cx="171" cy="61" r="3"/><circle cx="205" cy="89" r="4"/><circle cx="55" cy="158" r="3"/>
        <circle cx="96" cy="137" r="4"/><circle cx="133" cy="164" r="3"/><circle cx="181" cy="141" r="4"/>
        <circle cx="211" cy="161" r="3"/>
      </g>
      <circle cx="130" cy="130" r="103" stroke="#0041C6" strokeOpacity=".18" strokeDasharray="5 9"/>
    </svg>
  );
}
