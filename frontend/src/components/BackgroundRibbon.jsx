/**
 * Silky emerald-green & champagne-gold 3D flowing ribbon background with
 * translucent mint glass waves, scientific molecular node constellations,
 * soft light flares, and subtle corner dot matrix — crafted to match the
 * PiCET 2027 reference design on a luminous airy white-mint canvas.
 */
export default function BackgroundRibbon() {
  const dots = [];
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 6; col += 1) {
      dots.push({ cx: 56 + col * 14, cy: 806 + row * 14, key: `${row}-${col}` });
    }
  }

  return (
    <div className="bg-ribbon" aria-hidden="true">
      <svg
        className="bg-ribbon-svg"
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Base luminous white-to-pale-mint canvas gradient */}
          <linearGradient id="bgCanvas" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F5FCF6" />
            <stop offset="38%" stopColor="#EAF7EF" />
            <stop offset="70%" stopColor="#E1F3E8" />
            <stop offset="100%" stopColor="#D4EDE0" />
          </linearGradient>

          {/* Soft ambient mint glows */}
          <radialGradient id="ambientTL" cx="10%" cy="18%" r="36%">
            <stop offset="0%" stopColor="#7FD8A5" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#7FD8A5" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="ambientBR" cx="90%" cy="76%" r="42%">
            <stop offset="0%" stopColor="#3CB875" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#3CB875" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="ambientBL" cx="12%" cy="84%" r="34%">
            <stop offset="0%" stopColor="#2DA363" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#2DA363" stopOpacity="0" />
          </radialGradient>

          {/* Deep glossy emerald silk ribbon gradients */}
          <linearGradient id="emeraldRich" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0D5C34" />
            <stop offset="28%" stopColor="#178C4E" />
            <stop offset="56%" stopColor="#27B268" />
            <stop offset="82%" stopColor="#147A43" />
            <stop offset="100%" stopColor="#0A4B2A" />
          </linearGradient>

          <linearGradient id="emeraldDeepRight" x1="0%" y1="20%" x2="100%" y2="80%">
            <stop offset="0%" stopColor="#0B542F" />
            <stop offset="34%" stopColor="#16884C" />
            <stop offset="68%" stopColor="#24AD63" />
            <stop offset="100%" stopColor="#0F6B3A" />
          </linearGradient>

          {/* Translucent frosted mint-glass silk ribbons */}
          <linearGradient id="mintSilkA" x1="0%" y1="0%" x2="100%" y2="80%">
            <stop offset="0%" stopColor="#9CE6BC" stopOpacity="0.62" />
            <stop offset="45%" stopColor="#58C98A" stopOpacity="0.44" />
            <stop offset="100%" stopColor="#28A461" stopOpacity="0.32" />
          </linearGradient>

          <linearGradient id="mintSilkB" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#B8F0CE" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#65D195" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#2BA865" stopOpacity="0.28" />
          </linearGradient>

          {/* Metallic champagne-gold trim ribbon gradients */}
          <linearGradient id="goldSilk" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#B88A38" />
            <stop offset="26%" stopColor="#E9CC7F" />
            <stop offset="50%" stopColor="#FFF7D6" />
            <stop offset="74%" stopColor="#D6AE5A" />
            <stop offset="100%" stopColor="#A97C2F" />
          </linearGradient>

          <linearGradient id="goldThin" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#C89B48" stopOpacity="0.88" />
            <stop offset="45%" stopColor="#FFF5CC" stopOpacity="0.98" />
            <stop offset="75%" stopColor="#DFB864" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#B68736" stopOpacity="0.72" />
          </linearGradient>

          {/* Luminous warm specular flare */}
          <radialGradient id="sparkleGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="28%" stopColor="#FFF5CC" stopOpacity="0.85" />
            <stop offset="60%" stopColor="#E9C978" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#E9C978" stopOpacity="0" />
          </radialGradient>

          <filter id="silkShadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#0F5A33" floodOpacity="0.18" />
          </filter>

          <filter id="softBlur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
        </defs>

        {/* 1. Luminous airy mint-white backdrop */}
        <rect width="1600" height="900" fill="url(#bgCanvas)" />
        <rect width="1600" height="900" fill="url(#ambientTL)" />
        <rect width="1600" height="900" fill="url(#ambientBL)" />
        <rect width="1600" height="900" fill="url(#ambientBR)" />

        {/* 2. Subtle scientific / engineering molecular node constellations */}
        <g stroke="#78BE98" strokeWidth="1.25" strokeOpacity="0.42" fill="#88CBA6" fillOpacity="0.52">
          {/* Top-left network */}
          <path
            fill="none"
            d="M36 42 L94 26 L142 64 L118 118 L58 112 Z M94 26 L124 -8 M142 64 L196 52 M118 118 L158 164 M58 112 L14 148 M36 42 L8 10"
          />
          <circle cx="36" cy="42" r="3.6" />
          <circle cx="94" cy="26" r="4.2" />
          <circle cx="142" cy="64" r="3.4" />
          <circle cx="118" cy="118" r="4.5" />
          <circle cx="58" cy="112" r="3.2" />
          <circle cx="196" cy="52" r="3" />
          <circle cx="158" cy="164" r="3.2" />

          {/* Mid-left network */}
          <path
            fill="none"
            d="M28 408 L86 382 L138 422 L116 488 L46 498 Z M86 382 L106 334 M138 422 L192 406 M116 488 L164 532 M46 498 L12 536"
          />
          <circle cx="28" cy="408" r="3.2" />
          <circle cx="86" cy="382" r="4" />
          <circle cx="138" cy="422" r="3.6" />
          <circle cx="116" cy="488" r="4.2" />
          <circle cx="46" cy="498" r="3" />
          <circle cx="164" cy="532" r="2.8" />

          {/* Top-right network */}
          <path
            fill="none"
            d="M1426 54 L1488 28 L1554 58 L1538 124 L1466 132 Z M1488 28 L1514 -12 M1554 58 L1604 42 M1466 132 L1422 178 M1538 124 L1584 166"
          />
          <circle cx="1426" cy="54" r="3.4" />
          <circle cx="1488" cy="28" r="4.4" />
          <circle cx="1554" cy="58" r="3.5" />
          <circle cx="1538" cy="124" r="4" />
          <circle cx="1466" cy="132" r="3.4" />
          <circle cx="1422" cy="178" r="2.8" />

          {/* Bottom-right network */}
          <path
            fill="none"
            d="M1428 638 L1494 612 L1556 654 L1532 722 L1456 728 Z M1494 612 L1518 566 M1556 654 L1608 640 M1456 728 L1412 770 M1532 722 L1576 764"
          />
          <circle cx="1428" cy="638" r="3.4" />
          <circle cx="1494" cy="612" r="4.2" />
          <circle cx="1556" cy="654" r="3.5" />
          <circle cx="1532" cy="722" r="4" />
          <circle cx="1456" cy="728" r="3.2" />
        </g>

        {/* 3. Subtle dot matrix in bottom-left corner */}
        <g fill="#8AC5A4" fillOpacity="0.52">
          {dots.map((d) => (
            <circle key={d.key} cx={d.cx} cy={d.cy} r="2.8" />
          ))}
        </g>

        {/* 4. Soft translucent silk underlay waves across top & bottom */}
        <g className="ribbon-drift-slow">
          {/* Top-left wide frosted mint wave */}
          <path
            d="M-60 220 C 110 385, 225 130, 415 56 C 555 2, 700 40, 820 -25 L 710 -40 C 560 15, 425 -15, 275 52 C 130 116, 65 268, -60 165 Z"
            fill="url(#mintSilkA)"
          />
          {/* Top-right soft mist silk wave */}
          <path
            d="M1190 -30 C 1320 68, 1445 148, 1650 110 L 1650 205 C 1455 235, 1300 132, 1125 0 Z"
            fill="url(#mintSilkB)"
          />
          {/* Bottom continuous airy silk wave flowing beneath card */}
          <path
            d="M-60 715 C 210 785, 480 915, 815 842 C 1095 782, 1365 895, 1660 765 L 1660 930 L -60 930 Z"
            fill="url(#mintSilkA)"
            opacity="0.58"
          />
        </g>

        {/* 5. Top-left curling 3D emerald ribbon with gleaming champagne-gold edge */}
        <g className="ribbon-drift" filter="url(#silkShadow)">
          {/* Back pale mint curl */}
          <path
            d="M-50 248 C 40 345, 132 342, 185 245 C 228 166, 250 85, 365 55 C 460 30, 560 56, 675 -20 L 605 -32 C 505 26, 420 6, 326 36 C 218 70, 182 152, 146 226 C 106 308, 35 304, -50 206 Z"
            fill="url(#mintSilkB)"
          />
          {/* Main deep glossy emerald silk loop */}
          <path
            d="M-55 215 C 32 325, 128 320, 174 220 C 214 134, 240 52, 356 28 C 446 10, 545 36, 650 -24 L 670 6 C 555 68, 458 46, 366 68 C 276 89, 256 168, 210 250 C 154 352, 36 360, -55 268 Z"
            fill="url(#emeraldRich)"
          />
          {/* Glossy pale-mint highlight sheen inside emerald curve */}
          <path
            d="M-40 238 C 42 332, 134 328, 184 232 C 226 150, 254 68, 362 46 C 452 28, 548 50, 654 -8"
            fill="none"
            stroke="#9AF0BE"
            strokeOpacity="0.46"
            strokeWidth="3.5"
          />
          {/* Gleaming champagne-gold ribbon edge curling cleanly along the emerald loop */}
          <path
            d="M-55 262 C 36 362, 152 356, 210 252 C 258 168, 280 92, 370 68 C 458 44, 558 64, 676 4 L 672 18 C 556 78, 456 60, 372 82 C 288 104, 266 180, 218 264 C 156 374, 34 378, -55 280 Z"
            fill="url(#goldSilk)"
          />
          {/* Delicate thin inner gold thread */}
          <path
            d="M-50 206 C 35 304, 118 300, 162 212 C 204 128, 232 46, 346 22"
            fill="none"
            stroke="url(#goldThin)"
            strokeWidth="3"
          />
        </g>

        {/* 6. Bottom-left sweeping emerald & champagne-gold waves */}
        <g className="ribbon-drift" filter="url(#silkShadow)">
          {/* Deep sweeping bottom-left emerald fold */}
          <path
            d="M-60 568 C 78 552, 198 632, 294 745 C 365 828, 470 885, 620 910 L 420 925 C 295 882, 212 818, 146 742 C 74 660, 10 640, -60 662 Z"
            fill="url(#emeraldRich)"
          />
          {/* Translucent mint silk sweep overlapping bottom-left */}
          <path
            d="M-60 638 C 68 625, 164 686, 268 784 C 364 875, 505 908, 695 876 L 680 920 C 482 940, 342 904, 234 806 C 142 722, 52 678, -60 692 Z"
            fill="url(#mintSilkB)"
          />
          {/* Gold sweeping ribbon along upper edge of bottom-left wave */}
          <path
            d="M-60 554 C 82 542, 206 624, 304 738 C 378 824, 488 880, 645 905 L 622 918 C 470 890, 362 834, 290 748 C 194 636, 76 558, -60 572 Z"
            fill="url(#goldSilk)"
          />
          {/* Secondary thinner gold ribbon flowing diagonally below */}
          <path
            d="M-60 726 C 72 722, 186 780, 292 856 C 358 902, 430 922, 515 928 L 472 932 C 392 924, 326 902, 268 860 C 166 786, 62 738, -60 742 Z"
            fill="url(#goldThin)"
          />
        </g>

        {/* 7. Mid-right & bottom-right lush emerald silk waves + golden curves */}
        <g className="ribbon-drift" filter="url(#silkShadow)">
          {/* Upper-right translucent mint fold curving in from right */}
          <path
            d="M1660 220 C 1525 224, 1412 292, 1335 388 L 1380 432 C 1455 344, 1548 292, 1660 290 Z"
            fill="url(#mintSilkA)"
          />
          {/* Gleaming gold ribbon arcing smoothly across mid-right */}
          <path
            d="M1660 278 C 1544 278, 1444 338, 1344 436 L 1358 452 C 1454 358, 1550 300, 1660 296 Z"
            fill="url(#goldSilk)"
          />

          {/* Main sculptural deep-emerald silk fold on mid-right */}
          <path
            d="M1660 402 C 1522 372, 1416 420, 1330 518 C 1420 538, 1532 544, 1660 612 Z"
            fill="url(#emeraldDeepRight)"
          />
          {/* Luminous inner emerald-mint fold right underneath */}
          <path
            d="M1660 544 C 1525 504, 1415 510, 1326 575 C 1418 614, 1536 632, 1660 692 Z"
            fill="url(#mintSilkB)"
          />
          {/* Crisp metallic gold edge tracing the emerald ridge on the right */}
          <path
            d="M1660 518 C 1548 486, 1445 486, 1332 542 L 1336 558 C 1448 504, 1548 504, 1660 534 Z"
            fill="url(#goldSilk)"
          />

          {/* Sweeping bottom-right emerald & frosted mint tail */}
          <path
            d="M1660 688 C 1518 756, 1396 845, 1218 898 L 1358 928 C 1495 884, 1582 820, 1660 778 Z"
            fill="url(#emeraldRich)"
          />
          <path
            d="M1660 760 C 1538 824, 1412 882, 1255 920 L 1315 928 C 1460 894, 1564 840, 1660 788 Z"
            fill="url(#goldThin)"
          />
        </g>

        {/* 8. Soft luminous light glints along the gold folds */}
        <g className="ribbon-drift">
          <circle cx="240" cy="804" r="34" fill="url(#sparkleGlow)" />
          <circle cx="240" cy="804" r="4" fill="#FFFFFF" />

          <circle cx="1442" cy="522" r="32" fill="url(#sparkleGlow)" />
          <circle cx="1442" cy="522" r="4.2" fill="#FFFFFF" />

          <circle cx="1512" cy="316" r="24" fill="url(#sparkleGlow)" />
          <circle cx="1512" cy="316" r="3.2" fill="#FFFFFF" />

          <circle cx="176" cy="276" r="22" fill="url(#sparkleGlow)" />
          <circle cx="176" cy="276" r="3" fill="#FFFFFF" />
        </g>
      </svg>
    </div>
  );
}
