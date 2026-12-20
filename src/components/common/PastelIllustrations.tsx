export function AppLogo({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 512 512"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="logoBg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#132a24" />
        </linearGradient>
        <linearGradient id="logoAccent" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2dd4bf" />
          <stop offset="50%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#818cf8" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="128" fill="url(#logoBg)" />
      <circle cx="256" cy="256" r="160" stroke="#2dd4bf" strokeWidth="6" strokeOpacity="0.2" strokeDasharray="12 12" />
      <polygon
        points="256,160 340,210 340,305 256,355 172,305 172,210"
        fill="#134e4a"
        fillOpacity="0.4"
        stroke="url(#logoAccent)"
        strokeWidth="12"
        strokeLinejoin="round"
      />
      <polygon
        points="256,200 305,230 305,285 256,315 207,285 207,230"
        fill="#0f172a"
        stroke="#2dd4bf"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <path
        d="M 235 235 L 256 256 L 277 235 M 256 256 L 256 295 M 242 295 L 270 295"
        stroke="url(#logoAccent)"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="256" cy="256" r="6" fill="#ffffff" />
      <circle cx="340" cy="210" r="10" fill="#f472b6" />
      <circle cx="172" cy="210" r="10" fill="#2dd4bf" />
      <circle cx="256" cy="355" r="10" fill="#818cf8" />
    </svg>
  );
}

export function HomeHeroArt({ className = 'w-full h-44' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 540 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="hhMint" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ccfbf1" stopOpacity={0.8} />
          <stop offset="100%" stopColor="#5eead4" stopOpacity={0.2} />
        </linearGradient>
        <linearGradient id="hhRose" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fce7f3" stopOpacity={0.8} />
          <stop offset="100%" stopColor="#f472b6" stopOpacity={0.25} />
        </linearGradient>
        <linearGradient id="hhIndigo" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e0e7ff" stopOpacity={0.8} />
          <stop offset="100%" stopColor="#818cf8" stopOpacity={0.3} />
        </linearGradient>
        <linearGradient id="hhGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef3c7" stopOpacity={0.9} />
          <stop offset="100%" stopColor="#fbbf24" stopOpacity={0.2} />
        </linearGradient>
      </defs>

      {/* Floating isometric platforms in pastel tones */}
      <g transform="translate(40, 20)">
        {/* Left Neural Node Platform */}
        <path d="M 60 70 L 130 35 L 200 70 L 130 105 Z" fill="url(#hhMint)" stroke="#14b8a6" strokeWidth={1.5} />
        <path d="M 60 70 L 60 85 L 130 120 L 130 105 Z" fill="#0f766e" fillOpacity={0.3} />
        <path d="M 200 70 L 200 85 L 130 120 L 130 105 Z" fill="#0d9488" fillOpacity={0.2} />

        {/* Center Main OS Processor Platform */}
        <path d="M 180 100 L 270 55 L 360 100 L 270 145 Z" fill="url(#hhIndigo)" stroke="#6366f1" strokeWidth={2} />
        <path d="M 180 100 L 180 120 L 270 165 L 270 145 Z" fill="#4338ca" fillOpacity={0.4} />
        <path d="M 360 100 L 360 120 L 270 165 L 270 145 Z" fill="#4f46e5" fillOpacity={0.2} />

        {/* Right Memory Vault Platform */}
        <path d="M 340 70 L 410 35 L 480 70 L 410 105 Z" fill="url(#hhRose)" stroke="#ec4899" strokeWidth={1.5} />
        <path d="M 340 70 L 340 85 L 410 120 L 410 105 Z" fill="#be185d" fillOpacity={0.3} />
        <path d="M 480 70 L 480 85 L 410 120 L 410 105 Z" fill="#db2777" fillOpacity={0.2} />

        {/* Data pathways / connections */}
        <line x1="165" y1="88" x2="225" y2="78" stroke="#2dd4bf" strokeWidth={2} strokeDasharray="4 4" strokeOpacity={0.8} />
        <line x1="315" y1="78" x2="375" y2="88" stroke="#f472b6" strokeWidth={2} strokeDasharray="4 4" strokeOpacity={0.8} />

        {/* Central Core Hologram (Pastel Diamond) */}
        <polygon points="270,30 290,55 270,80 250,55" fill="url(#hhGold)" stroke="#f59e0b" strokeWidth={1.5} />
        <circle cx="270" cy="55" r="4" fill="#ffffff" />

        {/* Micro nodes */}
        <circle cx="130" cy="65" r="7" fill="#2dd4bf" />
        <circle cx="130" cy="65" r="3" fill="#ffffff" />
        <circle cx="410" cy="65" r="7" fill="#f472b6" />
        <circle cx="410" cy="65" r="3" fill="#ffffff" />

        {/* Floating particles */}
        <circle cx="90" cy="30" r="3" fill="#5eead4" opacity={0.7} />
        <circle cx="450" cy="30" r="3" fill="#f9a8d4" opacity={0.7} />
        <circle cx="270" cy="15" r="2.5" fill="#a5b4fc" opacity={0.8} />
      </g>
    </svg>
  );
}

export function StudiosArt({ className = 'w-full h-36' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 480 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="stMint" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#99f6e4" />
          <stop offset="100%" stopColor="#2dd4bf" />
        </linearGradient>
        <linearGradient id="stLavender" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e9d5ff" />
          <stop offset="100%" stopColor="#c084fc" />
        </linearGradient>
        <linearGradient id="stSky" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#bae6fd" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>
      </defs>

      {/* 3 Creative Cards / Studios Stack */}
      <rect x="50" y="30" width="100" height="75" rx="16" fill="url(#stMint)" fillOpacity={0.15} stroke="#14b8a6" strokeWidth={1.5} />
      <circle cx="100" cy="55" r="14" fill="#0f766e" fillOpacity={0.2} />
      <path d="M 94 55 L 106 55 M 100 49 L 100 61" stroke="#2dd4bf" strokeWidth={2.5} strokeLinecap="round" />
      <rect x="75" y="80" width="50" height="6" rx="3" fill="#2dd4bf" fillOpacity={0.5} />

      <rect x="190" y="20" width="100" height="85" rx="16" fill="url(#stLavender)" fillOpacity={0.2} stroke="#a855f7" strokeWidth={2} />
      <circle cx="240" cy="50" r="16" fill="#7e22ce" fillOpacity={0.25} />
      <polygon points="236,44 248,50 236,56" fill="#c084fc" />
      <rect x="210" y="76" width="60" height="7" rx="3.5" fill="#c084fc" fillOpacity={0.6} />
      <rect x="220" y="87" width="40" height="5" rx="2.5" fill="#c084fc" fillOpacity={0.3} />

      <rect x="330" y="30" width="100" height="75" rx="16" fill="url(#stSky)" fillOpacity={0.15} stroke="#0ea5e9" strokeWidth={1.5} />
      <circle cx="380" cy="55" r="14" fill="#0369a1" fillOpacity={0.2} />
      <path d="M 374 58 L 380 50 L 386 58" stroke="#38bdf8" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <rect x="355" y="80" width="50" height="6" rx="3" fill="#38bdf8" fillOpacity={0.5} />

      {/* Orbiting harmonic wave */}
      <path
        d="M 30 115 Q 140 135 240 110 T 450 115"
        stroke="#2dd4bf"
        strokeWidth={1.5}
        strokeDasharray="6 6"
        strokeOpacity={0.4}
      />
    </svg>
  );
}

export function BrainVaultArt({ className = 'w-full h-36' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 460 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="bvShield" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#14b8a6" stopOpacity={0.3} />
          <stop offset="100%" stopColor="#0f766e" stopOpacity={0.1} />
        </linearGradient>
      </defs>

      {/* Central Vault Hexagon */}
      <polygon
        points="230,20 285,45 285,100 230,125 175,100 175,45"
        fill="url(#bvShield)"
        stroke="#2dd4bf"
        strokeWidth={2}
      />
      {/* Inner Lock Core */}
      <circle cx="230" cy="72" r="22" fill="#0f172a" stroke="#5eead4" strokeWidth={2} />
      <rect x="223" y="68" width="14" height="12" rx="3" fill="#2dd4bf" />
      <path d="M 226 68 L 226 63 A 4 4 0 0 1 234 63 L 234 68" stroke="#2dd4bf" strokeWidth={2} fill="none" />

      {/* 4 Connected Memory Layer Nodes in Pastel Tones */}
      {/* 1: User Layer (Blush) */}
      <circle cx="100" cy="40" r="18" fill="#fdf2f8" stroke="#f472b6" strokeWidth={1.5} />
      <circle cx="100" cy="40" r="6" fill="#ec4899" />
      <line x1="118" y1="46" x2="175" y2="60" stroke="#f472b6" strokeWidth={1.5} strokeDasharray="3 3" />

      {/* 2: Project Layer (Sage/Mint) */}
      <circle cx="100" cy="100" r="18" fill="#f0fdfa" stroke="#2dd4bf" strokeWidth={1.5} />
      <circle cx="100" cy="100" r="6" fill="#0d9488" />
      <line x1="118" y1="94" x2="175" y2="85" stroke="#2dd4bf" strokeWidth={1.5} strokeDasharray="3 3" />

      {/* 3: App Layer (Lavender) */}
      <circle cx="360" cy="40" r="18" fill="#faf5ff" stroke="#c084fc" strokeWidth={1.5} />
      <circle cx="360" cy="40" r="6" fill="#9333ea" />
      <line x1="342" y1="46" x2="285" y2="60" stroke="#c084fc" strokeWidth={1.5} strokeDasharray="3 3" />

      {/* 4: Global Layer (Sky) */}
      <circle cx="360" cy="100" r="18" fill="#f0f9ff" stroke="#38bdf8" strokeWidth={1.5} />
      <circle cx="360" cy="100" r="6" fill="#0284c7" />
      <line x1="342" y1="94" x2="285" y2="85" stroke="#38bdf8" strokeWidth={1.5} strokeDasharray="3 3" />
    </svg>
  );
}

export function MonetizationArt({ className = 'w-full h-32' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 460 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="monetGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fbbf24" stopOpacity={0.3} />
          <stop offset="100%" stopColor="#f43f5e" stopOpacity={0.1} />
        </linearGradient>
      </defs>

      {/* Gumroad / Commercial Growth Badge */}
      <rect x="70" y="20" width="140" height="80" rx="16" fill="url(#monetGrad)" stroke="#f59e0b" strokeWidth={1.5} />
      <circle cx="105" cy="50" r="14" fill="#d97706" fillOpacity={0.2} />
      <path d="M 101 44 L 109 50 L 101 56" stroke="#f59e0b" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
      <rect x="128" y="44" width="60" height="6" rx="3" fill="#f59e0b" />
      <rect x="128" y="55" width="40" height="5" rx={2.5} fill="#f59e0b" fillOpacity={0.5} />
      <rect x="90" y="76" width="98" height="12" rx="6" fill="#f59e0b" fillOpacity={0.2} />

      {/* License Certificate & Google Policy Safe Shield */}
      <rect x="250" y="20" width="140" height="80" rx="16" fill="#f0fdf4" fillOpacity={0.08} stroke="#10b981" strokeWidth={1.5} />
      <circle cx="285" cy="50" r="14" fill="#059669" fillOpacity={0.2} />
      <path d="M 280 50 L 284 54 L 291 46" stroke="#10b981" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
      <rect x="308" y="44" width="60" height="6" rx="3" fill="#10b981" />
      <rect x="308" y="55" width="45" height="5" rx={2.5} fill="#10b981" fillOpacity={0.5} />
      <rect x="270" y="76" width="98" height="12" rx="6" fill="#10b981" fillOpacity={0.2} />

      {/* Connector */}
      <path d="M 210 60 L 250 60" stroke="#f59e0b" strokeWidth={2} strokeDasharray="4 4" />
    </svg>
  );
}
