/* Small flat illustrations that give each coloured screen header its own character. */

export function FoodArt() {
  return (
    <svg viewBox="0 0 150 130" focusable="false">
      <path
        d="M58 28 c-6 -8 6 -12 0 -20 M78 24 c-6 -8 6 -12 0 -20"
        fill="none"
        stroke="#FFF6E6"
        stroke-width="3"
        stroke-linecap="round"
      />
      <path d="M86 48 L146 8" stroke="#1D1A16" stroke-width="4.5" stroke-linecap="round" />
      <path d="M96 52 L150 22" stroke="#1D1A16" stroke-width="4.5" stroke-linecap="round" />
      <path d="M22 62 C 28 30 122 30 128 62 Z" fill="#FFF8EA" />
      <path d="M92 44 C 100 34 114 36 118 46 C 108 50 98 50 92 44 Z" fill="#2F7D4F" />
      <path d="M8 60 H142 C 142 98 112 122 75 122 C 38 122 8 98 8 60 Z" fill="#B3261E" />
      <path d="M8 60 H142 C 142 64 142 68 141 70 H9 C 8 68 8 64 8 60 Z" fill="#1D1A16" />
      <path
        d="M30 90 q7 -9 14 0 t14 0 t14 0 t14 0 t14 0 t14 0"
        fill="none"
        stroke="#FBD97A"
        stroke-width="2.5"
        stroke-linecap="round"
      />
    </svg>
  );
}

export function ShowArt() {
  return (
    <svg viewBox="0 0 150 130" focusable="false">
      <g transform="rotate(-16 75 70)">
        <rect x="26" y="26" width="92" height="76" rx="10" fill="#F0A81C" />
      </g>
      <g transform="rotate(-3 75 70)">
        <rect x="30" y="26" width="92" height="76" rx="10" fill="#D2392C" />
      </g>
      <g transform="rotate(11 75 70)">
        <rect x="34" y="26" width="92" height="76" rx="10" fill="#FFF8EA" />
        <path
          d="M48 48 h52 M48 62 h64 M48 76 h36"
          stroke="#222C63"
          stroke-width="5"
          stroke-linecap="round"
        />
      </g>
    </svg>
  );
}

export function MoneyArt() {
  return (
    <svg viewBox="0 0 150 130" focusable="false">
      <g transform="rotate(-14 75 65)">
        <rect x="12" y="38" width="126" height="56" rx="6" fill="#8FD0D4" />
        <circle
          cx="104"
          cy="66"
          r="19"
          fill="none"
          stroke="#FFF8EA"
          stroke-width="2"
          opacity="0.7"
        />
      </g>
      <g transform="rotate(7 75 65)">
        <rect x="12" y="38" width="126" height="56" rx="6" fill="#FFF8EA" />
        <rect
          x="18"
          y="44"
          width="114"
          height="44"
          rx="3"
          fill="none"
          stroke="#0F5C4A"
          stroke-width="1.5"
        />
        <circle cx="75" cy="66" r="15" fill="#F0A81C" />
        <path
          d="M81 57 v15 M81 72 a6 6 0 1 1 0 -6 M72 77 h10 M78 59 h6"
          fill="none"
          stroke="#1D1A16"
          stroke-width="2"
          stroke-linecap="round"
        />
      </g>
    </svg>
  );
}

export function HelpArt() {
  return (
    <svg viewBox="0 0 150 130" focusable="false">
      <g transform="rotate(20 80 65)">
        <circle cx="80" cy="65" r="44" fill="none" stroke="#FFF8EA" stroke-width="26" />
        <circle
          cx="80"
          cy="65"
          r="44"
          fill="none"
          stroke="#F0A81C"
          stroke-width="26"
          stroke-dasharray="34.56 34.56"
        />
      </g>
    </svg>
  );
}
