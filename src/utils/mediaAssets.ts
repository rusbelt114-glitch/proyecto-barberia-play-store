import barberAppLogo from '../assets/barber-app-logo.png';
import barberShavingGif from '../assets/barber-shaving-loader.gif';
import serviceFadeImg from '../assets/service-fade.webp';
import serviceBeardImg from '../assets/service-beard.webp';
import serviceComboImg from '../assets/service-combo.webp';
import serviceFacialImg from '../assets/service-facial.webp';
import serviceScissorsImg from '../assets/service-scissors.webp';
import serviceManicureImg from '../assets/service-manicure.webp';
import servicePedicureImg from '../assets/service-pedicure.webp';

function toSvgDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

export const BRAND_LOGO_BARBER = barberAppLogo;
export const BARBER_SHAVING_GIF = barberShavingGif;

export const BRAND_LOGO_NAILS = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
  <rect width="120" height="120" rx="28" fill="#131313"/>
  <rect x="8" y="8" width="104" height="104" rx="22" stroke="#E63D3A" stroke-opacity="0.55" stroke-width="2.5"/>
  <path d="M60 24C48 40 42 54 42 68C42 79 50 88 60 88C70 88 78 79 78 68C78 54 72 40 60 24Z" fill="#E63D3A"/>
  <path d="M60 38C55 48 53 58 53 67C53 73 56 78 60 78" stroke="#131313" stroke-width="4" stroke-linecap="round"/>
  <circle cx="84" cy="36" r="5" fill="#F2F2F2"/>
</svg>
`);

export const HERO_BARBERSHOP = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" fill="none">
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="960" y2="540" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#131313"/>
      <stop offset="55%" stop-color="#1F1F1F"/>
      <stop offset="100%" stop-color="#2D2C2A"/>
    </linearGradient>
    <linearGradient id="mirror" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#F2F2F2" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#E63D3A" stop-opacity="0.08"/>
    </linearGradient>
    <radialGradient id="glow1" cx="50%" cy="20%" r="55%">
      <stop offset="0%" stop-color="#E63D3A" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#E63D3A" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="960" height="540" fill="url(#wall)"/>
  <rect width="960" height="540" fill="url(#glow1)"/>
  <rect x="0" y="395" width="960" height="145" fill="#0B0B0B"/>
  <line x1="0" y1="395" x2="960" y2="395" stroke="#E63D3A" stroke-opacity="0.45" stroke-width="2"/>
  <g>
    <rect x="95" y="70" width="210" height="275" rx="22" fill="url(#mirror)" stroke="#DAD9D4" stroke-opacity="0.45" stroke-width="2.5"/>
    <path d="M120 96L190 295" stroke="#F2F2F2" stroke-opacity="0.14" stroke-width="18" stroke-linecap="round"/>
    <rect x="375" y="70" width="210" height="275" rx="22" fill="url(#mirror)" stroke="#E63D3A" stroke-opacity="0.7" stroke-width="3"/>
    <path d="M405 96L475 295" stroke="#F2F2F2" stroke-opacity="0.18" stroke-width="18" stroke-linecap="round"/>
    <rect x="655" y="70" width="210" height="275" rx="22" fill="url(#mirror)" stroke="#DAD9D4" stroke-opacity="0.45" stroke-width="2.5"/>
    <path d="M685 96L755 295" stroke="#F2F2F2" stroke-opacity="0.14" stroke-width="18" stroke-linecap="round"/>
  </g>
  <line x1="200" y1="0" x2="200" y2="54" stroke="#E63D3A" stroke-opacity="0.55" stroke-width="2"/>
  <ellipse cx="200" cy="58" rx="22" ry="8" fill="#E63D3A"/>
  <line x1="480" y1="0" x2="480" y2="54" stroke="#E63D3A" stroke-opacity="0.65" stroke-width="2"/>
  <ellipse cx="480" cy="58" rx="22" ry="8" fill="#F2F2F2"/>
  <line x1="760" y1="0" x2="760" y2="54" stroke="#E63D3A" stroke-opacity="0.55" stroke-width="2"/>
  <ellipse cx="760" cy="58" rx="22" ry="8" fill="#E63D3A"/>
  <rect x="80" y="346" width="800" height="16" rx="8" fill="#1C1C1C" stroke="#DAD9D4" stroke-opacity="0.28"/>
  <g>
    <rect x="155" y="255" width="90" height="105" rx="20" fill="#1B1B1B" stroke="#DAD9D4" stroke-opacity="0.45" stroke-width="2"/>
    <rect x="145" y="352" width="110" height="22" rx="10" fill="#0B0B0B"/>
    <rect x="193" y="374" width="14" height="44" fill="#DAD9D4"/>
    <ellipse cx="200" cy="422" rx="44" ry="9" fill="#E63D3A" fill-opacity="0.45"/>

    <rect x="435" y="248" width="90" height="112" rx="20" fill="#232323" stroke="#E63D3A" stroke-opacity="0.7" stroke-width="2"/>
    <rect x="425" y="352" width="110" height="22" rx="10" fill="#0B0B0B"/>
    <rect x="473" y="374" width="14" height="44" fill="#F2F2F2"/>
    <ellipse cx="480" cy="422" rx="44" ry="9" fill="#E63D3A" fill-opacity="0.75"/>

    <rect x="715" y="255" width="90" height="105" rx="20" fill="#1B1B1B" stroke="#DAD9D4" stroke-opacity="0.45" stroke-width="2"/>
    <rect x="705" y="352" width="110" height="22" rx="10" fill="#0B0B0B"/>
    <rect x="753" y="374" width="14" height="44" fill="#DAD9D4"/>
    <ellipse cx="760" cy="422" rx="44" ry="9" fill="#E63D3A" fill-opacity="0.45"/>
  </g>
</svg>
`);

export const HERO_NAIL_STUDIO = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" fill="none">
  <defs>
    <linearGradient id="nwall" x1="0" y1="0" x2="960" y2="540" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#131313"/>
      <stop offset="60%" stop-color="#222120"/>
      <stop offset="100%" stop-color="#353431"/>
    </linearGradient>
    <radialGradient id="nglow" cx="68%" cy="28%" r="52%">
      <stop offset="0%" stop-color="#E63D3A" stop-opacity="0.30"/>
      <stop offset="100%" stop-color="#E63D3A" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="960" height="540" fill="url(#nwall)"/>
  <rect width="960" height="540" fill="url(#nglow)"/>
  <rect x="0" y="385" width="960" height="155" fill="#F2F2F2" fill-opacity="0.1"/>
  <path d="M130 340V165C130 107 177 60 235 60C293 60 340 107 340 165V340H130Z" fill="#F2F2F2" fill-opacity="0.08" stroke="#E63D3A" stroke-opacity="0.6" stroke-width="2.5"/>
  <line x1="150" y1="190" x2="320" y2="190" stroke="#DAD9D4" stroke-opacity="0.4" stroke-width="3"/>
  <line x1="150" y1="265" x2="320" y2="265" stroke="#DAD9D4" stroke-opacity="0.4" stroke-width="3"/>
  <rect x="172" y="158" width="16" height="32" rx="4" fill="#E63D3A"/>
  <rect x="198" y="154" width="16" height="36" rx="4" fill="#F2F2F2"/>
  <rect x="224" y="160" width="16" height="30" rx="4" fill="#DAD9D4"/>
  <rect x="250" y="156" width="16" height="34" rx="4" fill="#9D9C98"/>
  <rect x="420" y="310" width="420" height="22" rx="11" fill="#F2F2F2" fill-opacity="0.95"/>
  <rect x="470" y="332" width="16" height="130" rx="6" fill="#E63D3A" fill-opacity="0.85"/>
  <rect x="774" y="332" width="16" height="130" rx="6" fill="#E63D3A" fill-opacity="0.85"/>
  <path d="M680 310V220C680 198 698 180 720 180H755" stroke="#F2F2F2" stroke-width="6" stroke-linecap="round"/>
  <rect x="735" y="172" width="48" height="16" rx="8" fill="#E63D3A"/>
</svg>
`);

export const SERVICE_MEDIA = {
  fade: serviceFadeImg,
  beard: serviceBeardImg,
  combo: serviceComboImg,
  facial: serviceFacialImg,
  kids: serviceScissorsImg,
  manicure: serviceManicureImg,
  gel: serviceManicureImg,
  pedicure: servicePedicureImg,
};

export function createAvatarSvg(initials: string, bg: string, fg = '#F2F2F2'): string {
  return toSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <rect width="120" height="120" rx="32" fill="${bg}"/>
      <circle cx="60" cy="46" r="19" fill="${fg}" fill-opacity="0.22"/>
      <path d="M28 102C32 82 44 74 60 74C76 74 88 82 92 102" fill="${fg}" fill-opacity="0.22"/>
      <text x="60" y="70" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="36" font-weight="800" fill="${fg}">${initials}</text>
    </svg>
  `);
}

export const PRESET_AVATARS = {
  pro1: createAvatarSvg('CM', '#131313', '#E63D3A'),
  pro2: createAvatarSvg('AR', '#E63D3A', '#FFFFFF'),
  pro3: createAvatarSvg('VL', '#2D2C2A', '#F2F2F2'),
  pro4: createAvatarSvg('DS', '#9D9C98', '#131313'),
  client1: createAvatarSvg('MM', '#131313', '#F2F2F2'),
  client2: createAvatarSvg('LR', '#E63D3A', '#FFFFFF'),
  client3: createAvatarSvg('CG', '#3A3937', '#F2F2F2'),
  client4: createAvatarSvg('SV', '#DAD9D4', '#131313'),
  client5: createAvatarSvg('JP', '#131313', '#E63D3A'),
  client6: createAvatarSvg('AM', '#9D9C98', '#FFFFFF'),
};
