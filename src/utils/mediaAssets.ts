import barberAppLogo from '../assets/barber-app-logo.png';
import barberShavingGif from '../assets/barber-shaving-loader.gif';

function toSvgDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

export const BRAND_LOGO_BARBER = barberAppLogo;
export const BARBER_SHAVING_GIF = barberShavingGif;

export const BRAND_LOGO_NAILS = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
  <rect width="120" height="120" rx="28" fill="#111318"/>
  <rect x="8" y="8" width="104" height="104" rx="22" stroke="#FACC15" stroke-opacity="0.45" stroke-width="2.5"/>
  <path d="M60 24C48 40 42 54 42 68C42 79 50 88 60 88C70 88 78 79 78 68C78 54 72 40 60 24Z" fill="#FACC15"/>
  <path d="M60 38C55 48 53 58 53 67C53 73 56 78 60 78" stroke="#111318" stroke-width="4" stroke-linecap="round"/>
  <circle cx="84" cy="36" r="5" fill="#FFFFFF"/>
</svg>
`);

export const HERO_BARBERSHOP = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" fill="none">
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="960" y2="540" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0E1015"/>
      <stop offset="55%" stop-color="#1A1D24"/>
      <stop offset="100%" stop-color="#272B36"/>
    </linearGradient>
    <linearGradient id="mirror" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.20"/>
      <stop offset="100%" stop-color="#FACC15" stop-opacity="0.06"/>
    </linearGradient>
    <radialGradient id="glow1" cx="50%" cy="20%" r="55%">
      <stop offset="0%" stop-color="#FACC15" stop-opacity="0.26"/>
      <stop offset="100%" stop-color="#FACC15" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="960" height="540" fill="url(#wall)"/>
  <rect width="960" height="540" fill="url(#glow1)"/>
  <rect x="0" y="395" width="960" height="145" fill="#0A0B0E"/>
  <line x1="0" y1="395" x2="960" y2="395" stroke="#FACC15" stroke-opacity="0.32" stroke-width="2"/>
  <g>
    <rect x="95" y="70" width="210" height="275" rx="22" fill="url(#mirror)" stroke="#FACC15" stroke-opacity="0.45" stroke-width="2.5"/>
    <path d="M120 96L190 295" stroke="#FFFFFF" stroke-opacity="0.14" stroke-width="18" stroke-linecap="round"/>
    <rect x="375" y="70" width="210" height="275" rx="22" fill="url(#mirror)" stroke="#FACC15" stroke-opacity="0.65" stroke-width="3"/>
    <path d="M405 96L475 295" stroke="#FFFFFF" stroke-opacity="0.18" stroke-width="18" stroke-linecap="round"/>
    <rect x="655" y="70" width="210" height="275" rx="22" fill="url(#mirror)" stroke="#FACC15" stroke-opacity="0.45" stroke-width="2.5"/>
    <path d="M685 96L755 295" stroke="#FFFFFF" stroke-opacity="0.14" stroke-width="18" stroke-linecap="round"/>
  </g>
  <line x1="200" y1="0" x2="200" y2="54" stroke="#FACC15" stroke-opacity="0.55" stroke-width="2"/>
  <ellipse cx="200" cy="58" rx="22" ry="8" fill="#FDE047"/>
  <line x1="480" y1="0" x2="480" y2="54" stroke="#FACC15" stroke-opacity="0.55" stroke-width="2"/>
  <ellipse cx="480" cy="58" rx="22" ry="8" fill="#FDE047"/>
  <line x1="760" y1="0" x2="760" y2="54" stroke="#FACC15" stroke-opacity="0.55" stroke-width="2"/>
  <ellipse cx="760" cy="58" rx="22" ry="8" fill="#FDE047"/>
  <rect x="80" y="346" width="800" height="16" rx="8" fill="#171A21" stroke="#FACC15" stroke-opacity="0.28"/>
  <rect x="132" y="314" width="16" height="32" rx="4" fill="#FFFFFF" fill-opacity="0.85"/>
  <rect x="154" y="322" width="14" height="24" rx="4" fill="#FACC15"/>
  <rect x="424" y="312" width="18" height="34" rx="5" fill="#FFFFFF" fill-opacity="0.9"/>
  <rect x="448" y="320" width="16" height="26" rx="4" fill="#FACC15" fill-opacity="0.85"/>
  <g>
    <rect x="155" y="255" width="90" height="105" rx="20" fill="#171A21" stroke="#FACC15" stroke-opacity="0.6" stroke-width="2"/>
    <rect x="145" y="352" width="110" height="22" rx="10" fill="#0D0F14"/>
    <rect x="193" y="374" width="14" height="44" fill="#D4D4D8"/>
    <ellipse cx="200" cy="422" rx="44" ry="9" fill="#FACC15" fill-opacity="0.45"/>

    <rect x="435" y="248" width="90" height="112" rx="20" fill="#1E222B" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="2"/>
    <rect x="425" y="352" width="110" height="22" rx="10" fill="#0D0F14"/>
    <rect x="473" y="374" width="14" height="44" fill="#F4F4F5"/>
    <ellipse cx="480" cy="422" rx="44" ry="9" fill="#FACC15" fill-opacity="0.65"/>

    <rect x="715" y="255" width="90" height="105" rx="20" fill="#171A21" stroke="#FACC15" stroke-opacity="0.6" stroke-width="2"/>
    <rect x="705" y="352" width="110" height="22" rx="10" fill="#0D0F14"/>
    <rect x="753" y="374" width="14" height="44" fill="#D4D4D8"/>
    <ellipse cx="760" cy="422" rx="44" ry="9" fill="#FACC15" fill-opacity="0.45"/>
  </g>
</svg>
`);

export const HERO_NAIL_STUDIO = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" fill="none">
  <defs>
    <linearGradient id="nwall" x1="0" y1="0" x2="960" y2="540" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#111318"/>
      <stop offset="60%" stop-color="#22252E"/>
      <stop offset="100%" stop-color="#333742"/>
    </linearGradient>
    <radialGradient id="nglow" cx="68%" cy="28%" r="52%">
      <stop offset="0%" stop-color="#FACC15" stop-opacity="0.30"/>
      <stop offset="100%" stop-color="#FACC15" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="960" height="540" fill="url(#nwall)"/>
  <rect width="960" height="540" fill="url(#nglow)"/>
  <rect x="0" y="385" width="960" height="155" fill="#FFFFFF" fill-opacity="0.1"/>
  <path d="M130 340V165C130 107 177 60 235 60C293 60 340 107 340 165V340H130Z" fill="#FFFFFF" fill-opacity="0.08" stroke="#FACC15" stroke-opacity="0.55" stroke-width="2.5"/>
  <line x1="150" y1="190" x2="320" y2="190" stroke="#FACC15" stroke-opacity="0.4" stroke-width="3"/>
  <line x1="150" y1="265" x2="320" y2="265" stroke="#FACC15" stroke-opacity="0.4" stroke-width="3"/>
  <rect x="172" y="158" width="16" height="32" rx="4" fill="#FACC15"/>
  <rect x="198" y="154" width="16" height="36" rx="4" fill="#FFFFFF"/>
  <rect x="224" y="160" width="16" height="30" rx="4" fill="#FDE047"/>
  <rect x="250" y="156" width="16" height="34" rx="4" fill="#E4E4E7"/>
  <rect x="420" y="310" width="420" height="22" rx="11" fill="#FFFFFF" fill-opacity="0.95"/>
  <rect x="470" y="332" width="16" height="130" rx="6" fill="#FACC15" fill-opacity="0.8"/>
  <rect x="774" y="332" width="16" height="130" rx="6" fill="#FACC15" fill-opacity="0.8"/>
  <path d="M680 310V220C680 198 698 180 720 180H755" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>
  <rect x="735" y="172" width="48" height="16" rx="8" fill="#FACC15"/>
</svg>
`);

export function createServiceIllustration(kind: 'fade' | 'beard' | 'combo' | 'facial' | 'kids' | 'manicure' | 'gel' | 'pedicure'): string {
  const configs: Record<typeof kind, { bg1: string; bg2: string; iconSvg: string }> = {
    fade: {
      bg1: '#111318',
      bg2: '#252833',
      iconSvg: `
        <circle cx="280" cy="145" r="95" fill="#FACC15" fill-opacity="0.10"/>
        <path d="M195 95L285 205M285 95L195 205" stroke="#FFFFFF" stroke-width="11" stroke-linecap="round"/>
        <circle cx="195" cy="205" r="18" stroke="#FACC15" stroke-width="8"/>
        <circle cx="285" cy="205" r="18" stroke="#FACC15" stroke-width="8"/>
        <rect x="330" y="108" width="26" height="92" rx="10" fill="#FFFFFF" fill-opacity="0.92"/>
        <path d="M334 108V94M343 108V92M352 108V94" stroke="#FACC15" stroke-width="4" stroke-linecap="round"/>
      `,
    },
    beard: {
      bg1: '#14171F',
      bg2: '#2A2E3B',
      iconSvg: `
        <circle cx="240" cy="150" r="92" fill="#FACC15" fill-opacity="0.10"/>
        <path d="M175 130C175 182 204 218 240 218C276 218 305 182 305 130" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round"/>
        <path d="M195 148C208 164 272 164 285 148" stroke="#FACC15" stroke-width="7" stroke-linecap="round"/>
        <rect x="318" y="110" width="16" height="95" rx="8" fill="#FACC15" transform="rotate(18 318 110)"/>
      `,
    },
    combo: {
      bg1: '#0E1015',
      bg2: '#232732',
      iconSvg: `
        <circle cx="240" cy="150" r="98" fill="#FACC15" fill-opacity="0.12"/>
        <rect x="145" y="102" width="84" height="106" rx="18" fill="#FFFFFF" fill-opacity="0.10" stroke="#FACC15" stroke-opacity="0.55" stroke-width="2"/>
        <rect x="251" y="102" width="84" height="106" rx="18" fill="#FACC15" fill-opacity="0.18" stroke="#FFFFFF" stroke-opacity="0.5" stroke-width="2"/>
        <path d="M168 135L206 175M206 135L168 175" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"/>
        <path d="M273 145C273 166 283 180 293 180C303 180 313 166 313 145" stroke="#FACC15" stroke-width="7" stroke-linecap="round"/>
      `,
    },
    facial: {
      bg1: '#151821',
      bg2: '#2B303D',
      iconSvg: `
        <circle cx="240" cy="150" r="90" fill="#FFFFFF" fill-opacity="0.08"/>
        <path d="M180 175C180 142 206 115 240 115C274 115 300 142 300 175" fill="#FACC15" fill-opacity="0.28"/>
        <circle cx="215" cy="108" r="10" fill="#FACC15"/>
        <circle cx="255" cy="96" r="14" fill="#FFFFFF" fill-opacity="0.85"/>
        <rect x="172" y="176" width="136" height="22" rx="11" fill="#FFFFFF" fill-opacity="0.92"/>
      `,
    },
    kids: {
      bg1: '#1A1D26',
      bg2: '#313644',
      iconSvg: `
        <circle cx="240" cy="150" r="88" fill="#FACC15" fill-opacity="0.14"/>
        <circle cx="240" cy="136" r="36" fill="#FACC15"/>
        <path d="M188 214C198 186 218 176 240 176C262 176 282 186 292 214" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round"/>
      `,
    },
    manicure: {
      bg1: '#111318',
      bg2: '#282C36',
      iconSvg: `
        <circle cx="240" cy="150" r="90" fill="#FACC15" fill-opacity="0.12"/>
        <rect x="188" y="106" width="22" height="88" rx="11" fill="#FFFFFF"/>
        <rect x="220" y="92" width="22" height="102" rx="11" fill="#FACC15"/>
        <rect x="252" y="100" width="22" height="94" rx="11" fill="#FFFFFF"/>
        <rect x="284" y="116" width="20" height="78" rx="10" fill="#FEF08A"/>
      `,
    },
    gel: {
      bg1: '#15171E',
      bg2: '#2D313D',
      iconSvg: `
        <circle cx="240" cy="150" r="92" fill="#FACC15" fill-opacity="0.12"/>
        <rect x="206" y="120" width="68" height="88" rx="14" fill="#FFFFFF"/>
        <rect x="226" y="84" width="28" height="38" rx="6" fill="#111318"/>
        <circle cx="240" cy="164" r="16" fill="#FACC15"/>
      `,
    },
    pedicure: {
      bg1: '#12141A',
      bg2: '#262A34',
      iconSvg: `
        <circle cx="240" cy="150" r="90" fill="#FFFFFF" fill-opacity="0.08"/>
        <path d="M170 182C195 160 285 160 310 182" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round"/>
        <circle cx="205" cy="135" r="14" fill="#FACC15"/>
        <circle cx="245" cy="122" r="18" fill="#FFFFFF" fill-opacity="0.88"/>
        <circle cx="282" cy="138" r="11" fill="#FACC15" fill-opacity="0.8"/>
      `,
    },
  };
  const cfg = configs[kind];
  return toSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 300" fill="none">
      <defs>
        <linearGradient id="sg" x1="0" y1="0" x2="480" y2="300" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="${cfg.bg1}"/>
          <stop offset="100%" stop-color="${cfg.bg2}"/>
        </linearGradient>
      </defs>
      <rect width="480" height="300" fill="url(#sg)"/>
      ${cfg.iconSvg}
    </svg>
  `);
}

export function createPortraitAvatar(initials: string, skin: string, hair: string, bg: string, shirt: string): string {
  return toSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none">
      <defs>
        <linearGradient id="abg" x1="0" y1="0" x2="200" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="${bg}"/>
          <stop offset="100%" stop-color="#111318"/>
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#abg)"/>
      <circle cx="155" cy="40" r="55" fill="#FACC15" fill-opacity="0.12"/>
      <path d="M35 200C38 158 64 140 100 140C136 140 162 158 165 200H35Z" fill="${shirt}"/>
      <rect x="86" y="118" width="28" height="30" rx="12" fill="${skin}"/>
      <ellipse cx="100" cy="92" rx="34" ry="40" fill="${skin}"/>
      <path d="M64 84C64 56 80 42 102 42C126 42 138 58 136 86C128 68 112 64 98 66C82 68 72 74 64 84Z" fill="${hair}"/>
      <circle cx="88" cy="92" r="3" fill="#111318" fill-opacity="0.75"/>
      <circle cx="112" cy="92" r="3" fill="#111318" fill-opacity="0.75"/>
      <path d="M92 108C96 112 104 112 108 108" stroke="#111318" stroke-opacity="0.55" stroke-width="2.5" stroke-linecap="round"/>
      <rect x="136" y="148" width="48" height="24" rx="12" fill="#FACC15"/>
      <text x="160" y="164" text-anchor="middle" font-family="Inter, sans-serif" font-size="11" font-weight="800" fill="#111318">${initials}</text>
    </svg>
  `);
}

export const PRESET_AVATARS = {
  pro1: createPortraitAvatar('CM', '#E5B89B', '#111318', '#272B36', '#111318'),
  pro2: createPortraitAvatar('AR', '#D49E7A', '#2B1F1B', '#2F333F', '#181B22'),
  pro3: createPortraitAvatar('VL', '#F0C7B1', '#3B2820', '#383C4A', '#111318'),
  pro4: createPortraitAvatar('DS', '#C88D6B', '#1A1D24', '#232630', '#111318'),
  client1: createPortraitAvatar('MM', '#E4B494', '#1F2430', '#272B36', '#111318'),
  client2: createPortraitAvatar('LR', '#F2CCB6', '#4A2C22', '#353947', '#181B22'),
  client3: createPortraitAvatar('CG', '#D19977', '#111318', '#2A2E39', '#14171F'),
  client4: createPortraitAvatar('SV', '#EAC0A7', '#2F231E', '#303440', '#111318'),
  client5: createPortraitAvatar('JP', '#C78B67', '#1B1D24', '#222631', '#111318'),
  client6: createPortraitAvatar('AM', '#F4D1BC', '#5D3A29', '#343846', '#181B22'),
};

export const SERVICE_MEDIA = {
  fade: createServiceIllustration('fade'),
  beard: createServiceIllustration('beard'),
  combo: createServiceIllustration('combo'),
  facial: createServiceIllustration('facial'),
  kids: createServiceIllustration('kids'),
  manicure: createServiceIllustration('manicure'),
  gel: createServiceIllustration('gel'),
  pedicure: createServiceIllustration('pedicure'),
};
