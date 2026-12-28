function toSvgDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

export const BRAND_LOGO_BARBER = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
  <rect width="120" height="120" rx="28" fill="#303D83"/>
  <rect x="8" y="8" width="104" height="104" rx="22" stroke="#E8EBFA" stroke-opacity="0.22" stroke-width="2"/>
  <path d="M40 32L80 88M80 32L40 88" stroke="#FFFFFF" stroke-width="6.5" stroke-linecap="round"/>
  <circle cx="40" cy="88" r="10" stroke="#E8EBFA" stroke-width="5"/>
  <circle cx="80" cy="88" r="10" stroke="#E8EBFA" stroke-width="5"/>
  <circle cx="60" cy="36" r="5" fill="#22A66F"/>
</svg>
`);

export const BRAND_LOGO_NAILS = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
  <rect width="120" height="120" rx="28" fill="#4655A5"/>
  <rect x="8" y="8" width="104" height="104" rx="22" stroke="#E8EBFA" stroke-opacity="0.25" stroke-width="2"/>
  <path d="M60 24C48 40 42 54 42 68C42 79 50 88 60 88C70 88 78 79 78 68C78 54 72 40 60 24Z" fill="#E8EBFA" fill-opacity="0.92"/>
  <path d="M60 38C55 48 53 58 53 67C53 73 56 78 60 78" stroke="#303D83" stroke-width="4" stroke-linecap="round"/>
  <circle cx="84" cy="36" r="5" fill="#22A66F"/>
</svg>
`);

export const HERO_BARBERSHOP = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" fill="none">
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="960" y2="540" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#1E2547"/>
      <stop offset="55%" stop-color="#2D3975"/>
      <stop offset="100%" stop-color="#4655A5"/>
    </linearGradient>
    <linearGradient id="mirror" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#E8EBFA" stop-opacity="0.26"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.06"/>
    </linearGradient>
    <radialGradient id="glow1" cx="50%" cy="20%" r="55%">
      <stop offset="0%" stop-color="#FFE6B8" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="#FFE6B8" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="960" height="540" fill="url(#wall)"/>
  <rect width="960" height="540" fill="url(#glow1)"/>
  <!-- Architectural wall panels -->
  <rect x="0" y="395" width="960" height="145" fill="#171C33"/>
  <line x1="0" y1="395" x2="960" y2="395" stroke="#E8EBFA" stroke-opacity="0.18" stroke-width="2"/>
  <!-- Three sleek mirrors with soft rim lighting -->
  <g>
    <rect x="95" y="70" width="210" height="275" rx="22" fill="url(#mirror)" stroke="#E8EBFA" stroke-opacity="0.45" stroke-width="3"/>
    <path d="M120 96L190 295" stroke="#FFFFFF" stroke-opacity="0.14" stroke-width="18" stroke-linecap="round"/>
    <rect x="375" y="70" width="210" height="275" rx="22" fill="url(#mirror)" stroke="#E8EBFA" stroke-opacity="0.55" stroke-width="3"/>
    <path d="M405 96L475 295" stroke="#FFFFFF" stroke-opacity="0.18" stroke-width="18" stroke-linecap="round"/>
    <rect x="655" y="70" width="210" height="275" rx="22" fill="url(#mirror)" stroke="#E8EBFA" stroke-opacity="0.45" stroke-width="3"/>
    <path d="M685 96L755 295" stroke="#FFFFFF" stroke-opacity="0.14" stroke-width="18" stroke-linecap="round"/>
  </g>
  <!-- Pendant warm studio lights -->
  <line x1="200" y1="0" x2="200" y2="54" stroke="#E8EBFA" stroke-opacity="0.4" stroke-width="2"/>
  <ellipse cx="200" cy="58" rx="22" ry="8" fill="#FFE7BC"/>
  <line x1="480" y1="0" x2="480" y2="54" stroke="#E8EBFA" stroke-opacity="0.4" stroke-width="2"/>
  <ellipse cx="480" cy="58" rx="22" ry="8" fill="#FFE7BC"/>
  <line x1="760" y1="0" x2="760" y2="54" stroke="#E8EBFA" stroke-opacity="0.4" stroke-width="2"/>
  <ellipse cx="760" cy="58" rx="22" ry="8" fill="#FFE7BC"/>
  <!-- Minimalist console shelf -->
  <rect x="80" y="346" width="800" height="16" rx="8" fill="#232B52" stroke="#E8EBFA" stroke-opacity="0.22"/>
  <!-- Grooming bottles -->
  <rect x="132" y="314" width="16" height="32" rx="4" fill="#E8EBFA" fill-opacity="0.75"/>
  <rect x="154" y="322" width="14" height="24" rx="4" fill="#22A66F" fill-opacity="0.8"/>
  <rect x="424" y="312" width="18" height="34" rx="5" fill="#E8EBFA" fill-opacity="0.8"/>
  <rect x="448" y="320" width="16" height="26" rx="4" fill="#C9D2F8" fill-opacity="0.7"/>
  <!-- Three modern barber chairs -->
  <g fill="#20232D">
    <rect x="155" y="255" width="90" height="105" rx="20" fill="#252B42" stroke="#4655A5" stroke-width="2"/>
    <rect x="145" y="352" width="110" height="22" rx="10" fill="#181C2E"/>
    <rect x="193" y="374" width="14" height="44" fill="#9DA7D6"/>
    <ellipse cx="200" cy="422" rx="44" ry="9" fill="#4655A5" fill-opacity="0.55"/>

    <rect x="435" y="248" width="90" height="112" rx="20" fill="#2A324D" stroke="#E8EBFA" stroke-opacity="0.45" stroke-width="2"/>
    <rect x="425" y="352" width="110" height="22" rx="10" fill="#181C2E"/>
    <rect x="473" y="374" width="14" height="44" fill="#CBD3F5"/>
    <ellipse cx="480" cy="422" rx="44" ry="9" fill="#E8EBFA" fill-opacity="0.35"/>

    <rect x="715" y="255" width="90" height="105" rx="20" fill="#252B42" stroke="#4655A5" stroke-width="2"/>
    <rect x="705" y="352" width="110" height="22" rx="10" fill="#181C2E"/>
    <rect x="753" y="374" width="14" height="44" fill="#9DA7D6"/>
    <ellipse cx="760" cy="422" rx="44" ry="9" fill="#4655A5" fill-opacity="0.55"/>
  </g>
</svg>
`);

export const HERO_NAIL_STUDIO = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" fill="none">
  <defs>
    <linearGradient id="nwall" x1="0" y1="0" x2="960" y2="540" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#303D83"/>
      <stop offset="55%" stop-color="#4655A5"/>
      <stop offset="100%" stop-color="#8593D6"/>
    </linearGradient>
    <radialGradient id="nglow" cx="68%" cy="28%" r="52%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="960" height="540" fill="url(#nwall)"/>
  <rect width="960" height="540" fill="url(#nglow)"/>
  <rect x="0" y="385" width="960" height="155" fill="#E8EBFA" fill-opacity="0.22"/>
  <!-- Minimalist arched wall display -->
  <path d="M130 340V165C130 107 177 60 235 60C293 60 340 107 340 165V340H130Z" fill="#FFFFFF" fill-opacity="0.14" stroke="#FFFFFF" stroke-opacity="0.4" stroke-width="2"/>
  <line x1="150" y1="190" x2="320" y2="190" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="3"/>
  <line x1="150" y1="265" x2="320" y2="265" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="3"/>
  <!-- Nail polish bottles -->
  <rect x="172" y="158" width="16" height="32" rx="4" fill="#F9C5D5"/>
  <rect x="198" y="154" width="16" height="36" rx="4" fill="#FFFFFF"/>
  <rect x="224" y="160" width="16" height="30" rx="4" fill="#C2CBFA"/>
  <rect x="250" y="156" width="16" height="34" rx="4" fill="#22A66F"/>
  <!-- Manicure studio table -->
  <rect x="420" y="310" width="420" height="22" rx="11" fill="#FFFFFF" fill-opacity="0.92"/>
  <rect x="470" y="332" width="16" height="130" rx="6" fill="#E8EBFA" fill-opacity="0.7"/>
  <rect x="774" y="332" width="16" height="130" rx="6" fill="#E8EBFA" fill-opacity="0.7"/>
  <!-- Studio lamp -->
  <path d="M680 310V220C680 198 698 180 720 180H755" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>
  <rect x="735" y="172" width="48" height="16" rx="8" fill="#E8EBFA"/>
</svg>
`);

export function createServiceIllustration(kind: 'fade' | 'beard' | 'combo' | 'facial' | 'kids' | 'manicure' | 'gel' | 'pedicure'): string {
  const configs: Record<typeof kind, { bg1: string; bg2: string; accent: string; iconSvg: string }> = {
    fade: {
      bg1: '#232C5C',
      bg2: '#4655A5',
      accent: '#E8EBFA',
      iconSvg: `
        <circle cx="280" cy="145" r="95" fill="#FFFFFF" fill-opacity="0.08"/>
        <path d="M195 95L285 205M285 95L195 205" stroke="#FFFFFF" stroke-width="11" stroke-linecap="round"/>
        <circle cx="195" cy="205" r="18" stroke="#E8EBFA" stroke-width="8"/>
        <circle cx="285" cy="205" r="18" stroke="#E8EBFA" stroke-width="8"/>
        <rect x="330" y="108" width="26" height="92" rx="10" fill="#E8EBFA" fill-opacity="0.88"/>
        <path d="M334 108V94M343 108V92M352 108V94" stroke="#22A66F" stroke-width="4" stroke-linecap="round"/>
      `,
    },
    beard: {
      bg1: '#1E2749',
      bg2: '#303D83',
      accent: '#22A66F',
      iconSvg: `
        <circle cx="240" cy="150" r="92" fill="#FFFFFF" fill-opacity="0.08"/>
        <path d="M175 130C175 182 204 218 240 218C276 218 305 182 305 130" stroke="#E8EBFA" stroke-width="10" stroke-linecap="round"/>
        <path d="M195 148C208 164 272 164 285 148" stroke="#22A66F" stroke-width="7" stroke-linecap="round"/>
        <rect x="318" y="110" width="16" height="95" rx="8" fill="#E8EBFA" fill-opacity="0.9" transform="rotate(18 318 110)"/>
      `,
    },
    combo: {
      bg1: '#303D83',
      bg2: '#5B6BC0',
      accent: '#FFE5B4',
      iconSvg: `
        <circle cx="240" cy="150" r="98" fill="#FFFFFF" fill-opacity="0.1"/>
        <rect x="145" y="102" width="84" height="106" rx="18" fill="#FFFFFF" fill-opacity="0.16" stroke="#FFFFFF" stroke-opacity="0.4" stroke-width="2"/>
        <rect x="251" y="102" width="84" height="106" rx="18" fill="#FFFFFF" fill-opacity="0.22" stroke="#FFFFFF" stroke-opacity="0.5" stroke-width="2"/>
        <path d="M168 135L206 175M206 135L168 175" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"/>
        <path d="M273 145C273 166 283 180 293 180C303 180 313 166 313 145" stroke="#E8EBFA" stroke-width="7" stroke-linecap="round"/>
      `,
    },
    facial: {
      bg1: '#28366B',
      bg2: '#4655A5',
      accent: '#A7F3D0',
      iconSvg: `
        <circle cx="240" cy="150" r="90" fill="#FFFFFF" fill-opacity="0.1"/>
        <path d="M180 175C180 142 206 115 240 115C274 115 300 142 300 175" fill="#E8EBFA" fill-opacity="0.28"/>
        <circle cx="215" cy="108" r="10" fill="#22A66F" fill-opacity="0.85"/>
        <circle cx="255" cy="96" r="14" fill="#E8EBFA" fill-opacity="0.7"/>
        <rect x="172" y="176" width="136" height="22" rx="11" fill="#FFFFFF" fill-opacity="0.85"/>
      `,
    },
    kids: {
      bg1: '#3A4A99',
      bg2: '#6373C7',
      accent: '#FFFFFF',
      iconSvg: `
        <circle cx="240" cy="150" r="88" fill="#FFFFFF" fill-opacity="0.12"/>
        <circle cx="240" cy="136" r="36" fill="#E8EBFA" fill-opacity="0.9"/>
        <path d="M188 214C198 186 218 176 240 176C262 176 282 186 292 214" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round"/>
      `,
    },
    manicure: {
      bg1: '#4655A5',
      bg2: '#7584D4',
      accent: '#FCE7F3',
      iconSvg: `
        <circle cx="240" cy="150" r="90" fill="#FFFFFF" fill-opacity="0.12"/>
        <rect x="188" y="106" width="22" height="88" rx="11" fill="#FFFFFF" fill-opacity="0.9"/>
        <rect x="220" y="92" width="22" height="102" rx="11" fill="#FBCFE8"/>
        <rect x="252" y="100" width="22" height="94" rx="11" fill="#FFFFFF" fill-opacity="0.9"/>
        <rect x="284" y="116" width="20" height="78" rx="10" fill="#E8EBFA"/>
      `,
    },
    gel: {
      bg1: '#303D83',
      bg2: '#6C7BD9',
      accent: '#F9A8D4',
      iconSvg: `
        <circle cx="240" cy="150" r="92" fill="#FFFFFF" fill-opacity="0.1"/>
        <rect x="206" y="120" width="68" height="88" rx="14" fill="#FFFFFF" fill-opacity="0.9"/>
        <rect x="226" y="84" width="28" height="38" rx="6" fill="#20232D"/>
        <circle cx="240" cy="164" r="16" fill="#4655A5"/>
      `,
    },
    pedicure: {
      bg1: '#26346E',
      bg2: '#4655A5',
      accent: '#A7F3D0',
      iconSvg: `
        <circle cx="240" cy="150" r="90" fill="#FFFFFF" fill-opacity="0.1"/>
        <path d="M170 182C195 160 285 160 310 182" stroke="#E8EBFA" stroke-width="10" stroke-linecap="round"/>
        <circle cx="205" cy="135" r="14" fill="#22A66F" fill-opacity="0.8"/>
        <circle cx="245" cy="122" r="18" fill="#FFFFFF" fill-opacity="0.8"/>
        <circle cx="282" cy="138" r="11" fill="#E8EBFA" fill-opacity="0.75"/>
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
          <stop offset="100%" stop-color="#303D83"/>
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#abg)"/>
      <circle cx="155" cy="40" r="55" fill="#FFFFFF" fill-opacity="0.08"/>
      <!-- Shoulders -->
      <path d="M35 200C38 158 64 140 100 140C136 140 162 158 165 200H35Z" fill="${shirt}"/>
      <!-- Neck -->
      <rect x="86" y="118" width="28" height="30" rx="12" fill="${skin}"/>
      <!-- Head -->
      <ellipse cx="100" cy="92" rx="34" ry="40" fill="${skin}"/>
      <!-- Hair -->
      <path d="M64 84C64 56 80 42 102 42C126 42 138 58 136 86C128 68 112 64 98 66C82 68 72 74 64 84Z" fill="${hair}"/>
      <!-- Subtle facial lines -->
      <circle cx="88" cy="92" r="3" fill="#20232D" fill-opacity="0.7"/>
      <circle cx="112" cy="92" r="3" fill="#20232D" fill-opacity="0.7"/>
      <path d="M92 108C96 112 104 112 108 108" stroke="#20232D" stroke-opacity="0.55" stroke-width="2.5" stroke-linecap="round"/>
      <!-- Subtle tag -->
      <rect x="136" y="148" width="48" height="24" rx="12" fill="#FFFFFF" fill-opacity="0.92"/>
      <text x="160" y="164" text-anchor="middle" font-family="Inter, sans-serif" font-size="11" font-weight="700" fill="#303D83">${initials}</text>
    </svg>
  `);
}

export const PRESET_AVATARS = {
  pro1: createPortraitAvatar('CM', '#E5B89B', '#1F2430', '#4655A5', '#20232D'),
  pro2: createPortraitAvatar('AR', '#D49E7A', '#2B1F1B', '#3E4D9C', '#1D2749'),
  pro3: createPortraitAvatar('VL', '#F0C7B1', '#3B2820', '#5B6AC2', '#263159'),
  pro4: createPortraitAvatar('DS', '#C88D6B', '#1A1D24', '#33418D', '#20232D'),
  client1: createPortraitAvatar('MM', '#E4B494', '#1F2430', '#4655A5', '#283366'),
  client2: createPortraitAvatar('LR', '#F2CCB6', '#4A2C22', '#5C6BC0', '#303D83'),
  client3: createPortraitAvatar('CG', '#D19977', '#20232D', '#3B4994', '#222842'),
  client4: createPortraitAvatar('SV', '#EAC0A7', '#2F231E', '#4F5EB2', '#1F2544'),
  client5: createPortraitAvatar('JP', '#C78B67', '#1B1D24', '#303D83', '#232946'),
  client6: createPortraitAvatar('AM', '#F4D1BC', '#5D3A29', '#6170C4', '#2C376E'),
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
