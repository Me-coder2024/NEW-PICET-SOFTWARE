/** Flat illustration: a researcher holding a clipboard with a paper (matches the reference style). */
export default function Illustration({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 420 470" role="img" aria-label="Researcher holding a paper" xmlns="http://www.w3.org/2000/svg">
      {/* Shirt / body */}
      <path d="M70 470 C72 350 105 285 210 262 C315 285 348 350 350 470 Z" fill="#fff" stroke="#1f1f1f" strokeWidth="2" />
      {/* Neck */}
      <path d="M182 205 L182 262 C195 280 225 280 238 262 L238 205 Z" fill="#EBC6A2" />
      {/* Collar */}
      <path d="M176 252 C182 285 200 292 210 280 C220 292 238 285 244 252" fill="#fff" stroke="#1f1f1f" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="210" cy="306" r="3" fill="none" stroke="#1f1f1f" strokeWidth="1.6" />
      <circle cx="210" cy="324" r="3" fill="none" stroke="#1f1f1f" strokeWidth="1.6" />
      {/* Sleeve lines */}
      <path d="M118 330 C128 360 130 400 126 440" fill="none" stroke="#1f1f1f" strokeWidth="2" strokeLinecap="round" />
      <path d="M305 330 C298 360 296 380 298 400" fill="none" stroke="#1f1f1f" strokeWidth="2" strokeLinecap="round" />

      {/* Head */}
      <circle cx="152" cy="152" r="15" fill="#EBC6A2" />
      <circle cx="268" cy="152" r="15" fill="#EBC6A2" />
      <ellipse cx="210" cy="148" rx="60" ry="68" fill="#EBC6A2" />
      {/* Hair */}
      <path
        d="M148 150 C136 92 168 62 206 64 C226 50 262 60 272 86 C286 104 278 132 270 150 C266 124 254 110 236 106 C214 112 186 110 166 116 C156 124 152 136 148 150 Z"
        fill="#333"
      />
      {/* Glasses */}
      <circle cx="186" cy="152" r="17" fill="rgba(255,255,255,0.25)" stroke="#fff" strokeWidth="2.4" />
      <circle cx="236" cy="152" r="17" fill="rgba(255,255,255,0.25)" stroke="#fff" strokeWidth="2.4" />
      <path d="M203 151 Q211 146 219 151" fill="none" stroke="#fff" strokeWidth="2.4" />
      <circle cx="188" cy="154" r="3.2" fill="#1f1f1f" />
      <circle cx="234" cy="154" r="3.2" fill="#1f1f1f" />
      {/* Brows, nose, smile */}
      <path d="M174 128 Q186 122 198 127" fill="none" stroke="#1f1f1f" strokeWidth="3" strokeLinecap="round" />
      <path d="M224 127 Q236 122 248 128" fill="none" stroke="#1f1f1f" strokeWidth="3" strokeLinecap="round" />
      <path d="M212 160 Q218 172 210 176" fill="none" stroke="#c99a74" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M194 190 Q210 202 228 189" fill="none" stroke="#1f1f1f" strokeWidth="2.6" strokeLinecap="round" />

      {/* Clipboard */}
      <g transform="rotate(4 300 380)">
        <rect x="236" y="300" width="132" height="168" rx="6" fill="#B5B5B5" />
        <rect x="248" y="314" width="108" height="140" rx="3" fill="#fff" />
        <rect x="280" y="292" width="44" height="18" rx="4" fill="#333" />
        <circle cx="302" cy="292" r="9" fill="#333" />
        <circle cx="302" cy="292" r="3.5" fill="#fff" />
        {/* Paper text lines with crisp green checkmarks */}
        <path d="M262 336 L266 340 L273 331" fill="none" stroke="#1C9F5B" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="280" y="333" width="60" height="6" rx="3" fill="#d9e4de" />
        <path d="M262 356 L266 360 L273 351" fill="none" stroke="#1C9F5B" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="280" y="353" width="54" height="6" rx="3" fill="#d9e4de" />
        <path d="M262 376 L266 380 L273 371" fill="none" stroke="#1C9F5B" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="280" y="373" width="62" height="6" rx="3" fill="#d9e4de" />
        <rect x="262" y="396" width="52" height="5" rx="2.5" fill="#e5ece8" />
        <circle cx="330" cy="426" r="15" fill="#1C9F5B" />
        <path d="M323 426 L328 431 L338 420" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* Left arm + pen */}
      <path d="M126 440 C150 420 210 400 262 380 L268 398 C220 424 170 452 140 462 Z" fill="#EBC6A2" />
      <rect x="236" y="352" width="70" height="8" rx="3" fill="#333" transform="rotate(28 236 352)" />
      <rect x="236" y="352" width="24" height="8" rx="3" fill="#9a9a9a" transform="rotate(28 236 352)" />
      <ellipse cx="262" cy="388" rx="20" ry="14" fill="#EBC6A2" />
      {/* Right hand holding clipboard */}
      <path d="M298 400 C318 396 344 402 352 420 C346 436 320 440 304 430 Z" fill="#EBC6A2" />
      <path d="M314 414 Q330 418 340 428" fill="none" stroke="#1f1f1f" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
