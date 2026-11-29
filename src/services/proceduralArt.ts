import type { ArtworkEntry, PetAppearance, PetGender, TimeOfDay } from '../types/game';

interface ProceduralArtInput {
  petName: string;
  gender: PetGender;
  mood: string;
  timeOfDay: TimeOfDay;
  appearance: PetAppearance;
  previousTitles?: string[];
  isCollaborative?: boolean;
}

interface ProceduralArtOutput {
  title: string;
  explanation: string;
  svg: string;
}

const PALETTES: Record<TimeOfDay, Array<{ skyTop: string; skyBot: string; ground: string; accent: string; secondary: string; sun: string }>> = {
  day: [
    { skyTop: '#60A5FA', skyBot: '#DBEAFE', ground: '#4ADE80', accent: '#F59E0B', secondary: '#10B981', sun: '#FDE047' },
    { skyTop: '#38BDF8', skyBot: '#FEF3C7', ground: '#84CC16', accent: '#F97316', secondary: '#0EA5E9', sun: '#FEF08A' },
    { skyTop: '#7DD3FC', skyBot: '#FCE7F3', ground: '#34D399', accent: '#EC4899', secondary: '#6366F1', sun: '#FBBF24' },
  ],
  dusk: [
    { skyTop: '#7C3AED', skyBot: '#FDBA74', ground: '#365314', accent: '#F43F5E', secondary: '#FB923C', sun: '#FDE047' },
    { skyTop: '#BE185D', skyBot: '#FDE68A', ground: '#1E293B', accent: '#F97316', secondary: '#A855F7', sun: '#FED7AA' },
    { skyTop: '#312E81', skyBot: '#FB7185', ground: '#14532D', accent: '#FBBF24', secondary: '#C084FC', sun: '#FEF08A' },
  ],
  night: [
    { skyTop: '#0F172A', skyBot: '#312E81', ground: '#064E3B', accent: '#38BDF8', secondary: '#A78BFA', sun: '#FEF9C3' },
    { skyTop: '#1E1B4B', skyBot: '#4C1D95', ground: '#1E293B', accent: '#F472B6', secondary: '#60A5FA', sun: '#F8FAFC' },
    { skyTop: '#090D16', skyBot: '#1E3A8A', ground: '#14532D', accent: '#FBBF24', secondary: '#2DD4BF', sun: '#E2E8F0' },
  ],
};

function pick<T>(arr: readonly T[], seed: number): T {
  return arr[Math.abs(seed) % arr.length];
}

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function buildSceneLandscape(
  p: { skyTop: string; skyBot: string; ground: string; accent: string; secondary: string; sun: string },
  seed: number,
  isNight: boolean
): string {
  const sunX = 48 + (seed % 104);
  const sunY = 44 + ((seed >> 3) % 34);
  const hillOffset = (seed % 26) - 13;
  const stars = isNight
    ? Array.from({ length: 12 }, (_, i) => {
        const sx = 16 + ((seed * (i + 3) * 37) % 168);
        const sy = 14 + ((seed * (i + 5) * 29) % 72);
        const r = i % 3 === 0 ? 1.8 : 1.1;
        return `<circle cx="${sx}" cy="${sy}" r="${r}" fill="#FEF9C3" opacity="${0.65 + (i % 3) * 0.12}"/>`;
      }).join('')
    : `<ellipse cx="${48 + (seed % 40)}" cy="42" rx="22" ry="9" fill="#FFFFFF" opacity="0.72"/><ellipse cx="${122 + (seed % 32)}" cy="54" rx="18" ry="8" fill="#FFFFFF" opacity="0.64"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${p.skyTop}"/>
        <stop offset="100%" stop-color="${p.skyBot}"/>
      </linearGradient>
    </defs>
    <rect width="200" height="200" fill="url(#sky)"/>
    ${stars}
    <circle cx="${sunX}" cy="${sunY}" r="18" fill="${p.sun}" opacity="0.95"/>
    <path d="M0 132 Q55 ${92 + hillOffset} 112 128 T200 120 L200 200 L0 200 Z" fill="${p.secondary}" opacity="0.78"/>
    <path d="M0 144 Q68 ${118 - hillOffset} 138 144 T200 138 L200 200 L0 200 Z" fill="${p.ground}"/>
    <ellipse cx="102" cy="176" rx="68" ry="18" fill="#38BDF8" opacity="0.65"/>
    <circle cx="42" cy="152" r="14" fill="${p.accent}" opacity="0.92"/>
    <rect x="40" y="156" width="4" height="16" fill="#78350F"/>
    <circle cx="158" cy="148" r="11" fill="#FDE047" opacity="0.9"/>
    <rect x="156" y="152" width="4" height="14" fill="#78350F"/>
  </svg>`;
}

function buildSceneCottage(
  p: { skyTop: string; skyBot: string; ground: string; accent: string; secondary: string; sun: string },
  petColor: string,
  seed: number
): string {
  const houseX = 56 + (seed % 18);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
    <defs>
      <linearGradient id="csky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${p.skyTop}"/>
        <stop offset="100%" stop-color="${p.skyBot}"/>
      </linearGradient>
    </defs>
    <rect width="200" height="200" fill="url(#csky)"/>
    <circle cx="154" cy="44" r="16" fill="${p.sun}"/>
    <rect x="0" y="138" width="200" height="62" fill="${p.ground}"/>
    <rect x="${houseX}" y="94" width="76" height="54" rx="4" fill="#FFF7ED" stroke="#9A3412" stroke-width="2"/>
    <polygon points="${houseX - 8},96 ${houseX + 38},58 ${houseX + 84},96" fill="${p.accent}" stroke="#7C2D12" stroke-width="2"/>
    <rect x="${houseX + 28}" y="116" width="18" height="32" rx="2" fill="#92400E"/>
    <rect x="${houseX + 10}" y="108" width="14" height="14" rx="2" fill="#BAE6FD" stroke="#78350F" stroke-width="1.5"/>
    <rect x="${houseX + 52}" y="108" width="14" height="14" rx="2" fill="#FEF08A" stroke="#78350F" stroke-width="1.5"/>
    <circle cx="34" cy="144" r="12" fill="${petColor}" stroke="#2B2520" stroke-width="2"/>
    <circle cx="30" cy="142" r="2" fill="#1E293B"/>
    <circle cx="38" cy="142" r="2" fill="#1E293B"/>
    <circle cx="164" cy="156" r="5" fill="#F472B6"/>
    <circle cx="176" cy="162" r="4" fill="#FBBF24"/>
  </svg>`;
}

function buildSceneAbstract(
  p: { skyTop: string; skyBot: string; ground: string; accent: string; secondary: string; sun: string },
  petColor: string,
  seed: number
): string {
  const rot = (seed % 35) - 17;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
    <defs>
      <linearGradient id="abg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${p.skyBot}"/>
        <stop offset="100%" stop-color="#FFFBEB"/>
      </linearGradient>
    </defs>
    <rect width="200" height="200" fill="url(#abg)"/>
    <circle cx="64" cy="72" r="42" fill="${p.accent}" opacity="0.72"/>
    <rect x="86" y="64" width="76" height="76" rx="16" fill="${p.secondary}" opacity="0.76" transform="rotate(${rot} 124 102)"/>
    <circle cx="132" cy="136" r="32" fill="${petColor}" opacity="0.86"/>
    <path d="M24 156 Q88 92 178 144" fill="none" stroke="${p.skyTop}" stroke-width="7" stroke-linecap="round"/>
    <circle cx="52" cy="144" r="10" fill="${p.sun}"/>
    <polygon points="100,26 112,50 88,50" fill="${p.ground}" opacity="0.85"/>
  </svg>`;
}

function buildSceneBotanical(
  p: { skyTop: string; skyBot: string; ground: string; accent: string; secondary: string; sun: string },
  petColor: string,
  seed: number
): string {
  const petalColor = seed % 2 === 0 ? p.accent : petColor;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
    <rect width="200" height="200" fill="#FFFDF7"/>
    <rect x="12" y="12" width="176" height="176" rx="14" fill="${p.skyBot}" opacity="0.45"/>
    <rect x="74" y="124" width="52" height="50" rx="10" fill="#D97706"/>
    <rect x="68" y="118" width="64" height="10" rx="4" fill="#B45309"/>
    <path d="M100 118 Q96 86 100 58" fill="none" stroke="#15803D" stroke-width="5" stroke-linecap="round"/>
    <path d="M100 98 Q74 82 68 96 Q82 108 100 98 Z" fill="#22C55E"/>
    <path d="M100 92 Q126 76 132 90 Q118 104 100 92 Z" fill="#16A34A"/>
    <circle cx="100" cy="46" r="13" fill="${petalColor}"/>
    <circle cx="84" cy="58" r="13" fill="${petalColor}"/>
    <circle cx="116" cy="58" r="13" fill="${petalColor}"/>
    <circle cx="90" cy="74" r="13" fill="${petalColor}"/>
    <circle cx="110" cy="74" r="13" fill="${petalColor}"/>
    <circle cx="100" cy="60" r="10" fill="${p.sun}"/>
  </svg>`;
}

function buildSceneCosmic(
  p: { skyTop: string; skyBot: string; ground: string; accent: string; secondary: string; sun: string },
  petColor: string,
  seed: number
): string {
  const cx = 85 + (seed % 30);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
    <defs>
      <radialGradient id="neb" cx="50%" cy="45%" r="60%">
        <stop offset="0%" stop-color="${p.secondary}"/>
        <stop offset="100%" stop-color="#0F172A"/>
      </radialGradient>
    </defs>
    <rect width="200" height="200" fill="url(#neb)"/>
    <circle cx="32" cy="34" r="1.6" fill="#FEF9C3"/>
    <circle cx="164" cy="46" r="2" fill="#BAE6FD"/>
    <circle cx="48" cy="154" r="1.8" fill="#FDE047"/>
    <circle cx="152" cy="148" r="1.5" fill="#FBCFE8"/>
    <circle cx="112" cy="28" r="1.4" fill="#FFFFFF"/>
    <circle cx="${cx}" cy="98" r="34" fill="${petColor}"/>
    <ellipse cx="${cx}" cy="100" rx="62" ry="15" fill="none" stroke="${p.accent}" stroke-width="5" transform="rotate(-16 ${cx} 100)"/>
    <circle cx="150" cy="58" r="12" fill="${p.sun}" opacity="0.9"/>
  </svg>`;
}

function buildCollaborativeOverlay(
  p: { skyTop: string; skyBot: string; ground: string; accent: string; secondary: string; sun: string },
  petColor: string,
  seed: number
): string {
  const star1X = 24 + (seed % 32);
  const star2X = 152 + ((seed >> 2) % 28);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
    <rect x="6" y="6" width="188" height="188" rx="12" fill="none" stroke="${p.accent}" stroke-width="3" stroke-dasharray="10 6" opacity="0.65"/>
    <circle cx="${star1X}" cy="28" r="7" fill="${p.sun}" opacity="0.82"/>
    <circle cx="${star2X}" cy="34" r="5.5" fill="${p.secondary}" opacity="0.78"/>
    <path d="M16 172 Q58 152 104 168 T184 162" fill="none" stroke="${p.accent}" stroke-width="3.2" stroke-linecap="round" opacity="0.75"/>
    <circle cx="34" cy="166" r="6" fill="${petColor}" opacity="0.82"/>
    <circle cx="166" cy="154" r="4.5" fill="${p.sun}" opacity="0.82"/>
  </svg>`;
}

export function composeCollaborativeSvg(
  sketchBase64: string,
  petOverlaySvg: string,
  petName: string
): string {
  const cleanB64 = sketchBase64.replace(/^data:image\/[^;]+;base64,/i, '').replace(/[^A-Za-z0-9+/=]/g, '');
  const inner = petOverlaySvg
    .replace(/^[\s\S]*?<svg[^>]*>/i, '')
    .replace(/<\/svg>[\s\S]*$/i, '')
    // Strip opaque full-canvas background rects so the player's sketch underneath always remains visible
    .replace(/<rect\b[^>]*(?:width\s*=\s*["'](?:200|100%)["'][^>]*height\s*=\s*["'](?:200|100%)["']|height\s*=\s*["'](?:200|100%)["'][^>]*width\s*=\s*["'](?:200|100%)["'])[^>]*\/?>/gi, '')
    .trim();
  const safePetName = petName.replace(/[<>&"]/g, '').slice(0, 18) || 'Pet';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <rect width="200" height="200" fill="#FFFDF9"/>
  <image href="data:image/png;base64,${cleanB64}" x="0" y="0" width="200" height="200" preserveAspectRatio="none"/>
  <g opacity="0.92">${inner}</g>
  <text x="191" y="191" text-anchor="end" font-size="10" font-weight="700" font-family="sans-serif" fill="#334155" opacity="0.85">~ ${safePetName}</text>
</svg>`;
}

export function generateProceduralPainting(input: ProceduralArtInput): ProceduralArtOutput {
  const salt = `${input.petName}-${input.mood}-${input.timeOfDay}-${Date.now()}-${Math.random()}`;
  const seed = hashSeed(salt);
  const palettes = PALETTES[input.timeOfDay] ?? PALETTES.day;
  const palette = pick(palettes, seed);
  const petColor = input.appearance.primaryColor || '#F59E0B';
  const prevSet = new Set((input.previousTitles ?? []).map((t) => t.toLowerCase()));

  const themes = [
    {
      title: input.timeOfDay === 'night' ? 'Lago Sob as Estrelas' : input.timeOfDay === 'dusk' ? 'Horizonte Dourado' : 'Manhã no Jardim',
      explanation: `Misturei minhas cores favoritas olhando pela janela neste momento (${input.mood}).`,
      build: () => buildSceneLandscape(palette, seed, input.timeOfDay === 'night'),
    },
    {
      title: 'Nosso Cantinho Aconchegante',
      explanation: `Desenhei nossa casinha e eu ${input.gender === 'feminino' ? 'sentadinha' : 'sentadinho'} no gramado pensando em você!`,
      build: () => buildSceneCottage(palette, petColor, seed),
    },
    {
      title: 'Ritmo das Cores',
      explanation: `Deixei a pata guiar o pincel em formas geométricas cheias de energia!`,
      build: () => buildSceneAbstract(palette, petColor, seed),
    },
    {
      title: 'Girassol no Vaso de Barro',
      explanation: `Estudei cada pétala com calma no cavalete para treinar traço e luz.`,
      build: () => buildSceneBotanical(palette, petColor, seed),
    },
    {
      title: 'Planeta Caramelo em Órbita',
      explanation: `Imaginei como seria pintar um pedacinho do universo visto do nosso quintal.`,
      build: () => buildSceneCosmic(palette, petColor, seed),
    },
  ];

  const available = themes.filter((t) => !prevSet.has(t.title.toLowerCase()));
  const chosen = pick(available.length > 0 ? available : themes, seed >> 2);

  if (input.isCollaborative) {
    return {
      title: `Parceria: ${chosen.title}`,
      explanation: `Mantive seu esboço original no cavalete, adicionei detalhes e assinei embaixo (${input.mood})!`,
      svg: buildCollaborativeOverlay(palette, petColor, seed),
    };
  }

  return {
    title: chosen.title,
    explanation: chosen.explanation,
    svg: chosen.build(),
  };
}

export function getArtworkSellPrice(art: ArtworkEntry, criatividadeLevel: number): number {
  const base = art.isCollaborative ? 42 : 28;
  const levelBonus = Math.max(0, criatividadeLevel - 1) * 8;
  return base + levelBonus;
}
