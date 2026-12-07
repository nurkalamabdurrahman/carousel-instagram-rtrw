/* ==========================================================================
   PixelDeck — Instagram Carousel Generator untuk Studio Game 2D
   100% Sesuai PRD v1.1 & UI/UX Design Guide v1.1 (Pure Vanilla JS + Canvas)
   ========================================================================== */

const CANVAS_W = 1080;
const CANVAS_H = 1350;
const SAFE_TOP = 120;
const SAFE_BOTTOM = 140;
const OUTER_PAD = 64;
const MAX_CODE_LINES = 14;
const MAX_CODE_CHARS = 48;
const MIN_CODE_FONT = 22;
const MAX_TEXT_WORDS = 35;

const LANG_LABELS = {
  gdscript: 'GDSCRIPT',
  csharp: 'C#',
  cpp: 'C++',
  glsl: 'GLSL',
  lua: 'LUA',
  json: 'JSON',
  css: 'CSS',
  html: 'HTML',
  javascript: 'JS',
  typescript: 'TS'
};

const SYNTAX_COLORS = {
  keyword: '#FF4D2D',   // Electric Vermilion
  type_func: '#C8F135', // Acid Lime
  literal: '#F4D06F',   // Warm Amber
  plain: '#F7F6F2',     // Crisp Off-White
  comment: '#7A7A85'    // Muted Slate
};

const KEYWORDS = {
  gdscript: new Set(['func', 'var', 'const', 'if', 'elif', 'else', 'for', 'while', 'return', 'extends', 'class_name', 'export', 'signal', 'match', 'pass', 'and', 'or', 'not', 'in', 'is', 'as', 'await', 'enum', 'static']),
  csharp: new Set(['public', 'private', 'protected', 'class', 'struct', 'void', 'if', 'else', 'for', 'foreach', 'while', 'return', 'new', 'using', 'namespace', 'static', 'readonly', 'override', 'var', 'in']),
  cpp: new Set(['void', 'class', 'struct', 'public', 'private', 'protected', 'if', 'else', 'for', 'while', 'return', 'const', 'auto', 'virtual', 'override', 'using', 'namespace', 'nullptr', 'static']),
  glsl: new Set(['uniform', 'varying', 'attribute', 'in', 'out', 'void', 'if', 'else', 'for', 'while', 'return', 'const', 'struct', 'layout', 'shader_type', 'render_mode']),
  lua: new Set(['local', 'function', 'end', 'if', 'then', 'elseif', 'else', 'for', 'while', 'do', 'return', 'and', 'or', 'not', 'in']),
  json: new Set([]),
  css: new Set(['display', 'grid', 'flex', 'position', 'padding', 'margin', 'gap', 'color', 'background', 'border', 'font-size', 'font-family', 'align-items', 'justify-content', 'grid-template-columns', 'width', 'height', 'box-shadow']),
  html: new Set(['div', 'section', 'header', 'main', 'aside', 'button', 'span', 'h1', 'h2', 'p', 'nav', 'ul', 'li', 'a', 'img', 'class', 'style']),
  javascript: new Set(['const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'async', 'await', 'export', 'import', 'from', 'class', 'new', 'switch', 'case', 'break']),
  typescript: new Set(['const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'async', 'await', 'export', 'import', 'from', 'interface', 'type', 'class', 'new'])
};

const TYPES_BUILTINS = {
  gdscript: new Set(['Vector2', 'Vector3', 'float', 'int', 'bool', 'String', 'Node2D', 'CharacterBody2D', 'ShaderMaterial', 'move_and_slide', 'move_toward', 'lerp', 'clamp', 'delta']),
  csharp: new Set(['Vector2', 'Vector3', 'float', 'int', 'bool', 'string', 'MonoBehaviour', 'Rigidbody2D', 'Transform', 'Mathf', 'Update', 'FixedUpdate', 'deltaTime']),
  cpp: new Set(['FVector', 'FVector2D', 'float', 'int', 'int32', 'bool', 'AActor', 'DeltaTime', 'FMath', 'Tick']),
  glsl: new Set(['vec2', 'vec3', 'vec4', 'mat2', 'mat3', 'mat4', 'float', 'int', 'bool', 'sampler2D', 'texture', 'texture2D', 'sin', 'cos', 'mix', 'clamp', 'UV', 'TIME', 'COLOR', 'TEXTURE']),
  lua: new Set(['love', 'math', 'table', 'string', 'ipairs', 'pairs', 'print', 'graphics', 'draw', 'update', 'dt']),
  json: new Set([]),
  css: new Set(['px', 'rem', 'em', 'fr', 'auto', 'none', 'solid', 'center', 'space-between', 'stretch', 'column', 'row', 'relative', 'absolute', 'fixed', 'var', 'rgb', 'rgba']),
  html: new Set(['id', 'href', 'src', 'alt', 'type', 'aria-label', 'data-state']),
  javascript: new Set(['document', 'window', 'console', 'Array', 'Object', 'Promise', 'Map', 'Set', 'JSON', 'fetch', 'map', 'filter', 'forEach', 'querySelector']),
  typescript: new Set(['string', 'number', 'boolean', 'void', 'Promise', 'Record', 'Array', 'Partial', 'document', 'window', 'console', 'fetch'])
};

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function tokenizeLine(line, language) {
  const tokens = [];
  const kw = KEYWORDS[language] || KEYWORDS.gdscript;
  const ty = TYPES_BUILTINS[language] || TYPES_BUILTINS.gdscript;
  let i = 0;
  const len = line.length;
  const push = (text, type) => {
    if (!text) return;
    const prev = tokens[tokens.length - 1];
    if (prev && prev.type === type) prev.text += text;
    else tokens.push({ text, type });
  };
  while (i < len) {
    if (
      (language === 'gdscript' && line[i] === '#') ||
      (language === 'lua' && line.slice(i, i + 2) === '--') ||
      ((language === 'csharp' || language === 'cpp' || language === 'glsl' || language === 'javascript' || language === 'typescript') && line.slice(i, i + 2) === '//') ||
      (language === 'css' && line.slice(i, i + 2) === '/*')
    ) {
      push(line.slice(i), 'comment');
      break;
    }
    if (line[i] === '"' || line[i] === "'") {
      const q = line[i];
      let j = i + 1;
      while (j < len && line[j] !== q) {
        if (line[j] === '\\') j++;
        j++;
      }
      if (j < len) j++;
      const str = line.slice(i, j);
      if (language === 'json' && line.slice(j).trimStart().startsWith(':')) push(str, 'type_func');
      else push(str, 'literal');
      i = j;
      continue;
    }
    if (/[0-9]/.test(line[i]) && (i === 0 || !/[a-zA-Z_]/.test(line[i - 1]))) {
      let j = i;
      while (j < len && /[0-9a-fA-FxX._]/.test(line[j])) j++;
      push(line.slice(i, j), 'literal');
      i = j;
      continue;
    }
    if (/[a-zA-Z_@#]/.test(line[i])) {
      let j = i + 1;
      while (j < len && /[a-zA-Z0-9_]/.test(line[j])) j++;
      const w = line.slice(i, j);
      if (w === 'true' || w === 'false' || w === 'null' || w === 'nil') push(w, 'literal');
      else if (kw.has(w)) push(w, 'keyword');
      else if (ty.has(w) || line[j] === '(' || /^[A-Z][a-zA-Z0-9_]+$/.test(w)) push(w, 'type_func');
      else push(w, 'plain');
      i = j;
      continue;
    }
    push(line[i], 'plain');
    i++;
  }
  return tokens;
}

function analyzeCodeLimits(code) {
  const lines = String(code || '').split('\n');
  let maxLen = 0;
  lines.forEach(l => {
    if (l.length > maxLen) maxLen = l.length;
  });
  return {
    lineCount: lines.length,
    maxLineLength: maxLen,
    exceedsLines: lines.length > MAX_CODE_LINES,
    exceedsChars: maxLen > MAX_CODE_CHARS
  };
}

// =========================================================================
// 2. BUILT-IN PIXEL ART (BLACK KNIGHT + PIXEL ROAD) & 5-COLOR EXTRACTOR
// =========================================================================

function extractDominantColorsFromImage(img, count = 5) {
  try {
    const c = document.createElement('canvas');
    const maxDim = 96;
    const sc = Math.min(1, maxDim / Math.max(1, img.width, img.height));
    c.width = Math.max(1, Math.floor(img.width * sc));
    c.height = Math.max(1, Math.floor(img.height * sc));
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 0, 0, c.width, c.height);
    const data = ctx.getImageData(0, 0, c.width, c.height).data;
    const freq = new Map();
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 128) continue;
      const r = Math.round(data[i] / 4) * 4;
      const g = Math.round(data[i + 1] / 4) * 4;
      const b = Math.round(data[i + 2] / 4) * 4;
      const key = `${r},${g},${b}`;
      const ex = freq.get(key);
      if (ex) ex.count++;
      else freq.set(key, { r: data[i], g: data[i + 1], b: data[i + 2], count: 1 });
    }
    const sorted = Array.from(freq.values()).sort((a, b) => b.count - a.count);
    const picked = [];
    for (const col of sorted) {
      if (!picked.some(p => Math.hypot(p.r - col.r, p.g - col.g, p.b - col.b) < 36)) {
        picked.push(col);
      }
      if (picked.length >= count) break;
    }
    const toHex = n => n.toString(16).padStart(2, '0').toUpperCase();
    const res = picked.map(p => `#${toHex(p.r)}${toHex(p.g)}${toHex(p.b)}`);
    const fallback = ['#121214', '#C8F135', '#FF4D2D', '#F4D06F', '#F2EFE9'];
    while (res.length < count) res.push(fallback[res.length % fallback.length]);
    return res;
  } catch {
    return ['#121214', '#C8F135', '#FF4D2D', '#F4D06F', '#F2EFE9'];
  }
}

function createBuiltInAssets() {
  const make = (w, h, draw) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    draw(ctx);
    return c.toDataURL('image/png');
  };

  const drawBlackKnight = (ctx, ox, oy, f = 0) => {
    const bob = f % 2 === 1 ? -1 : 0;
    const stride = f === 1 ? 1 : f === 3 ? -1 : 0;
    ctx.fillStyle = '#050507';
    ctx.fillRect(ox + 8, oy + 29, 16, 2);
    // Crimson Cape
    ctx.fillStyle = '#FF4D2D';
    ctx.fillRect(ox + 6 - (f === 2 ? 1 : 0), oy + 14 + bob, 6, 12);
    ctx.fillStyle = '#991B1B';
    ctx.fillRect(ox + 7 - (f === 2 ? 1 : 0), oy + 16 + bob, 3, 9);
    // Black Steel Legs
    ctx.fillStyle = '#0D0D0F';
    ctx.fillRect(ox + 11 + stride, oy + 23, 4, 6);
    ctx.fillRect(ox + 17 - stride, oy + 23, 4, 6);
    ctx.fillStyle = '#3A3A44';
    ctx.fillRect(ox + 12 + stride, oy + 24, 2, 2);
    ctx.fillRect(ox + 18 - stride, oy + 24, 2, 2);
    // Black Armor Chest
    ctx.fillStyle = '#0D0D0F';
    ctx.fillRect(ox + 10, oy + 13 + bob, 12, 10);
    ctx.fillStyle = '#27272E';
    ctx.fillRect(ox + 11, oy + 14 + bob, 10, 8);
    ctx.fillStyle = '#C8F135';
    ctx.fillRect(ox + 14, oy + 16 + bob, 4, 3);
    // Pauldrons
    ctx.fillStyle = '#18181D';
    ctx.fillRect(ox + 8, oy + 12 + bob, 4, 4);
    ctx.fillRect(ox + 20, oy + 12 + bob, 4, 4);
    // Horned Black Helmet
    ctx.fillStyle = '#0D0D0F';
    ctx.fillRect(ox + 10, oy + 5 + bob, 12, 8);
    ctx.fillStyle = '#27272E';
    ctx.fillRect(ox + 11, oy + 6 + bob, 10, 6);
    ctx.fillStyle = '#4B4B57';
    ctx.fillRect(ox + 9, oy + 3 + bob, 2, 4);
    ctx.fillRect(ox + 21, oy + 3 + bob, 2, 4);
    ctx.fillStyle = '#FF4D2D';
    ctx.fillRect(ox + 15, oy + 2 + bob, 2, 3);
    // Acid Lime Visor
    ctx.fillStyle = '#050507';
    ctx.fillRect(ox + 12, oy + 8 + bob, 9, 3);
    ctx.fillStyle = '#C8F135';
    ctx.fillRect(ox + 14 + (f === 2 ? 1 : 0), oy + 9 + bob, 5, 1);
    // Greatsword
    const sy = oy + 8 + bob + (f === 2 ? -3 : 0);
    ctx.fillStyle = '#4B4B57';
    ctx.fillRect(ox + 23, sy, 2, 14);
    ctx.fillStyle = '#C8F135';
    ctx.fillRect(ox + 23, sy, 1, 11);
    ctx.fillStyle = '#F4D06F';
    ctx.fillRect(ox + 21, sy + 12, 6, 2);
  };

  // 1. Black Knight Sprite Sheet (128x32)
  const knightUrl = make(128, 32, ctx => {
    for (let f = 0; f < 4; f++) drawBlackKnight(ctx, f * 32, 0, f);
  });

  // 2. Black Knight on Pixel Road Diorama (64x64)
  const dioramaUrl = make(64, 64, ctx => {
    ctx.fillStyle = '#0D0D14';
    ctx.fillRect(0, 0, 64, 38);
    ctx.fillStyle = '#181C2C';
    ctx.fillRect(0, 14, 64, 24);
    ctx.fillStyle = '#F4D06F';
    ctx.fillRect(8, 6, 1, 1);
    ctx.fillRect(24, 9, 1, 1);
    ctx.fillStyle = '#F2EFE9';
    ctx.fillRect(46, 6, 7, 7);
    ctx.fillStyle = '#0D0D14';
    ctx.fillRect(46, 6, 3, 3);
    ctx.fillStyle = '#202436';
    ctx.fillRect(4, 20, 12, 18);
    ctx.fillRect(19, 14, 14, 24);
    ctx.fillRect(44, 22, 14, 16);
    ctx.fillStyle = '#FF4D2D';
    ctx.fillRect(25, 18, 2, 4);
    // Pixel Road
    ctx.fillStyle = '#1E1E24';
    ctx.fillRect(0, 38, 64, 26);
    ctx.fillStyle = '#C8F135';
    ctx.fillRect(0, 38, 64, 2);
    ctx.fillStyle = '#2E2E38';
    for (let rx = 0; rx < 64; rx += 10) {
      ctx.fillRect(rx, 43, 6, 2);
      ctx.fillRect(rx + 4, 57, 6, 2);
    }
    ctx.fillStyle = '#F4D06F';
    for (let dx = 2; dx < 64; dx += 10) ctx.fillRect(dx, 50, 6, 2);
    drawBlackKnight(ctx, 16, 20, 1);
  });

  // 3. Panoramic World Map + Pixel Road (240x100 -> Auto-slices across 3 slides)
  const panoUrl = make(240, 100, ctx => {
    ['#090B12', '#101421', '#171C2E', '#1F263D', '#292540'].forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(0, i * 14, 240, 14);
    });
    ctx.fillStyle = '#F2EFE9';
    for (let sx = 8; sx < 240; sx += 17) ctx.fillRect(sx, (sx * 7) % 45 + 4, 1, 1);
    ctx.fillStyle = '#1A1F30';
    for (let x = 0; x < 240; x += 2) {
      const mh = Math.floor(18 + Math.sin(x * 0.06) * 10 + Math.cos(x * 0.13) * 6);
      ctx.fillRect(x, 66 - mh, 2, mh);
    }
    [
      { x: 16, w: 18, h: 36 },
      { x: 68, w: 24, h: 46 },
      { x: 112, w: 20, h: 34 },
      { x: 148, w: 26, h: 48 },
      { x: 196, w: 22, h: 38 }
    ].forEach(t => {
      ctx.fillStyle = '#202433';
      ctx.fillRect(t.x, 68 - t.h, t.w, t.h);
      ctx.fillStyle = '#C8F135';
      for (let wy = 68 - t.h + 4; wy < 64; wy += 6) {
        ctx.fillRect(t.x + 4, wy, 3, 2);
        ctx.fillRect(t.x + t.w - 7, wy, 3, 2);
      }
      ctx.fillStyle = '#FF4D2D';
      ctx.fillRect(t.x + Math.floor(t.w / 2), 68 - t.h - 6, 2, 6);
    });
    // Seamless Pixel Road across all 3 slides
    ctx.fillStyle = '#18181E';
    ctx.fillRect(0, 68, 240, 32);
    ctx.fillStyle = '#C8F135';
    ctx.fillRect(0, 68, 240, 2);
    ctx.fillStyle = '#2B2B35';
    for (let rx = 0; rx < 240; rx += 14) {
      ctx.fillRect(rx, 74, 8, 2);
      ctx.fillRect(rx + 6, 92, 8, 2);
    }
    ctx.fillStyle = '#F4D06F';
    for (let dx = 4; dx < 240; dx += 16) ctx.fillRect(dx, 82, 10, 3);
    drawBlackKnight(ctx, 104, 48, 2);
  });

  return [
    {
      id: 'builtin-diorama',
      name: 'black_knight_road_64x64.png',
      dataUrl: dioramaUrl,
      width: 64,
      height: 64,
      dominantColors: ['#0D0D14', '#1E1E24', '#C8F135', '#FF4D2D', '#F4D06F']
    },
    {
      id: 'builtin-knight-sheet',
      name: 'black_knight_sheet.png',
      dataUrl: knightUrl,
      width: 128,
      height: 32,
      dominantColors: ['#0D0D0F', '#27272E', '#C8F135', '#FF4D2D', '#F4D06F']
    },
    {
      id: 'builtin-panoramic',
      name: 'panoramic_pixel_road.png',
      dataUrl: panoUrl,
      width: 240,
      height: 100,
      dominantColors: ['#18181E', '#202433', '#C8F135', '#FF4D2D', '#F4D06F'],
      isPanoramic: true
    }
  ];
}

// =========================================================================
// 3. 3 CORE TEMPLATES (PRD §3.B)
// =========================================================================

function buildTemplateSlides(mode) {
  if (mode === 'showcase') {
    return [
      {
        id: 'slide-1',
        name: '01-cover',
        theme: 'dark',
        role: 'cover',
        layoutConfig: { mode: 'flex-col', gap: 32, align: 'flex-start', justify: 'flex-start' },
        elements: []
      }
    ];
  }

  if (mode === 'tutorial') {
    return [
      {
        id: 'slide-t1',
        name: '01-step-01',
        theme: 'dark',
        role: 'step',
        stepNumber: 1,
        layoutConfig: { mode: 'flex-col', gap: 32, align: 'flex-start', justify: 'flex-start' },
        elements: []
      }
    ];
  }

  // Layout 3: Edukasi & Lore (Warm Alabaster Paper)
  return [
    {
      id: 'slide-e1',
      name: '01-editorial',
      theme: 'paper',
      role: 'editorial',
      layoutConfig: { mode: 'grid-2', gap: 32, align: 'flex-start', justify: 'flex-start' },
      elements: []
    }
  ];
}

// =========================================================================
// 4. APPLICATION STATE
// =========================================================================

const INITIAL_ASSETS = createBuiltInAssets();
const INITIAL_SLIDES = buildTemplateSlides('showcase', INITIAL_ASSETS);

const DECK_PALETTES = [
  {
    id: 'rtrw-midnight',
    name: 'RTRW Midnight Slate (Dark)',
    theme: 'dark',
    bg: '#1A2430',
    cardBg: '#222E3C',
    fg: '#F8FAFC',
    bodyCol: '#CBD5E1',
    mutedCol: '#7C8FA6',
    borderCol: '#324256',
    accent: '#2672E4',
    accentFg: '#FFFFFF',
    secondary: '#8AC4F8',
    secondaryFg: '#131B24'
  },
  {
    id: 'rtrw-porcelain',
    name: 'RTRW Pure Porcelain (White)',
    theme: 'paper',
    bg: '#F8FAFC',
    cardBg: '#FFFFFF',
    fg: '#1A2430',
    bodyCol: '#334155',
    mutedCol: '#64748B',
    borderCol: '#1A2430',
    accent: '#2672E4',
    accentFg: '#FFFFFF',
    secondary: '#8AC4F8',
    secondaryFg: '#1A2430'
  },
  {
    id: 'obsidian-lime',
    name: 'Obsidian Lime (Default)',
    theme: 'dark',
    bg: '#121214',
    cardBg: '#1C1C20',
    fg: '#F7F6F2',
    bodyCol: '#CBD5E1',
    mutedCol: '#7A7A85',
    borderCol: '#2E2E34',
    accent: '#C8F135',
    accentFg: '#121214',
    secondary: '#FF4D2D',
    secondaryFg: '#F7F6F2'
  },
  {
    id: 'alabaster-vermilion',
    name: 'Warm Alabaster',
    theme: 'paper',
    bg: '#F2EFE9',
    cardBg: '#FFFFFF',
    fg: '#121214',
    bodyCol: '#2E2E34',
    mutedCol: '#55555E',
    borderCol: '#121214',
    accent: '#FF4D2D',
    accentFg: '#F7F6F2',
    secondary: '#C8F135',
    secondaryFg: '#121214'
  },
  {
    id: 'cyber-terminal',
    name: 'Cyber Terminal',
    theme: 'dark',
    bg: '#0B1021',
    cardBg: '#151C36',
    fg: '#F8FAFC',
    bodyCol: '#94A3B8',
    mutedCol: '#64748B',
    borderCol: '#2A365C',
    accent: '#00F5D4',
    accentFg: '#0B1021',
    secondary: '#FF2A85',
    secondaryFg: '#F8FAFC'
  },
  {
    id: 'retro-handheld',
    name: 'Retro Handheld',
    theme: 'dark',
    bg: '#0F380F',
    cardBg: '#1B4D1B',
    fg: '#E0F8D0',
    bodyCol: '#B8E098',
    mutedCol: '#8BAC0F',
    borderCol: '#306230',
    accent: '#9BBC0F',
    accentFg: '#0F380F',
    secondary: '#E0F8D0',
    secondaryFg: '#0F380F'
  },
  {
    id: 'tokyo-crimson',
    name: 'Tokyo Crimson',
    theme: 'dark',
    bg: '#141115',
    cardBg: '#211B24',
    fg: '#F7F6F2',
    bodyCol: '#D4CED8',
    mutedCol: '#8C8294',
    borderCol: '#3A2F40',
    accent: '#FF3355',
    accentFg: '#F7F6F2',
    secondary: '#F4D06F',
    secondaryFg: '#141115'
  },
  {
    id: 'swiss-paper',
    name: 'Swiss Cobalt Paper',
    theme: 'paper',
    bg: '#FAF8F5',
    cardBg: '#FFFFFF',
    fg: '#121214',
    bodyCol: '#33333A',
    mutedCol: '#666670',
    borderCol: '#121214',
    accent: '#2563EB',
    accentFg: '#FFFFFF',
    secondary: '#F4D06F',
    secondaryFg: '#121214'
  }
];

function getSlidePalette(slide) {
  if (slide && slide.palette) return slide.palette;
  const isDark = !slide || slide.theme === 'dark';
  return isDark ? DECK_PALETTES[0] : DECK_PALETTES[1];
}

function applyDeckPaletteObject(pal) {
  const isDark = pal.theme === 'dark';
  state.slides.forEach(s => {
    s.theme = pal.theme;
    s.palette = { ...pal };
    (s.elements || []).forEach(el => {
      if (el.type === 'text') {
        el.color = el.variant === 'mono' ? pal.accent : el.variant === 'display' ? pal.fg : pal.bodyCol;
      } else if (el.type === 'callout') {
        el.color = pal.accent;
      } else if (el.type === 'sticker') {
        el.bgColor = pal.secondary;
        el.textColor = pal.secondaryFg;
      } else if (el.type === 'code') {
        el.onLightSurface = !isDark;
      } else if (el.type === 'swatch') {
        el.colors = [pal.accent, pal.secondary, pal.fg, pal.cardBg, pal.bg];
      }
    });
  });
  state.deckPaletteCustom = {
    theme: pal.theme,
    bg: pal.bg,
    fg: pal.fg,
    accent: pal.accent,
    secondary: pal.secondary
  };
  render();
}

function applyDeckPaletteById(paletteId) {
  const pal = DECK_PALETTES.find(p => p.id === paletteId);
  if (!pal) return;
  applyDeckPaletteObject(pal);
}

function applyCustomDeckPalette() {
  const c = state.deckPaletteCustom;
  const isDark = c.theme === 'dark';
  const pal = {
    id: 'custom',
    name: 'Custom Palette',
    theme: c.theme,
    bg: c.bg,
    cardBg: isDark ? '#1C1C20' : '#FFFFFF',
    fg: c.fg,
    bodyCol: isDark ? '#CBD5E1' : '#2E2E34',
    mutedCol: isDark ? '#7A7A85' : '#55555E',
    borderCol: isDark ? '#2E2E34' : '#121214',
    accent: c.accent,
    accentFg: isDark ? '#121214' : '#F7F6F2',
    secondary: c.secondary,
    secondaryFg: isDark ? '#F7F6F2' : '#121214'
  };
  applyDeckPaletteObject(pal);
}

function isMobileViewport() {
  return typeof window !== 'undefined' && window.innerWidth < 1025;
}

function getInitialResponsiveZoom() {
  if (typeof window === 'undefined') return 0.44;
  if (window.innerWidth < 1025) {
    const byW = (window.innerWidth - 28) / CANVAS_W;
    const byH = (window.innerHeight - 235) / CANVAS_H;
    return Math.min(0.44, Math.max(0.22, Math.round(Math.min(byW, byH) * 100) / 100));
  }
  return 0.44;
}

function fitZoomToScreen() {
  const strip = document.getElementById('pd-center-strip');
  const availW = strip ? Math.max(260, strip.clientWidth - 40) : Math.max(260, window.innerWidth - 40);
  const availH = strip ? Math.max(320, strip.clientHeight - 70) : Math.max(320, window.innerHeight - 180);
  const nextZ = Math.min(0.65, Math.max(0.2, Math.min(availW / CANVAS_W, availH / CANVAS_H)));
  state.zoom = Math.round(nextZ * 100) / 100;
  renderCenterStripOnly();
}

const DRAFT_STORAGE_KEY = 'pixeldeck_temp_draft_v1';
const DRAFT_TTL_MS = 60 * 60 * 1000; // 1 jam

function loadTempDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.expiresAt || Date.now() >= parsed.expiresAt) {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
      return null;
    }
    if (!Array.isArray(parsed.slides) || !parsed.slides.length) return null;
    return parsed;
  } catch (_) {
    return null;
  }
}

let draftSaveTimer = null;
function saveTempDraftNow() {
  try {
    const existing = loadTempDraft();
    const expiresAt = existing?.expiresAt || (Date.now() + DRAFT_TTL_MS);
    state.draftExpiresAt = expiresAt;
    const payload = {
      savedAt: Date.now(),
      expiresAt,
      title: state.title,
      captionText: state.captionText,
      captionOptions: state.captionOptions,
      exportScale: state.exportScale,
      selectedSlideId: state.selectedSlideId,
      slides: state.slides
    };
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload));
  } catch (_) {}
}

function scheduleTempDraftSave() {
  clearTimeout(draftSaveTimer);
  draftSaveTimer = setTimeout(saveTempDraftNow, 350);
}

function clearTempDraft() {
  try { localStorage.removeItem(DRAFT_STORAGE_KEY); } catch (_) {}
  state.draftExpiresAt = null;
  state.slides = buildTemplateSlides(state.layoutMode, state.assets);
  state.selectedSlideId = state.slides[0].id;
  state.selectedElementId = null;
  render();
}

function getDraftRemainingMinutes() {
  if (!state.draftExpiresAt) return 60;
  return Math.max(0, Math.ceil((state.draftExpiresAt - Date.now()) / 60000));
}

function shouldShowWelcomeGuide() {
  try {
    return localStorage.getItem('pixeldeck_hide_welcome_guide') !== '1';
  } catch (_) {
    return true;
  }
}

function toggleHideWelcomeGuide(checked) {
  try {
    if (checked) localStorage.setItem('pixeldeck_hide_welcome_guide', '1');
    else localStorage.removeItem('pixeldeck_hide_welcome_guide');
  } catch (_) {}
}

  const restoredDraft = loadTempDraft();

const state = {
  title: restoredDraft?.title || 'Black Knight Devlog #12',
  layoutMode: 'showcase',
  showSafeZone: false,
  globalPixelGrid: false,
  snapToGrid: true,
  lockStaticLayout: true,
  zoom: getInitialResponsiveZoom(),
  exportScale: restoredDraft?.exportScale === 1 ? 1 : 2, // 1 = 1080x1350, 2 = 2160x2700 Ultra HD
  canvasTool: 'select', // 'select' | 'hand'
  spacePanning: false,
  mobileTab: 'canvas',
  mobileMenuOpen: false,
  isExporting: false,
  assets: INITIAL_ASSETS,
  slides: restoredDraft?.slides || INITIAL_SLIDES,
  selectedSlideId: (restoredDraft?.slides || INITIAL_SLIDES).some(s => s.id === restoredDraft?.selectedSlideId)
    ? restoredDraft.selectedSlideId
    : (restoredDraft?.slides || INITIAL_SLIDES)[0].id,
  selectedElementId: null,
  cropper: null, // { assetId, elementId }
  showSlideModal: false,
  showPackModal: false,
  showPaletteModal: false,
  showCaptionModal: false,
  showGuideModal: shouldShowWelcomeGuide(),
  captionText: restoredDraft?.captionText || '',
  captionOptions: Array.isArray(restoredDraft?.captionOptions) ? restoredDraft.captionOptions : [],
  captionCopied: false,
  draftExpiresAt: restoredDraft?.expiresAt || null,
  deckPaletteCustom: {
    theme: 'dark',
    bg: '#121214',
    fg: '#F7F6F2',
    accent: '#C8F135',
    secondary: '#FF4D2D'
  }
};

function getSelectedSlideIndex() {
  const idx = state.slides.findIndex(s => s.id === state.selectedSlideId);
  return idx >= 0 ? idx : 0;
}

function getSelectedSlide() {
  return state.slides[getSelectedSlideIndex()];
}

function getSelectedElement() {
  const slide = getSelectedSlide();
  if (!state.selectedElementId) return null;
  return slide.elements.find(e => e.id === state.selectedElementId) || null;
}

// =========================================================================
// 5. ACTIONS (LAYOUTS, SLIDES, ELEMENTS, ASSETS, LIVE TYPING)
// =========================================================================

function switchLayoutMode(mode) {
  state.layoutMode = mode;
  state.slides = buildTemplateSlides(mode, state.assets);
  state.selectedSlideId = state.slides[0].id;
  state.selectedElementId = null;
  render();
}

function selectSlide(slideId, elementId = null) {
  state.selectedSlideId = slideId;
  state.selectedElementId = elementId;
  state.mobileMenuOpen = false;
  render();
  const strip = document.getElementById('pd-center-strip');
  if (strip && isMobileViewport()) strip.scrollTop = 0;
}

function navigateSlide(delta) {
  const idx = getSelectedSlideIndex();
  const next = Math.max(0, Math.min(state.slides.length - 1, idx + delta));
  if (state.slides[next]) selectSlide(state.slides[next].id, null);
}

function addSlide() {
  state.showSlideModal = true;
  render();
}

function createSlideFromTemplate(category, variant = 1) {
  const ts = Date.now();
  const id = `slide-${ts}`;
  const num = state.slides.length + 1;
  const isEd = state.layoutMode === 'editorial';
  const diorama = state.assets.find(a => a.id === 'builtin-diorama') || state.assets[0];

  let slide = {
    id,
    name: `${String(num).padStart(2, '0')}-${category}`,
    theme: isEd ? 'paper' : 'dark',
    role: 'custom',
    layoutConfig: { mode: 'flex-col', gap: 32, align: 'flex-start', justify: 'flex-start' },
    elements: []
  };

  if (category === 'hook') {
    const styleMap = { 1: 'editorial-split', 2: 'bento-hero', 3: 'minimal-poster' };
    slide.role = 'cover';
    slide.name = `${String(num).padStart(2, '0')}-hook`;
    slide.layoutConfig = { mode: 'flex-col', gap: 32, align: 'flex-start', justify: 'center' };
    slide.elements = [
      {
        id: `el-${ts}-1`,
        type: 'hook',
        name: 'Modern Hook',
        colSpan: 2,
        alignSelf: 'stretch',
        width: 952,
        style: styleMap[variant] || 'editorial-split',
        badge: 'DEVLOG // 01',
        meta: '2D GAME ARCHITECTURE',
        headline: 'RAHASIA VISUAL',
        accentHeadline: 'PIXEL TAJAM',
        subhook: 'Panduan singkat menjaga ketajaman aset 2D dan keterbacaan kode di layar ponsel.',
        ctaCue: 'SWIPE UNTUK BEDAH',
        fontSize: 70,
        visible: true
      }
    ];
  } else if (category === 'materi') {
    slide.name = `${String(num).padStart(2, '0')}-materi`;
    if (variant === 1) {
      // 1. Editorial List & Penjelasan
      slide.role = 'editorial';
      slide.elements = [
        { id: `el-${ts}-1`, type: 'text', name: 'Label Materi', colSpan: 2, alignSelf: 'stretch', width: 952, content: '01 // PENJELASAN TEKNIS', variant: 'mono', fontSize: 22, color: '#C8F135', align: 'left', visible: true },
        { id: `el-${ts}-2`, type: 'text', name: 'Judul Materi', colSpan: 2, alignSelf: 'stretch', width: 952, content: 'INTEGER SCALING\nTANPA BLUR', variant: 'display', fontSize: 58, color: '#F7F6F2', align: 'left', visible: true },
        { id: `el-${ts}-3`, type: 'text', name: 'Isi Materi', colSpan: 2, alignSelf: 'stretch', width: 952, content: 'Kunci pembesaran gambar piksel pada kelipatan bulat (2x, 4x, 8x) agar setiap piksel tetap tajam sempurna.', variant: 'body', fontSize: 34, color: '#CBD5E1', align: 'left', visible: true }
      ];
    } else if (variant === 2) {
      // 2. Grid 2-Kolom: Pixel Art + 5-Color Swatch
      slide.role = 'editorial';
      slide.theme = 'paper';
      slide.layoutConfig = { mode: 'grid-2', gap: 28, align: 'flex-start', justify: 'flex-start' };
      slide.elements = [
        { id: `el-${ts}-1`, type: 'text', name: 'Judul Grid', colSpan: 2, alignSelf: 'stretch', width: 952, content: 'PALET & VISUAL\nBREAKDOWN', variant: 'display', fontSize: 56, color: '#121214', align: 'left', visible: true },
        { id: `el-${ts}-2`, type: 'pixelart', name: 'Pixel Art', colSpan: 1, alignSelf: 'flex-start', assetId: diorama.id, scale: 7, showPixelGrid: false, borderFrame: true, visible: true },
        { id: `el-${ts}-3`, type: 'swatch', name: 'Color Swatch', colSpan: 1, alignSelf: 'flex-start', colors: [...diorama.dominantColors], title: '5 DOMINANT HEX', visible: true },
        { id: `el-${ts}-4`, type: 'text', name: 'Catatan Bawah', colSpan: 2, alignSelf: 'stretch', width: 952, content: 'Palet 5 warna kontras tinggi menjaga siluet karakter tetap terbaca di layar ponsel.', variant: 'body', fontSize: 34, color: '#121214', align: 'left', visible: true }
      ];
    } else {
      // 3. Tutorial Step + Code Block + Callout 90°
      slide.role = 'step';
      slide.stepNumber = state.slides.filter(s => s.role === 'step').length + 1;
      slide.elements = [
        { id: `el-${ts}-1`, type: 'text', name: 'Judul Step', colSpan: 2, alignSelf: 'stretch', width: 952, content: 'IMPLEMENTASI\nKODE SHADER', variant: 'display', fontSize: 58, color: '#F7F6F2', align: 'left', visible: true },
        { id: `el-${ts}-2`, type: 'code', name: 'shader_fx.gdshader', colSpan: 2, alignSelf: 'stretch', width: 952, filename: 'shader_fx.gdshader', language: 'glsl', code: 'shader_type canvas_item;\nuniform float pulse = 2.5;\n\nvoid fragment() {\n    vec4 tex = texture(TEXTURE, UV);\n    float g = 0.15 * sin(TIME * pulse);\n    COLOR = tex + vec4(g, g, 0.0, 0.0);\n}', fontSize: 24, showLineNumbers: true, focusedLines: [6, 7], onLightSurface: false, visible: true },
        { id: `el-${ts}-3`, type: 'callout', name: 'Callout 90°', x: 540, y: 830, startX: 560, startY: 830, targetX: 460, targetY: 630, elbowMode: 'vh', label: 'Atur intensitas glow dengan fungsi sin(TIME)', color: '#C8F135', visible: true }
      ];
    }
  } else if (category === 'cta') {
    slide.role = 'cta';
    slide.name = `${String(num).padStart(2, '0')}-cta`;
    if (variant === 1) {
      // 1. Studio Wishlist Card
      slide.theme = 'paper';
      slide.layoutConfig = { mode: 'flex-col', gap: 32, align: 'flex-start', justify: 'center' };
      slide.elements = [
        { id: `el-${ts}-1`, type: 'sticker', name: 'Status Badge', colSpan: 2, alignSelf: 'flex-start', text: 'IG @RTRWSTUDIO', rotation: -4, bgColor: '#C8F135', textColor: '#121214', visible: true },
        { id: `el-${ts}-2`, type: 'cta', name: 'CTA Card', colSpan: 2, alignSelf: 'stretch', width: 952, gameTitle: 'RTRW STUDIO', genre: '2D Pixel Art / Visual Art', platform: 'Instagram @rtrwstudio', releaseStatus: 'Save & Share Postingan Ini', ctaText: 'FOLLOW @RTRWSTUDIO', visible: true }
      ];
    } else if (variant === 2) {
      // 2. Minimalist Dark CTA
      slide.theme = 'dark';
      slide.layoutConfig = { mode: 'flex-col', gap: 36, align: 'center', justify: 'center' };
      slide.elements = [
        { id: `el-${ts}-1`, type: 'sticker', name: 'Follow Tag', colSpan: 2, alignSelf: 'center', text: 'FOLLOW @RTRWSTUDIO', rotation: -4, bgColor: '#FF4D2D', textColor: '#F7F6F2', visible: true },
        { id: `el-${ts}-2`, type: 'text', name: 'CTA Headline', colSpan: 2, alignSelf: 'stretch', width: 952, content: 'SUKA DENGAN\nBREAKDOWN INI?', variant: 'display', fontSize: 68, color: '#F7F6F2', align: 'center', visible: true },
        { id: `el-${ts}-3`, type: 'text', name: 'CTA Sub', colSpan: 2, alignSelf: 'stretch', width: 952, content: 'Simpan postingan ini dan bagikan ke sesama developer game 2D.', variant: 'body', fontSize: 34, color: '#C8F135', align: 'center', visible: true }
      ];
    } else {
      // 3. Devlog Recap & Community CTA
      slide.theme = 'dark';
      slide.layoutConfig = { mode: 'flex-col', gap: 28, align: 'flex-start', justify: 'space-between' };
      slide.elements = [
        { id: `el-${ts}-1`, type: 'text', name: 'Recap Label', colSpan: 2, alignSelf: 'stretch', width: 952, content: 'NEXT STEP // KOMUNITAS', variant: 'mono', fontSize: 22, color: '#C8F135', align: 'left', visible: true },
        { id: `el-${ts}-2`, type: 'text', name: 'Recap Headline', colSpan: 2, alignSelf: 'stretch', width: 952, content: 'COBA DEMO &\nBERI MASUKAN', variant: 'display', fontSize: 64, color: '#F7F6F2', align: 'left', visible: true },
        { id: `el-${ts}-3`, type: 'cta', name: 'CTA Card', colSpan: 2, alignSelf: 'stretch', width: 952, gameTitle: 'RTRW STUDIO', genre: 'Visual Art & Game Dev', platform: 'Instagram @rtrwstudio', releaseStatus: 'Konten Baru Setiap Minggu', ctaText: 'FOLLOW @RTRWSTUDIO ↗', visible: true }
      ];
    }
  }

  state.slides.push(slide);
  state.selectedSlideId = id;
  state.selectedElementId = slide.elements[0]?.id || null;
  state.showSlideModal = false;
  render();
}

function addPresetBlock(kind) {
  const slide = getSelectedSlide();
  const isDark = slide.theme === 'dark';
  const ts = Date.now();
  const fg = isDark ? '#F7F6F2' : '#121214';
  const accent = isDark ? '#C8F135' : '#FF4D2D';

  if (kind === 'hook') {
    const hook = {
      id: `el-${ts}-1`,
      type: 'hook',
      name: 'Modern Hook',
      colSpan: 2,
      alignSelf: 'stretch',
      width: 952,
      style: 'editorial-split',
      badge: 'DEVLOG // 01',
      meta: '2D GAME ARCHITECTURE',
      headline: 'RAHASIA VISUAL',
      accentHeadline: 'PIXEL TAJAM',
      subhook: 'Panduan singkat menjaga ketajaman aset 2D dan keterbacaan kode di layar ponsel.',
      ctaCue: 'SWIPE UNTUK BEDAH',
      fontSize: 70,
      visible: true
    };
    slide.elements.push(hook);
    state.selectedElementId = hook.id;
  } else if (kind === 'materi') {
    const label = { id: `el-${ts}-1`, type: 'text', name: 'Label Materi', colSpan: 2, alignSelf: 'stretch', width: 952, content: '01 // PENJELASAN TEKNIS', variant: 'mono', fontSize: 22, color: accent, align: 'left', visible: true };
    const heading = { id: `el-${ts}-2`, type: 'text', name: 'Judul Materi', colSpan: 2, alignSelf: 'stretch', width: 952, content: 'POIN UTAMA\nMATERI', variant: 'display', fontSize: 56, color: fg, align: 'left', visible: true };
    const body = { id: `el-${ts}-3`, type: 'text', name: 'Isi Materi', colSpan: 2, alignSelf: 'stretch', width: 952, content: 'Tuliskan penjelasan ringkas, terstruktur, dan mudah dibaca di layar ponsel.', variant: 'body', fontSize: 34, color: isDark ? '#CBD5E1' : '#2E2E34', align: 'left', visible: true };
    slide.elements.push(label, heading, body);
    state.selectedElementId = body.id;
  } else if (kind === 'cta') {
    const cta = { id: `el-${ts}-1`, type: 'cta', name: 'CTA Card', colSpan: 2, alignSelf: 'stretch', width: 952, gameTitle: 'RTRW STUDIO', genre: '2D Pixel Art / Visual Art', platform: 'Instagram @rtrwstudio', releaseStatus: 'Save & Share Postingan Ini', ctaText: 'FOLLOW @RTRWSTUDIO', visible: true };
    slide.elements.push(cta);
    state.selectedElementId = cta.id;
  }
  render();
}

function duplicateSlide(slideId) {
  const idx = state.slides.findIndex(s => s.id === slideId);
  if (idx < 0) return;
  const orig = state.slides[idx];
  const clone = JSON.parse(JSON.stringify(orig));
  clone.id = `slide-${Date.now()}`;
  clone.name = `${orig.name}-copy`;
  clone.elements.forEach((e, i) => (e.id = `el-${Date.now()}-${i}`));
  state.slides.splice(idx + 1, 0, clone);
  state.selectedSlideId = clone.id;
  state.selectedElementId = null;
  render();
}

function deleteSlide(slideId) {
  if (state.slides.length <= 1) return;
  state.slides = state.slides.filter(s => s.id !== slideId);
  if (state.selectedSlideId === slideId) {
    state.selectedSlideId = state.slides[0].id;
    state.selectedElementId = null;
  }
  render();
}

function moveSlide(slideId, dir) {
  const idx = state.slides.findIndex(s => s.id === slideId);
  const next = idx + dir;
  if (idx < 0 || next < 0 || next >= state.slides.length) return;
  const [item] = state.slides.splice(idx, 1);
  state.slides.splice(next, 0, item);
  render();
}

function updateSlideProp(field, value, liveOnly = false) {
  const s = getSelectedSlide();
  if (field === 'panoramicAssetId' && s.panoramic) {
    s.panoramic.assetId = value;
  } else {
    s[field] = value;
    if (field === 'theme') s.palette = undefined;
  }
  if (liveOnly) renderCenterStripOnly();
  else render();
}

function updateSlideLayout(field, value) {
  const s = getSelectedSlide();
  if (!s.layoutConfig) {
    s.layoutConfig = { mode: 'flex-col', gap: 28, align: 'flex-start', justify: 'flex-start' };
  }
  s.layoutConfig[field] = value;
  if (field === 'align') {
    s.elements.forEach(el => {
      if (el.type !== 'callout' && (el.alignSelf === 'stretch' || !el.alignSelf)) {
        el.alignSelf = value === 'center' ? 'center' : value === 'flex-end' ? 'flex-end' : 'auto';
      }
    });
  }
  render();
}

function centerSlideLayoutXY() {
  const s = getSelectedSlide();
  if (!s.layoutConfig) {
    s.layoutConfig = { mode: 'flex-col', gap: 28, align: 'center', justify: 'center' };
  } else {
    s.layoutConfig.align = 'center';
    s.layoutConfig.justify = 'center';
  }
  s.elements.forEach(el => {
    if (el.type !== 'callout') {
      el.alignSelf = 'center';
    }
  });
  render();
}

function estimateElementBox(el) {
  if (el.type === 'text') {
    const charRatio = el.variant === 'display' ? 0.78 : el.variant === 'mono' ? 0.62 : 0.56;
    let totalLines = 0;
    String(el.content || '').split('\n').forEach(p => {
      totalLines += Math.max(1, Math.ceil((p.length * el.fontSize * charRatio) / Math.max(1, el.width)));
    });
    const lh = el.fontSize * (el.variant === 'display' ? 1.05 : 1.5);
    return { x: el.x, y: el.y, w: el.width, h: Math.round(totalLines * lh) };
  }
  if (el.type === 'pixelart') {
    const asset = state.assets.find(a => a.id === el.assetId);
    const sw = el.cropRect ? el.cropRect.w : (asset ? asset.width : 64);
    const sh = el.cropRect ? el.cropRect.h : (asset ? asset.height : 64);
    return { x: el.x, y: el.y, w: sw * el.scale, h: sh * el.scale + (el.label ? 32 : 0) };
  }
  if (el.type === 'code') {
    const lines = String(el.code || '').split('\n').length;
    return { x: el.x, y: el.y, w: el.width, h: Math.round(100 + lines * el.fontSize * 1.45) };
  }
  if (el.type === 'sticker') return { x: el.x, y: el.y, w: 240, h: 56 };
  if (el.type === 'callout') return { x: el.x, y: el.y, w: 360, h: 110 };
  if (el.type === 'swatch') return { x: el.x, y: el.y, w: 380, h: 376 };
  if (el.type === 'cta') return { x: el.x, y: el.y, w: el.width, h: 420 };
  return { x: el.x, y: el.y, w: 300, h: 100 };
}

function boxesOverlap(a, b, pad = 16) {
  return !(
    a.x + a.w + pad <= b.x ||
    b.x + b.w + pad <= a.x ||
    a.y + a.h + pad <= b.y ||
    b.y + b.h + pad <= a.y
  );
}

function findNonOverlappingPos(slide, w, h, prefX, prefY) {
  const existing = slide.elements.filter(e => e.visible).map(estimateElementBox);
  const startY = slide.role === 'step' ? 168 : 144;
  for (let y = prefY; y <= CANVAS_H - SAFE_BOTTOM - h; y += 32) {
    const cand = { x: prefX, y, w, h };
    if (!existing.some(b => boxesOverlap(cand, b))) return { x: prefX, y };
  }
  for (let y = startY; y <= CANVAS_H - SAFE_BOTTOM - h; y += 32) {
    const cand = { x: prefX, y, w, h };
    if (!existing.some(b => boxesOverlap(cand, b))) return { x: prefX, y };
  }
  return { x: prefX, y: Math.min(CANVAS_H - SAFE_BOTTOM - h, startY + existing.length * 40) };
}

function autoArrangeSlide(slideId) {
  const slide = state.slides.find(s => s.id === slideId);
  if (!slide) return;
  let curY = slide.role === 'step' ? 168 : 144;
  slide.elements.forEach(el => {
    if (!el.visible) return;
    const dom = document.querySelector(`[data-slide-el="${slideId}:${el.id}"]`);
    const realH = dom && dom.offsetHeight ? dom.offsetHeight : estimateElementBox(el).h;
    el.x = 64;
    el.y = curY;
    curY += realH + 28;
  });
  render();
}

function addComponent(type) {
  const slide = getSelectedSlide();
  const isDark = slide.theme === 'dark';
  const id = `el-${Date.now()}`;
  let el;
  if (type === 'text') {
    const pos = findNonOverlappingPos(slide, 900, 110, 64, 240);
    el = { id, type: 'text', name: 'Teks Baru', x: pos.x, y: pos.y, width: 900, content: 'Catatan teknis atau narasi game dev.', variant: 'body', fontSize: 36, color: isDark ? '#F7F6F2' : '#121214', align: 'left', visible: true };
  } else if (type === 'code') {
    const pos = findNonOverlappingPos(slide, 952, 240, 64, 400);
    el = { id, type: 'code', name: 'Blok Kode', x: pos.x, y: pos.y, width: 952, filename: 'player_dash.gd', language: 'gdscript', code: 'func _physics_process(delta: float) -> void:\n    velocity.y += GRAVITY * delta\n    move_and_slide()', fontSize: 26, showLineNumbers: true, focusedLines: [2], onLightSurface: !isDark, visible: true };
  } else if (type === 'sticker') {
    const pos = findNonOverlappingPos(slide, 240, 56, 64, 152);
    el = { id, type: 'sticker', name: 'Stiker Pill', x: pos.x, y: pos.y, text: 'NEW BUILD', rotation: -4, fontSize: 22, bgColor: '#FF4D2D', textColor: '#F7F6F2', visible: true };
  } else if (type === 'callout') {
    const pos = findNonOverlappingPos(slide, 360, 110, 540, 820);
    el = { id, type: 'callout', name: 'Callout 90°', x: pos.x, y: pos.y, targetX: 380, targetY: Math.max(200, pos.y - 120), label: 'Detail penting di sini', color: '#C8F135', visible: true };
  } else if (type === 'swatch') {
    const ref = getSlideRefAsset(slide) || state.assets[0];
    const pos = findNonOverlappingPos(slide, 380, 376, 620, 500);
    el = { id, type: 'swatch', name: 'Color Swatch', x: pos.x, y: pos.y, colors: [...ref.dominantColors], title: '5 DOMINANT HEX', visible: true };
  }
  if (el) {
    slide.elements.push(el);
    state.selectedElementId = el.id;
    render();
  }
}

function getSlideRefAsset(slide) {
  const px = slide.elements.find(e => e.type === 'pixelart');
  if (px) return state.assets.find(a => a.id === px.assetId);
  if (slide.panoramic) return state.assets.find(a => a.id === slide.panoramic.assetId);
  return state.assets[0];
}

function addPixelArtToSlide(assetId, cropRect = null) {
  const asset = state.assets.find(a => a.id === assetId);
  if (!asset) return;
  const slide = getSelectedSlide();
  const scale = asset.width <= 64 ? 8 : 4;
  const sw = cropRect ? cropRect.w : asset.width;
  const sh = cropRect ? cropRect.h : asset.height;
  const pos = findNonOverlappingPos(slide, sw * scale, sh * scale, 64, 240);
  const el = {
    id: `el-${Date.now()}`,
    type: 'pixelart',
    name: asset.name,
    assetId: asset.id,
    x: pos.x,
    y: pos.y,
    scale,
    cropRect: cropRect || undefined,
    showPixelGrid: false,
    borderFrame: true,
    visible: true
  };
  slide.elements.forEach(e => {
    if (e.type === 'swatch') e.colors = [...asset.dominantColors];
  });
  slide.elements.push(el);
  state.selectedElementId = el.id;
  render();
}

function updateElementProp(elId, field, value, liveOnly = false) {
  const slide = getSelectedSlide();
  const el = slide.elements.find(e => e.id === elId);
  if (!el) return;
  el[field] = value;

  if (field === 'assetId') {
    el.cropRect = undefined;
    const asset = state.assets.find(a => a.id === value);
    if (asset) {
      slide.elements.forEach(e => {
        if (e.type === 'swatch') e.colors = [...asset.dominantColors];
      });
    }
  }

  if (liveOnly) {
    renderSlideOnly(slide.id);
    if (el.type === 'text' && field === 'content') {
      const badge = document.getElementById('insp-word-badge');
      if (badge) {
        const w = el.content.trim().split(/\s+/).filter(Boolean).length;
        badge.textContent = `${w}/${MAX_TEXT_WORDS} KATA`;
        badge.style.color = w > MAX_TEXT_WORDS ? '#F4D06F' : '#C8F135';
      }
    }
    if (el.type === 'code' && field === 'code') {
      const lim = analyzeCodeLimits(el.code);
      const badge = document.getElementById('insp-code-badge');
      if (badge) {
        badge.textContent = `${lim.lineCount}/14L • ${lim.maxLineLength}/48C`;
        badge.style.color = lim.exceedsLines || lim.exceedsChars ? '#F4D06F' : '#C8F135';
      }
      const pills = document.getElementById('insp-line-pills');
      if (pills) {
        const lines = el.code.split('\n');
        pills.innerHTML = lines.map((_, i) => {
          const ln = i + 1;
          const act = (el.focusedLines || []).includes(ln);
          return `<button type="button" class="pd-btn ${act ? 'pd-btn-active' : ''}" style="padding:3px 7px;font-size:10px;" onclick="toggleFocusLine('${el.id}', ${ln})">L${String(ln).padStart(2, '0')}</button>`;
        }).join('');
      }
    }
  } else {
    render();
  }
}

function alignElementSlot(elId, axis, slot) {
  const slide = getSelectedSlide();
  const el = slide.elements.find(e => e.id === elId);
  if (!el) return;
  const dom = document.querySelector(`[data-slide-el="${slide.id}:${el.id}"]`);
  const box = estimateElementBox(el);
  const realW = dom && dom.offsetWidth ? dom.offsetWidth : box.w;
  const realH = dom && dom.offsetHeight ? dom.offsetHeight : box.h;

  if (axis === 'x') {
    if (slot === 'left') el.x = OUTER_PAD;
    else if (slot === 'center') el.x = Math.round((CANVAS_W - realW) / 2);
    else if (slot === 'right') el.x = CANVAS_W - OUTER_PAD - realW;
  } else if (axis === 'y') {
    const topSafe = slide.role === 'step' ? 168 : 144;
    if (slot === 'top') el.y = topSafe;
    else if (slot === 'middle') el.y = Math.round((CANVAS_H - realH) / 2);
    else if (slot === 'bottom') el.y = CANVAS_H - SAFE_BOTTOM - realH;
  }
  render();
}

function nudgeElement(elId, dx, dy) {
  const slide = getSelectedSlide();
  const el = slide.elements.find(e => e.id === elId);
  if (!el) return;
  el.x += dx;
  el.y += dy;
  render();
}

function toggleFocusLine(elId, ln) {
  const slide = getSelectedSlide();
  const el = slide.elements.find(e => e.id === elId);
  if (!el) return;
  const cur = el.focusedLines || [];
  if (cur.includes(ln)) el.focusedLines = cur.filter(n => n !== ln);
  else el.focusedLines = [...cur.slice(-2), ln].sort((a, b) => a - b);
  render();
}

function deleteElement(elId) {
  const slide = getSelectedSlide();
  slide.elements = slide.elements.filter(e => e.id !== elId);
  if (state.selectedElementId === elId) state.selectedElementId = null;
  render();
}

function duplicateElement(elId) {
  const slide = getSelectedSlide();
  const orig = slide.elements.find(e => e.id === elId);
  if (!orig) return;
  const clone = JSON.parse(JSON.stringify(orig));
  clone.id = `el-${Date.now()}`;
  clone.name = `${orig.name} (Copy)`;
  clone.x += 24;
  clone.y += 24;
  slide.elements.push(clone);
  state.selectedElementId = clone.id;
  render();
}

function moveElementOrder(elId, dir) {
  const slide = getSelectedSlide();
  const idx = slide.elements.findIndex(e => e.id === elId);
  const next = idx + dir;
  if (idx < 0 || next < 0 || next >= slide.elements.length) return;
  const [item] = slide.elements.splice(idx, 1);
  slide.elements.splice(next, 0, item);
  render();
}

function toggleElementVisible(elId) {
  const slide = getSelectedSlide();
  const el = slide.elements.find(e => e.id === elId);
  if (!el) return;
  el.visible = !el.visible;
  render();
}

function handleUploadFiles(files) {
  Array.from(files).forEach(file => {
    if (file.type !== 'image/png' && file.type !== 'image/gif') return;
    const reader = new FileReader();
    reader.onload = e => {
      const dataUrl = e.target.result;
      const img = new Image();
      img.onload = () => {
        const dominantColors = extractDominantColorsFromImage(img, 5);
        state.assets.unshift({
          id: `asset-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: file.name,
          dataUrl,
          width: img.width,
          height: img.height,
          dominantColors,
          isPanoramic: img.width >= img.height * 2
        });
        render();
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

function deleteAsset(assetId) {
  if (state.assets.length <= 1) return;
  state.assets = state.assets.filter(a => a.id !== assetId);
  render();
}

// =========================================================================
// 6. ON-CANVAS DRAG & RESIZE INTERACTIONS
// =========================================================================

function computePrecisionSnap(rawX, rawY, slide, elId) {
  if (!state.snapToGrid) {
    return { x: rawX, y: rawY, guideX: null, guideY: null };
  }
  const threshold = 14;
  const xTargets = [64, 135, 270, 405, 540, 675, 810, 945, 1016];
  const yTargets = [120, 160, 270, 405, 540, 675, 810, 945, 1080, 1210];

  slide.elements.forEach(other => {
    if (other.id !== elId && other.visible) {
      xTargets.push(other.x);
      yTargets.push(other.y);
    }
  });

  let finalX = Math.round(rawX / 8) * 8;
  let guideX = null;
  let bestDx = threshold + 1;
  for (const tx of xTargets) {
    const d = Math.abs(rawX - tx);
    if (d < bestDx) {
      bestDx = d;
      finalX = tx;
      guideX = tx;
    }
  }

  let finalY = Math.round(rawY / 8) * 8;
  let guideY = null;
  let bestDy = threshold + 1;
  for (const ty of yTargets) {
    const d = Math.abs(rawY - ty);
    if (d < bestDy) {
      bestDy = d;
      finalY = ty;
      guideY = ty;
    }
  }

  return { x: finalX, y: finalY, guideX, guideY };
}

function startCanvasPan(evt) {
  const strip = document.getElementById('pd-center-strip');
  if (!strip) return;
  const isBgDrag = evt.button === 0 && evt.target === strip;
  const isPanTrigger = state.canvasTool === 'hand' || state.spacePanning || evt.button === 1 || isBgDrag;
  if (!isPanTrigger) return;
  evt.preventDefault();
  evt.stopPropagation();
  const startX = evt.clientX;
  const startY = evt.clientY;
  const origSL = strip.scrollLeft;
  const origST = strip.scrollTop;
  strip.style.cursor = 'grabbing';
  const onMove = mv => {
    strip.scrollLeft = origSL - (mv.clientX - startX);
    strip.scrollTop = origST - (mv.clientY - startY);
  };
  const onUp = () => {
    strip.style.cursor = '';
    window.removeEventListener('mousemove', onMove);
    window.removeEventListener('mouseup', onUp);
  };
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);
}

function setSlideAlignXY(align, justify) {
  const s = getSelectedSlide();
  if (!s.layoutConfig) s.layoutConfig = { mode: 'flex-col', gap: 28, align: 'flex-start', justify: 'flex-start' };
  s.layoutConfig.align = align;
  s.layoutConfig.justify = justify;
  render();
}

function startElementDrag(evt, slideId, elId) {
  if (state.canvasTool === 'hand' || state.spacePanning || evt.button === 1) {
    startCanvasPan(evt);
    return;
  }
  evt.stopPropagation();
  state.selectedSlideId = slideId;
  state.selectedElementId = elId;

  const slide = state.slides.find(s => s.id === slideId);
  const el = slide?.elements.find(e => e.id === elId);
  if (!el) return;

  // Semua elemen statis saat lockStaticLayout aktif kecuali Callout
  if (el.type !== 'callout' && state.lockStaticLayout) {
    render();
    return;
  }

  const startX = evt.clientX;
  const startY = evt.clientY;
  const origX = el.x;
  const origY = el.y;
  const origSX = el.startX !== undefined ? el.startX : el.x + 20;
  const origSY = el.startY !== undefined ? el.startY : el.y + 20;
  const elDom = evt.currentTarget;

  const onMove = mv => {
    const dx = Math.round((mv.clientX - startX) / state.zoom);
    const dy = Math.round((mv.clientY - startY) / state.zoom);
    el.x = origX + dx;
    el.y = origY + dy;
    if (el.startX !== undefined) el.startX = origSX + dx;
    if (el.startY !== undefined) el.startY = origSY + dy;
    renderCenterStripOnly();
  };

  const onUp = () => {
    window.removeEventListener('mousemove', onMove);
    window.removeEventListener('mouseup', onUp);
    render();
  };

  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);
}

function startCalloutPointDrag(evt, slideId, elId, which) {
  evt.stopPropagation();
  const slide = state.slides.find(s => s.id === slideId);
  const el = slide?.elements.find(e => e.id === elId);
  if (!el) return;

  const startMouseX = evt.clientX;
  const startMouseY = evt.clientY;
  const origX = which === 'start' ? (el.startX !== undefined ? el.startX : el.x + 20) : el.targetX;
  const origY = which === 'start' ? (el.startY !== undefined ? el.startY : el.y + 20) : el.targetY;

  const onMove = mv => {
    const nx = origX + Math.round((mv.clientX - startMouseX) / state.zoom);
    const ny = origY + Math.round((mv.clientY - startMouseY) / state.zoom);
    if (which === 'start') {
      el.startX = nx;
      el.startY = ny;
    } else {
      el.targetX = nx;
      el.targetY = ny;
    }
    renderCenterStripOnly();
  };

  const onUp = () => {
    window.removeEventListener('mousemove', onMove);
    window.removeEventListener('mouseup', onUp);
    render();
  };

  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);
}

function startWidthResize(evt, slideId, elId, minW, maxW) {
  evt.stopPropagation();
  const slide = state.slides.find(s => s.id === slideId);
  const el = slide?.elements.find(e => e.id === elId);
  if (!el) return;
  const startX = evt.clientX;
  const origW = el.width;

  const onMove = mv => {
    const dx = Math.round((mv.clientX - startX) / state.zoom);
    el.width = Math.max(minW, Math.min(maxW, origW + dx));
    renderCenterStripOnly();
  };
  const onUp = () => {
    window.removeEventListener('mousemove', onMove);
    window.removeEventListener('mouseup', onUp);
    render();
  };
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);
}

function startPixelScaleDrag(evt, slideId, elId, srcW) {
  evt.stopPropagation();
  const slide = state.slides.find(s => s.id === slideId);
  const el = slide?.elements.find(e => e.id === elId);
  if (!el) return;
  const startX = evt.clientX;
  const origW = srcW * el.scale;
  const scales = [1, 2, 4, 8];

  const onMove = mv => {
    const dx = (mv.clientX - startX) / state.zoom;
    const target = (origW + dx) / Math.max(1, srcW);
    let nearest = scales[0];
    let best = Infinity;
    scales.forEach(s => {
      const d = Math.abs(s - target);
      if (d < best) { best = d; nearest = s; }
    });
    el.scale = nearest;
    renderCenterStripOnly();
  };
  const onUp = () => {
    window.removeEventListener('mousemove', onMove);
    window.removeEventListener('mouseup', onUp);
    render();
  };
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);
}

function startCalloutTargetDrag(evt, slideId, elId) {
  evt.stopPropagation();
  const slide = state.slides.find(s => s.id === slideId);
  const el = slide?.elements.find(e => e.id === elId);
  if (!el) return;
  const startX = evt.clientX;
  const startY = evt.clientY;
  const ox = el.targetX;
  const oy = el.targetY;

  const onMove = mv => {
    el.targetX = ox + Math.round((mv.clientX - startX) / state.zoom);
    el.targetY = oy + Math.round((mv.clientY - startY) / state.zoom);
    renderCenterStripOnly();
  };
  const onUp = () => {
    window.removeEventListener('mousemove', onMove);
    window.removeEventListener('mouseup', onUp);
    render();
  };
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);
}

function handleCodeKeydown(e, elId) {
  if (e.key === 'Tab') {
    e.preventDefault();
    const ta = e.target;
    const s = ta.selectionStart;
    const end = ta.selectionEnd;
    ta.value = ta.value.substring(0, s) + '  ' + ta.value.substring(end);
    ta.selectionStart = ta.selectionEnd = s + 2;
    updateElementProp(elId, 'code', ta.value, true);
  }
}

// =========================================================================
// 7. SLIDE RENDERER (1080 x 1350 PX)
// =========================================================================

function renderSlideElementHTML(el, slide, isSel) {
  if (!el.visible) return '';
  const pal = getSlidePalette(slide);
  const isDark = slide.theme === 'dark';
  const fg = pal.fg;
  const borderCol = pal.borderCol;
  const outlineStyle = isSel ? `outline:3px dashed ${pal.accent};outline-offset:6px;z-index:30;` : 'z-index:10;';

  let inner = '';

  if (el.type === 'text') {
    const words = el.content.trim().split(/\s+/).filter(Boolean).length;
    const tooDense = words > MAX_TEXT_WORDS;
    const ff = el.variant === 'display' ? 'var(--font-display)' : el.variant === 'mono' ? 'var(--font-mono)' : 'var(--font-body)';
    const fw = el.variant === 'display' ? 800 : 500;
    const lh = el.variant === 'display' ? 1.05 : 1.5;
    const ls = el.variant === 'display' ? '-0.03em' : '0em';
    inner = `
      <div style="width:100%;position:relative;">
        <div style="font-family:${ff};font-size:${el.fontSize}px;font-weight:${fw};line-height:${lh};letter-spacing:${ls};color:${el.color};text-align:${el.align};white-space:pre-wrap;word-break:break-word;">${escapeHtml(el.content)}</div>
        ${tooDense ? `<div style="position:absolute;top:-30px;left:0;background:#F4D06F;color:#121214;font-family:var(--font-mono);font-size:14px;font-weight:700;padding:2px 8px;border:1.5px solid #121214;">⚠ DENSITY: ${words}/${MAX_TEXT_WORDS} WORDS</div>` : ''}
      </div>
    `;
  } else if (el.type === 'pixelart') {
    const asset = state.assets.find(a => a.id === el.assetId);
    if (!asset) return '';
    const sw = el.cropRect ? el.cropRect.w : asset.width;
    const sh = el.cropRect ? el.cropRect.h : asset.height;
    const dw = sw * el.scale;
    const dh = sh * el.scale;
    const showGrid = el.showPixelGrid || state.globalPixelGrid;
    const imgLeft = el.cropRect ? -(el.cropRect.x * el.scale) : 0;
    const imgTop = el.cropRect ? -(el.cropRect.y * el.scale) : 0;
    inner = `
      <div style="position:relative;display:inline-block;">
        <div style="width:${dw}px;height:${dh}px;overflow:hidden;position:relative;background:#0D0D0F;${el.borderFrame ? `border:2px solid ${borderCol};box-shadow:4px 4px 0px ${isDark ? '#C8F135' : '#121214'};` : ''}">
          <img src="${asset.dataUrl}" class="pixelated" draggable="false" style="position:absolute;left:${imgLeft}px;top:${imgTop}px;width:${asset.width * el.scale}px;height:${asset.height * el.scale}px;max-width:none;pointer-events:none;" />
          ${showGrid && el.scale >= 4 ? `<div style="position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(to right,rgba(247,246,242,0.18) 1px,transparent 1px),linear-gradient(to bottom,rgba(247,246,242,0.18) 1px,transparent 1px);background-size:${el.scale}px ${el.scale}px;"></div>` : ''}
        </div>
        ${el.label ? `<div style="margin-top:10px;font-family:var(--font-mono);font-size:18px;font-weight:700;color:${isDark ? '#C8F135' : '#121214'};">${escapeHtml(el.label)}</div>` : ''}
        ${isSel ? `<div onmousedown="startPixelScaleDrag(event, '${slide.id}', '${el.id}', ${sw})" style="position:absolute;right:-12px;bottom:${el.label ? 24 : -12}px;width:24px;height:24px;background:#C8F135;border:2px solid #121214;cursor:nwse-resize;display:flex;align-items:center;justify-content:center;font-family:var(--font-mono);font-size:11px;font-weight:700;color:#121214;">${el.scale}×</div>` : ''}
      </div>
    `;
  } else if (el.type === 'code') {
    const lines = el.code.split('\n');
    const lim = analyzeCodeLimits(el.code);
    const hasFocus = (el.focusedLines || []).length > 0;
    const shadowCol = el.onLightSurface ? '#121214' : '#C8F135';
    const marginX = 28 + (el.showLineNumbers ? 56 : 0) + 48 * (el.fontSize * 0.6);

    inner = `
      <div style="width:100%;background:#0D0D0F;border:1.5px solid #2E2E34;box-shadow:4px 4px 0px ${shadowCol};position:relative;">
        ${lim.exceedsLines || lim.exceedsChars ? `<div style="background:#F4D06F;color:#121214;font-family:var(--font-mono);font-size:15px;font-weight:700;padding:4px 12px;border-bottom:1.5px solid #121214;">⚠ GUARDRAIL: ${lim.exceedsLines ? `${lim.lineCount}/14 LINES ` : ''}${lim.exceedsChars ? `MAX ${lim.maxLineLength}/48 CHARS` : ''}</div>` : ''}
        <div style="height:44px;background:#1C1C20;border-bottom:1.5px solid #2E2E34;padding:0 18px;display:flex;align-items:center;justify-content:space-between;">
          <span class="code-no-ligatures" style="font-size:18px;color:#F7F6F2;font-weight:500;">${escapeHtml(el.filename)}</span>
          <span style="background:#C8F135;color:#121214;font-family:var(--font-mono);font-size:15px;font-weight:700;padding:3px 10px;letter-spacing:0.05em;">${LANG_LABELS[el.language] || 'CODE'}</span>
        </div>
        <div style="padding:28px;position:relative;overflow:hidden;">
          ${marginX < el.width - 10 ? `<div style="position:absolute;top:0;bottom:0;left:${marginX}px;border-left:1px dashed rgba(244,208,111,0.25);pointer-events:none;"></div>` : ''}
          ${lines.map((lt, idx) => {
            const ln = idx + 1;
            const foc = (el.focusedLines || []).includes(ln);
            const op = hasFocus ? (foc ? 1 : 0.35) : 1;
            const toks = tokenizeLine(lt, el.language);
            const tokHtml = toks.length ? toks.map(t => `<span style="color:${SYNTAX_COLORS[t.type]};">${escapeHtml(t.text)}</span>`).join('') : ' ';
            return `
              <div style="display:flex;align-items:baseline;opacity:${op};background:${foc ? 'rgba(200,241,53,0.12)' : 'transparent'};border-left:3px solid ${foc ? '#C8F135' : 'transparent'};margin-left:-28px;padding-left:25px;padding-right:12px;">
                ${el.showLineNumbers ? `<span class="code-no-ligatures" style="color:#7A7A85;font-size:${el.fontSize}px;line-height:1.45;margin-right:24px;min-width:32px;flex-shrink:0;user-select:none;">${String(ln).padStart(2, '0')}</span>` : ''}
                <span class="code-no-ligatures" style="font-size:${el.fontSize}px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere;flex:1;min-width:0;">${tokHtml}</span>
              </div>
            `;
          }).join('')}
        </div>
        ${isSel ? `<div onmousedown="startWidthResize(event, '${slide.id}', '${el.id}', 500, 980)" style="position:absolute;right:-12px;top:50%;transform:translateY(-50%);width:18px;height:44px;background:#C8F135;border:2px solid #121214;cursor:ew-resize;"></div>` : ''}
      </div>
    `;
  } else if (el.type === 'sticker') {
    inner = `
      <div class="sticker-pill" style="background:${el.bgColor};color:${el.textColor};font-family:var(--font-mono);font-size:${el.fontSize || 22}px;font-weight:700;padding:10px 24px;border:2px solid #121214;box-shadow:4px 4px 0px #121214;transform:rotate(${el.rotation}deg);white-space:nowrap;letter-spacing:0.04em;">
        ${escapeHtml(el.text)}
      </div>
    `;
  } else if (el.type === 'callout') {
    const absStartX = el.startX !== undefined ? el.startX : el.x + 20;
    const absStartY = el.startY !== undefined ? el.startY : el.y + 20;
    const minX = Math.min(absStartX, el.targetX) - el.x - 20;
    const minY = Math.min(absStartY, el.targetY) - el.y - 20;
    const sx = absStartX - el.x - minX;
    const sy = absStartY - el.y - minY;
    const tx = el.targetX - el.x - minX;
    const ty = el.targetY - el.y - minY;
    const elbowX = el.elbowMode === 'hv' ? tx : sx;
    const elbowY = el.elbowMode === 'hv' ? sy : ty;
    const svgW = Math.abs(el.targetX - absStartX) + 80;
    const svgH = Math.abs(el.targetY - absStartY) + 80;

    inner = `
      <div style="position:relative;">
        <svg width="${svgW}" height="${svgH}" style="position:absolute;left:${minX}px;top:${minY}px;pointer-events:none;overflow:visible;">
          <polyline points="${sx},${sy} ${elbowX},${elbowY} ${tx},${ty}" fill="none" stroke="${el.color}" stroke-width="3" />
          <circle cx="${sx}" cy="${sy}" r="5" fill="${el.color}" />
          <circle cx="${tx}" cy="${ty}" r="6" fill="${el.color}" />
        </svg>
        <div style="background:#0D0D0F;color:#F7F6F2;border:2px solid ${el.color};box-shadow:4px 4px 0px ${el.color};padding:14px 18px;max-width:360px;font-family:var(--font-body);font-size:24px;font-weight:500;line-height:1.35;">${escapeHtml(el.label)}</div>
        ${isSel ? `
          <div onmousedown="startCalloutPointDrag(event, '${slide.id}', '${el.id}', 'start')" title="Geser Ujung Pangkal Garis" style="position:absolute;left:${absStartX - el.x - 12}px;top:${absStartY - el.y - 12}px;width:24px;height:24px;background:#C8F135;border:2px solid #121214;cursor:grab;z-index:41;"></div>
          <div onmousedown="startCalloutPointDrag(event, '${slide.id}', '${el.id}', 'target')" title="Geser Ujung Panah Target" style="position:absolute;left:${el.targetX - el.x - 12}px;top:${el.targetY - el.y - 12}px;width:24px;height:24px;background:#FF4D2D;border:2px solid #F7F6F2;cursor:crosshair;z-index:42;"></div>
        ` : ''}
      </div>
    `;
  } else if (el.type === 'swatch') {
    inner = `
      <div style="width:380px;background:${pal.cardBg};border:2px solid ${borderCol};box-shadow:4px 4px 0px ${isDark ? pal.accent : '#121214'};padding:20px;">
        <div style="font-family:var(--font-mono);font-size:18px;font-weight:700;margin-bottom:16px;color:${fg};">${escapeHtml(el.title)}</div>
        <div style="display:flex;flex-direction:column;gap:12px;">
          ${(el.colors || []).slice(0, 5).map(hex => `
            <div style="display:flex;align-items:center;gap:14px;">
              <div style="width:52px;height:52px;background:${escapeHtml(hex)};border:1.5px solid ${borderCol};flex-shrink:0;"></div>
              <span style="font-family:var(--font-mono);font-size:22px;font-weight:700;color:${fg};">${escapeHtml(hex)}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else if (el.type === 'hook') {
    const st = el.style || 'editorial-split';
    const fz = Number(el.fontSize) || 70;
    const accentBg = pal.accent;
    const accentFg = pal.accentFg;
    const secBg = pal.secondary;
    const secFg = pal.secondaryFg;
    const cardBg = pal.cardBg;
    const subCol = pal.bodyCol;

    if (st === 'bento-hero') {
      inner = `
        <div style="width:100%;height:100%;padding:48px;display:flex;flex-direction:column;gap:24px;">
          <!-- Top Bento Row: Full-Width Hero Card -->
          <div style="flex:1;min-height:0;background:${cardBg};border:2px solid ${borderCol};box-shadow:6px 6px 0px ${isDark ? '#C8F135' : '#121214'};padding:48px;display:flex;flex-direction:column;justify-content:space-between;gap:28px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="sticker-pill" style="padding:10px 24px;background:#FF4D2D;color:#F7F6F2;border:2px solid #121214;box-shadow:3px 3px 0px #121214;transform:rotate(-4deg);font-family:var(--font-mono);font-size:20px;font-weight:700;">${escapeHtml(el.badge)}</span>
              <span style="font-family:var(--font-mono);font-size:16px;font-weight:700;color:${isDark ? '#7A7A85' : '#55555E'};">COVER // 01</span>
            </div>
            <div>
              <div style="font-family:var(--font-display);font-size:${fz + 10}px;font-weight:800;line-height:0.98;letter-spacing:-0.03em;color:${fg};">${escapeHtml(el.headline)}</div>
              ${el.accentHeadline ? `<div style="display:inline-block;margin-top:18px;padding:10px 22px;background:${accentBg};color:${accentFg};border:2px solid #121214;box-shadow:6px 6px 0px #121214;font-family:var(--font-display);font-size:${fz + 6}px;font-weight:800;line-height:1.02;letter-spacing:-0.03em;">${escapeHtml(el.accentHeadline)}</div>` : ''}
            </div>
          </div>

          <!-- Middle Bento Row: Subhook Card + KPI Accent Tile -->
          <div style="display:grid;grid-template-columns:1.55fr 0.95fr;gap:22px;">
            <div style="background:${cardBg};border:2px solid ${borderCol};box-shadow:6px 6px 0px ${isDark ? '#2E2E34' : '#121214'};padding:32px 36px;display:flex;align-items:center;gap:24px;">
              <div style="width:8px;align-self:stretch;background:${secBg};flex-shrink:0;"></div>
              <div style="font-family:var(--font-body);font-size:32px;line-height:1.42;color:${subCol};font-weight:500;">${escapeHtml(el.subhook)}</div>
            </div>
            <div style="background:${accentBg};color:${accentFg};border:2px solid #121214;box-shadow:6px 6px 0px #121214;padding:28px 32px;display:flex;flex-direction:column;justify-content:space-between;gap:18px;">
              <span style="font-family:var(--font-mono);font-size:15px;font-weight:800;letter-spacing:0.06em;opacity:0.85;">TOPIK UTAMA</span>
              <div style="font-family:var(--font-display);font-size:30px;font-weight:800;line-height:1.1;letter-spacing:-0.02em;word-break:break-word;">${escapeHtml(el.meta)}</div>
              <div style="display:flex;justify-content:space-between;align-items:center;border-top:2px solid ${accentFg};padding-top:14px;font-family:var(--font-mono);font-size:16px;font-weight:800;">
                <span>4:5 IG</span>
                <span>1080PX</span>
              </div>
            </div>
          </div>

          <!-- Bottom Bento Row: Swipe Action Strip -->
          <div style="background:${isDark ? '#0D0D0F' : '#121214'};color:#F7F6F2;border:2px solid ${borderCol};box-shadow:6px 6px 0px ${accentBg};padding:24px 34px;display:flex;justify-content:space-between;align-items:center;">
            <span style="font-family:var(--font-mono);font-size:21px;font-weight:700;letter-spacing:0.06em;">${escapeHtml(el.ctaCue)}</span>
            <span style="padding:8px 18px;background:${accentBg};color:${accentFg};font-family:var(--font-mono);font-size:21px;font-weight:800;">&gt;&gt;&gt;</span>
          </div>
        </div>
      `;
    } else if (st === 'minimal-poster') {
      inner = `
        <div style="width:100%;height:100%;position:relative;padding:64px;display:flex;flex-direction:column;justify-content:space-between;">
          <div style="position:absolute;right:24px;top:80px;font-family:var(--font-display);font-size:420px;font-weight:800;line-height:0.85;color:${fg};opacity:0.05;pointer-events:none;">01</div>
          <div style="display:flex;flex-direction:column;gap:24px;">
            <div style="display:flex;justify-content:space-between;align-items:center;font-family:var(--font-mono);font-size:19px;font-weight:700;color:${isDark ? '#C8F135' : '#FF4D2D'};">
              <span style="display:inline-flex;align-items:center;gap:12px;"><span style="width:14px;height:14px;background:${accentBg};display:inline-block;"></span>${escapeHtml(el.meta)}</span>
              <span style="color:${fg};">+ + +</span>
            </div>
            <div style="height:2px;background:${borderCol};width:100%;"></div>
          </div>
          <div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:36px;">
            <div style="display:flex;flex-direction:column;gap:12px;">
              <div style="font-family:var(--font-display);font-size:${fz + 16}px;font-weight:800;line-height:0.96;letter-spacing:-0.03em;color:${fg};">${escapeHtml(el.headline)}</div>
              ${el.accentHeadline ? `<div style="font-family:var(--font-display);font-size:${fz + 16}px;font-weight:800;line-height:1.0;letter-spacing:-0.03em;color:${isDark ? '#C8F135' : '#FF4D2D'};border-bottom:8px solid ${accentBg};align-self:flex-start;padding-bottom:8px;">${escapeHtml(el.accentHeadline)}</div>` : ''}
            </div>
            <div style="font-family:var(--font-body);font-size:36px;line-height:1.48;color:${subCol};font-weight:500;max-width:880px;">${escapeHtml(el.subhook)}</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:32px;">
            <div style="height:2px;background:${borderCol};width:100%;"></div>
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="sticker-pill" style="padding:12px 28px;background:#FF4D2D;color:#F7F6F2;border:2px solid #121214;box-shadow:4px 4px 0px #121214;transform:rotate(-4deg);font-family:var(--font-mono);font-size:20px;font-weight:700;">${escapeHtml(el.badge)}</span>
              <span style="padding:12px 24px;background:${accentBg};color:${accentFg};border:2px solid #121214;box-shadow:4px 4px 0px #121214;font-family:var(--font-mono);font-size:20px;font-weight:800;">${escapeHtml(el.ctaCue)} &gt;&gt;&gt;</span>
            </div>
          </div>
        </div>
      `;
    } else {
      // editorial-split (Default High-Impact Full-Screen Editorial)
      inner = `
        <div style="width:100%;height:100%;padding:64px;display:flex;flex-direction:column;justify-content:space-between;">
          <!-- Top Editorial Masthead -->
          <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:24px;border-bottom:2px solid ${borderCol};">
            <span class="sticker-pill" style="padding:10px 24px;background:#FF4D2D;color:#F7F6F2;border:2px solid #121214;box-shadow:4px 4px 0px #121214;transform:rotate(-4deg);font-family:var(--font-mono);font-size:20px;font-weight:700;">${escapeHtml(el.badge)}</span>
            <span style="padding:6px 14px;background:${isDark ? '#1C1C20' : '#EAE5D9'};border:1.5px solid ${borderCol};font-family:var(--font-mono);font-size:17px;font-weight:700;color:${fg};letter-spacing:0.06em;">${escapeHtml(el.meta)}</span>
          </div>

          <!-- Center Hero Stage -->
          <div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:34px;">
            <div style="display:flex;flex-direction:column;gap:16px;">
              <div style="font-family:var(--font-display);font-size:${fz + 12}px;font-weight:800;line-height:0.98;letter-spacing:-0.03em;color:${fg};">${escapeHtml(el.headline)}</div>
              ${el.accentHeadline ? `<div style="align-self:flex-start;padding:10px 24px;background:${accentBg};color:${accentFg};border:2px solid #121214;box-shadow:6px 6px 0px #121214;transform:rotate(-1.2deg);font-family:var(--font-display);font-size:${fz + 10}px;font-weight:800;line-height:1.02;letter-spacing:-0.03em;">${escapeHtml(el.accentHeadline)}</div>` : ''}
            </div>

            <div style="background:${cardBg};border:1.5px solid ${borderCol};border-left:8px solid ${accentBg};padding:30px 34px;font-family:var(--font-body);font-size:34px;line-height:1.45;color:${subCol};font-weight:500;">
              ${escapeHtml(el.subhook)}
            </div>
          </div>

          <!-- Bottom High-Contrast Swipe Bar -->
          <div style="display:flex;justify-content:space-between;align-items:center;padding:24px 32px;background:${isDark ? '#0D0D0F' : '#121214'};color:#F7F6F2;border:2px solid ${borderCol};box-shadow:6px 6px 0px ${accentBg};">
            <span style="font-family:var(--font-mono);font-size:21px;font-weight:700;letter-spacing:0.05em;">${escapeHtml(el.ctaCue)}</span>
            <span style="padding:8px 18px;background:${accentBg};color:${accentFg};font-family:var(--font-mono);font-size:22px;font-weight:800;">&gt;&gt;&gt;</span>
          </div>
        </div>
      `;
    }
  } else if (el.type === 'cta') {
    const ctaCol = getCtaColors(el, slide);
    const rows = getCtaRows(el);
    inner = `
      <div style="width:100%;background:${ctaCol.cardBg};color:${ctaCol.textColor};border:2px solid ${ctaCol.borderColor};box-shadow:8px 8px 0px ${ctaCol.shadowColor};padding:48px;display:flex;flex-direction:column;gap:28px;position:relative;">
        <div style="font-family:var(--font-display);font-size:64px;font-weight:800;line-height:1.05;letter-spacing:-0.03em;color:${ctaCol.textColor};">${escapeHtml(el.gameTitle)}</div>
        ${rows.length ? `
          <div style="border-top:2px solid ${ctaCol.borderColor};border-bottom:2px solid ${ctaCol.borderColor};padding:22px 0;display:flex;flex-direction:column;gap:14px;font-family:var(--font-mono);font-size:24px;">
            ${rows.map(r => `<div><strong style="color:${ctaCol.labelColor};">${escapeHtml(r.label)}</strong> ${escapeHtml(r.value)}</div>`).join('')}
          </div>
        ` : ''}
        <div style="background:${ctaCol.btnBg};color:${ctaCol.btnText};border:2px solid ${ctaCol.borderColor};box-shadow:4px 4px 0px ${ctaCol.shadowColor};padding:22px 32px;font-family:var(--font-mono);font-size:28px;font-weight:700;text-align:center;">→ ${escapeHtml(el.ctaText)}</div>
        ${isSel ? `<div onmousedown="startWidthResize(event, '${slide.id}', '${el.id}', 500, 952)" style="position:absolute;right:-12px;top:50%;transform:translateY(-50%);width:18px;height:44px;background:#C8F135;border:2px solid #121214;cursor:ew-resize;"></div>` : ''}
      </div>
    `;
  }

  if (el.type === 'callout') {
    return `<div data-slide-el="${slide.id}:${el.id}" onmousedown="startElementDrag(event, '${slide.id}', '${el.id}')" style="position:absolute;left:${el.x}px;top:${el.y}px;cursor:move;${outlineStyle}z-index:35;">${inner}</div>`;
  }

  const cfg = slide.layoutConfig || { mode: 'flex-col', gap: 28, align: 'flex-start', justify: 'flex-start' };
  const isGrid = cfg.mode === 'grid-2';
  const isRow = cfg.mode === 'flex-row';
  const span = el.colSpan === 1 ? 1 : 2;
  const alignSelf = el.alignSelf || 'auto';
  const widthRule =
    el.type === 'text' || el.type === 'code' || el.type === 'cta'
      ? (isGrid && span === 1 ? 'width:100%;' : isRow ? `width:${Math.min(el.width || 450, 460)}px;` : 'width:100%;')
      : '';
  const gridRule = isGrid ? `grid-column:span ${span};justify-self:${alignSelf === 'stretch' ? 'stretch' : alignSelf === 'center' ? 'center' : alignSelf === 'flex-end' ? 'end' : 'start'};` : `align-self:${alignSelf};`;

  const isFullHook = el.type === 'hook';
  const heightRule = isFullHook ? 'height:100%;flex:1 1 auto;' : '';
  const figmaHandles = isSel ? `
    <div style="position:absolute;inset:-4px;border:2px solid #2672E4;pointer-events:none;z-index:40;">
      <span style="position:absolute;left:-5px;top:-5px;width:9px;height:9px;background:#FFFFFF;border:2px solid #2672E4;"></span>
      <span style="position:absolute;right:-5px;top:-5px;width:9px;height:9px;background:#FFFFFF;border:2px solid #2672E4;"></span>
      <span style="position:absolute;left:-5px;bottom:-5px;width:9px;height:9px;background:#FFFFFF;border:2px solid #2672E4;"></span>
      <span style="position:absolute;right:-5px;bottom:-5px;width:9px;height:9px;background:#FFFFFF;border:2px solid #2672E4;"></span>
    </div>
    <div onmousedown="event.stopPropagation()" style="position:absolute;top:-38px;left:0;display:flex;align-items:center;gap:4px;z-index:50;background:#121214;border:1.5px solid #2672E4;padding:3px 6px;box-shadow:3px 3px 0px #121214;white-space:nowrap;">
      <span style="font-family:var(--font-mono);font-size:12px;font-weight:700;color:#8AC4F8;margin-right:4px;">${el.type.toUpperCase()}</span>
      <button type="button" onclick="moveElementOrder('${el.id}', -1)" style="background:#1C1C20;color:#F7F6F2;border:1px solid #2E2E34;padding:2px 6px;font-family:var(--font-mono);font-size:12px;cursor:pointer;">↑</button>
      <button type="button" onclick="moveElementOrder('${el.id}', 1)" style="background:#1C1C20;color:#F7F6F2;border:1px solid #2E2E34;padding:2px 6px;font-family:var(--font-mono);font-size:12px;cursor:pointer;">↓</button>
      <button type="button" onclick="duplicateElement('${el.id}')" style="background:#1C1C20;color:#C8F135;border:1px solid #2E2E34;padding:2px 6px;font-family:var(--font-mono);font-size:12px;cursor:pointer;">DUP</button>
      <button type="button" onclick="deleteElement('${el.id}')" style="background:#1C1C20;color:#FF4D2D;border:1px solid #2E2E34;padding:2px 6px;font-family:var(--font-mono);font-size:12px;cursor:pointer;">DEL</button>
    </div>
  ` : '';
  return `<div data-flow-el="${el.id}" data-slide-el="${slide.id}:${el.id}" onmousedown="startElementDrag(event, '${slide.id}', '${el.id}')" style="position:relative;flex-shrink:0;cursor:${state.canvasTool === 'hand' ? 'grab' : 'pointer'};${gridRule}${widthRule}${heightRule}">${inner}${figmaHandles}</div>`;
}

function slideHasFullHook(slide) {
  return (slide.elements || []).some(e => e.type === 'hook' && e.visible);
}

function buildFlowContainerStyle(slide) {
  const cfg = slide.layoutConfig || { mode: 'flex-col', gap: 28, align: 'flex-start', justify: 'flex-start' };
  if (slideHasFullHook(slide)) {
    return `position:relative;z-index:5;width:100%;height:100%;padding:0;display:flex;flex-direction:column;justify-content:stretch;align-items:stretch;`;
  }
  const topPad = slide.role === 'step' ? 148 : 136;
  const padX = Number(cfg.padX) || OUTER_PAD;
  const base = `position:relative;z-index:5;width:100%;height:100%;padding:${topPad}px ${padX}px ${SAFE_BOTTOM}px ${padX}px;`;
  const gridAlignX = cfg.align === 'center' ? 'center' : cfg.align === 'flex-end' ? 'end' : 'start';
  if (cfg.mode === 'grid-2') {
    return `${base}display:grid;grid-template-columns:1fr 1fr;gap:${cfg.gap}px;justify-items:${gridAlignX};align-content:${cfg.justify};align-items:start;`;
  }
  if (cfg.mode === 'flex-row') {
    return `${base}display:flex;flex-direction:row;flex-wrap:wrap;gap:${cfg.gap}px;justify-content:${cfg.align};align-content:${cfg.justify};align-items:${cfg.justify === 'space-between' ? 'stretch' : cfg.justify};`;
  }
  return `${base}display:flex;flex-direction:column;gap:${cfg.gap}px;justify-content:${cfg.justify};align-items:${cfg.align};`;
}

function renderSlideCardHTML(slide, idx, total) {
  const isSelSlide = slide.id === state.selectedSlideId;
  const pal = getSlidePalette(slide);
  const isDark = slide.theme === 'dark';
  const bg = pal.bg;
  const fg = pal.fg;
  const borderCol = pal.borderCol;
  const panoAsset = slide.panoramic ? state.assets.find(a => a.id === slide.panoramic.assetId) : null;

  const isMob = isMobileViewport();
  const cardW = CANVAS_W * state.zoom;

  return `
    <div data-slide-card="${slide.id}" class="pd-slide-card" style="width:${cardW}px;">
      <div class="pd-slide-head" style="color:${isSelSlide ? '#C8F135' : '#7A7A85'};border-bottom:1.5px solid ${isSelSlide ? '#C8F135' : '#2E2E34'};">
        <span class="pd-slide-title" onclick="selectSlide('${slide.id}', null)" title="${escapeHtml(slide.name.toUpperCase())}">
          ${String(idx + 1).padStart(2, '0')}/${String(total).padStart(2, '0')} • ${escapeHtml(slide.name.toUpperCase())}
        </span>
        <div style="display:flex;gap:3px;flex-shrink:0;">
          <button class="pd-btn" style="padding:2px 6px;font-size:10px;color:#C8F135;" title="Rapikan posisi item agar tidak bertabrakan" onclick="autoArrangeSlide('${slide.id}')">${isMob ? '⚡' : '⚡ RAPIKAN'}</button>
          ${!isMob ? `
            <button class="pd-btn" style="padding:2px 6px;font-size:10px;" ${idx === 0 ? 'disabled' : ''} onclick="moveSlide('${slide.id}', -1)">←</button>
            <button class="pd-btn" style="padding:2px 6px;font-size:10px;" ${idx === total - 1 ? 'disabled' : ''} onclick="moveSlide('${slide.id}', 1)">→</button>
            <button class="pd-btn" style="padding:2px 6px;font-size:10px;" onclick="duplicateSlide('${slide.id}')">DUP</button>
            <button class="pd-btn pd-btn-danger" style="padding:2px 6px;font-size:10px;" ${total <= 1 ? 'disabled' : ''} onclick="deleteSlide('${slide.id}')">DEL</button>
          ` : ''}
        </div>
      </div>

      <div onmousedown="if(event.button===1||state.canvasTool==='hand'||state.spacePanning){startCanvasPan(event);return;}selectSlide('${slide.id}', null)" style="width:${CANVAS_W * state.zoom}px;height:${CANVAS_H * state.zoom}px;position:relative;border:${isSelSlide ? '2px solid #C8F135' : '1.5px solid #2E2E34'};box-shadow:${isSelSlide ? '6px 6px 0px #C8F135' : 'none'};background:${bg};overflow:hidden;">
        <div style="width:${CANVAS_W}px;height:${CANVAS_H}px;transform:scale(${state.zoom});transform-origin:top left;position:relative;background:${bg};color:${fg};overflow:hidden;">
          <div style="position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(to right,${isDark ? 'rgba(46,46,52,0.28)' : 'rgba(18,18,20,0.07)'} 1.5px,transparent 1.5px),linear-gradient(to bottom,${isDark ? 'rgba(46,46,52,0.28)' : 'rgba(18,18,20,0.07)'} 1.5px,transparent 1.5px);background-size:135px 135px;"></div>

          ${slide.panoramic && panoAsset ? `
            <div style="position:absolute;inset:0;overflow:hidden;pointer-events:none;">
              <img src="${panoAsset.dataUrl}" class="pixelated" style="position:absolute;top:0;left:-${slide.panoramic.sliceIndex * CANVAS_W}px;width:${CANVAS_W * slide.panoramic.totalSlices}px;height:${CANVAS_H}px;object-fit:fill;" />
              <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(18,18,20,0.25) 0%,rgba(18,18,20,0) 35%,rgba(18,18,20,0.75) 100%);"></div>
            </div>
          ` : ''}

          ${slide.role === 'step' ? (() => {
            const stepSlides = state.slides.filter(s => s.role === 'step');
            const stepPos = Math.max(1, stepSlides.findIndex(s => s.id === slide.id) + 1);
            const stepTotal = Math.max(1, stepSlides.length);
            const stepNum = slide.stepNumber !== undefined ? slide.stepNumber : stepPos;
            return `
            <div style="position:absolute;top:64px;left:${OUTER_PAD}px;right:${OUTER_PAD}px;display:flex;flex-direction:column;gap:14px;pointer-events:none;">
              <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:22px;font-weight:700;color:${isDark ? '#C8F135' : '#121214'};">
                <span>STEP ${String(stepNum).padStart(2, '0')}</span>
                <span style="color:${isDark ? '#7A7A85' : '#55555E'};">${String(stepPos).padStart(2, '0')} / ${String(stepTotal).padStart(2, '0')}</span>
              </div>
              <div style="width:100%;height:8px;background:${isDark ? '#2E2E34' : '#D5D1C8'};border:1.5px solid ${borderCol};">
                <div style="width:${Math.min(100, (stepPos / stepTotal) * 100)}%;height:100%;background:${isDark ? '#C8F135' : '#FF4D2D'};"></div>
              </div>
            </div>
          `;
          })() : ''}

          ${slide.role !== 'step' && !slideHasFullHook(slide) ? `
            <div style="position:absolute;top:52px;left:${OUTER_PAD}px;right:${OUTER_PAD}px;display:flex;justify-content:space-between;align-items:center;font-family:var(--font-mono);font-size:16px;font-weight:700;color:${isDark ? '#7A7A85' : '#55555E'};border-bottom:1.5px solid ${isDark ? 'rgba(46,46,52,0.5)' : 'rgba(18,18,20,0.12)'};padding-bottom:12px;pointer-events:none;">
              <span>${escapeHtml(state.title.toUpperCase())}</span>
              <span>${String(idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}</span>
            </div>
          ` : ''}

          <div id="flow-container-${slide.id}" style="${buildFlowContainerStyle(slide)}">
            ${slide.elements.filter(el => el.type !== 'callout').length === 0 && slide.elements.filter(el => el.type === 'callout').length === 0 ? `
              <div style="grid-column:span 2;width:100%;height:100%;border:1.5px dashed ${isDark ? '#2E2E34' : '#B8B3A8'};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:48px;text-align:center;pointer-events:none;">
                <div style="font-family:var(--font-mono);font-size:20px;font-weight:700;color:${isDark ? '#C8F135' : '#121214'};letter-spacing:0.06em;">KANVAS KOSONG — SIAP DIISI</div>
                <div style="font-family:var(--font-body);font-size:26px;color:${isDark ? '#7A7A85' : '#55555E'};max-width:620px;line-height:1.45;">Gunakan tombol <strong>+ HOOK</strong>, <strong>+ MATERI</strong>, <strong>+ CTA</strong>, atau <strong>CODE BLOCK</strong> di panel kiri untuk menyusun slide.</div>
              </div>
            ` : slide.elements.filter(el => el.type !== 'callout').map(el => renderSlideElementHTML(el, slide, isSelSlide && state.selectedElementId === el.id)).join('')}
          </div>

          ${slide.elements.filter(el => el.type === 'callout').map(el => renderSlideElementHTML(el, slide, isSelSlide && state.selectedElementId === el.id)).join('')}

          <div id="snap-guides-${slide.id}" style="position:absolute;inset:0;pointer-events:none;z-index:45;"></div>

          ${state.showSafeZone ? `
            <div style="position:absolute;inset:0;pointer-events:none;z-index:50;">
              <div style="position:absolute;top:0;left:0;right:0;height:${SAFE_TOP}px;background:rgba(255,77,45,0.18);border-bottom:2px dashed #FF4D2D;display:flex;justify-content:space-between;align-items:center;padding:0 32px;font-family:var(--font-mono);font-size:18px;color:#FF4D2D;font-weight:700;">
                <span>IG SAFE ZONE TOP (120px)</span>
                <span style="background:rgba(18,18,20,0.85);color:#F7F6F2;padding:6px 14px;border-radius:999px;">${idx + 1}/${total}</span>
              </div>
              <div style="position:absolute;bottom:0;left:0;right:0;height:${SAFE_BOTTOM}px;background:rgba(255,77,45,0.18);border-top:2px dashed #FF4D2D;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:10px;font-family:var(--font-mono);font-size:18px;color:#FF4D2D;font-weight:700;">
                <div style="display:flex;gap:10px;">${Array.from({ length: total }).map((_, i) => `<div style="width:12px;height:12px;border-radius:999px;background:${i === idx ? '#C8F135' : 'rgba(247,246,242,0.45)'};"></div>`).join('')}</div>
                <span>IG SAFE ZONE BOTTOM (140px — DOTS & CAPTION)</span>
              </div>
              <div style="position:absolute;top:${SAFE_TOP}px;bottom:${SAFE_BOTTOM}px;left:${OUTER_PAD}px;right:${OUTER_PAD}px;border:1.5px dashed rgba(200,241,53,0.45);"></div>
            </div>
          ` : ''}
        </div>
      </div>
    </div>
  `;
}


// =========================================================================
// 8. SPRITE SHEET FRAME CROPPER MODAL
// =========================================================================

function openCropper(assetId, elementId = null) {
  const asset = state.assets.find(a => a.id === assetId);
  if (!asset) return;
  const slide = getSelectedSlide();
  const el = elementId ? slide.elements.find(e => e.id === elementId) : null;
  const rect = el?.cropRect || { x: 0, y: 0, w: Math.min(32, asset.width), h: Math.min(32, asset.height) };
  state.cropper = { assetId, elementId, ...rect };
  render();
}

function renderCropperModalHTML() {
  if (!state.cropper) return '';
  const asset = state.assets.find(a => a.id === state.cropper.assetId);
  if (!asset) return '';
  const { w, h, x, y } = state.cropper;
  const sc = Math.max(2, Math.min(6, Math.floor(500 / Math.max(asset.width, asset.height))));
  const cols = Math.max(1, Math.floor(asset.width / Math.max(1, w)));
  const rows = Math.max(1, Math.floor(asset.height / Math.max(1, h)));
  let cells = '';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const fx = c * w;
      const fy = r * h;
      const sel = fx === x && fy === y;
      cells += `<div onclick="state.cropper.x=${fx};state.cropper.y=${fy};render();" style="position:absolute;left:${fx * sc}px;top:${fy * sc}px;width:${w * sc}px;height:${h * sc}px;border:${sel ? '2px solid #C8F135' : '1px dashed rgba(247,246,242,0.28)'};background:${sel ? 'rgba(200,241,53,0.18)' : 'transparent'};cursor:pointer;"></div>`;
    }
  }
  return `
    <div style="position:fixed;inset:0;background:rgba(13,13,15,0.88);z-index:999;display:flex;align-items:center;justify-content:center;">
      <div style="width:680px;background:#1C1C20;border:1.5px solid #C8F135;box-shadow:8px 8px 0px #C8F135;display:flex;flex-direction:column;">
        <div style="padding:12px 16px;background:#0D0D0F;border-bottom:1.5px solid #2E2E34;display:flex;justify-content:space-between;align-items:center;font-family:var(--font-mono);font-size:12px;font-weight:700;">
          <span>SPRITE SHEET FRAME CROPPER — ${escapeHtml(asset.name)} (${asset.width}×${asset.height})</span>
          <button class="pd-btn" style="padding:4px 8px;" onclick="state.cropper=null;render();">✕</button>
        </div>
        <div style="padding:12px 16px;border-bottom:1.5px solid #2E2E34;display:flex;gap:8px;align-items:center;font-family:var(--font-mono);font-size:11px;">
          <span>FRAME:</span>
          ${[16, 32, 64].map(sz => `<button class="pd-btn ${w === sz && h === sz ? 'pd-btn-active' : ''}" onclick="state.cropper.w=Math.min(${sz},${asset.width});state.cropper.h=Math.min(${sz},${asset.height});state.cropper.x=0;state.cropper.y=0;render();">${sz}×${sz}</button>`).join('')}
          <span style="margin-left:auto;color:#C8F135;">X:${x} Y:${y} W:${w} H:${h}</span>
        </div>
        <div style="padding:24px;background:#0D0D0F;display:flex;justify-content:center;overflow:auto;max-height:380px;">
          <div style="position:relative;width:${asset.width * sc}px;height:${asset.height * sc}px;border:1.5px solid #2E2E34;">
            <img src="${asset.dataUrl}" class="pixelated" style="width:${asset.width * sc}px;height:${asset.height * sc}px;display:block;" />
            ${cells}
          </div>
        </div>
        <div style="padding:12px 16px;border-top:1.5px solid #2E2E34;display:flex;justify-content:flex-end;gap:8px;">
          <button class="pd-btn" onclick="applyCropper(false)">FULL IMAGE</button>
          <button class="pd-btn pd-btn-primary" onclick="applyCropper(true)">TERAPKAN FRAME</button>
        </div>
      </div>
    </div>
  `;
}


function applyCropper(useRect) {
  if (!state.cropper) return;
  const { assetId, elementId, x, y, w, h } = state.cropper;
  const rect = useRect ? { x, y, w, h } : undefined;
  if (elementId) {
    const slide = getSelectedSlide();
    const el = slide.elements.find(e => e.id === elementId);
    if (el) el.cropRect = rect;
  } else {
    addPixelArtToSlide(assetId, rect);
  }
  state.cropper = null;
  render();
}

function renderSlideTemplateModalHTML() {
  if (!state.showSlideModal) return '';
  const groups = [
    {
      title: '01. HOOK (SLIDE PEMBUKA)',
      badgeCol: '#FF4D2D',
      items: [
        { cat: 'hook', v: 1, name: 'Editorial Split', desc: 'Header majalah + pill miring -4° + highlight aksen' },
        { cat: 'hook', v: 2, name: 'Bento Hero Card', desc: 'Kartu arsitektural berbingkai tegas + garis kiri' },
        { cat: 'hook', v: 3, name: 'Swiss Poster', desc: 'Tipografi Swiss minimalis + watermark angka 01' }
      ]
    },
    {
      title: '02. MATERI (ISI & TUTORIAL)',
      badgeCol: '#C8F135',
      items: [
        { cat: 'materi', v: 1, name: 'Editorial Penjelasan', desc: 'Label teknis + judul Syne + paragraf bersih' },
        { cat: 'materi', v: 2, name: 'Grid Pixel + Swatch', desc: 'Layout 2 kolom: Pixel Art + 5-Color Hex Swatch' },
        { cat: 'materi', v: 3, name: 'Tutorial Code + Callout', desc: 'Header Step + blok kode + panah Callout 90°' }
      ]
    },
    {
      title: '03. CTA (PENUTUP & WISHLIST)',
      badgeCol: '#F4D06F',
      items: [
        { cat: 'cta', v: 1, name: 'Studio Wishlist Card', desc: 'Kartu info game (Genre, Platform, Status) + tombol CTA' },
        { cat: 'cta', v: 2, name: 'Minimalist Dark CTA', desc: 'Latar Obsidian gelap rata tengah + ajakan follow' },
        { cat: 'cta', v: 3, name: 'Devlog Recap + CTA', desc: 'Ringkasan komunitas + kartu playtest & wishlist' }
      ]
    }
  ];

  return `
    <div onclick="if(event.target===this){state.showSlideModal=false;render();}" style="position:fixed;inset:0;background:rgba(13,13,15,0.88);z-index:999;display:flex;align-items:center;justify-content:center;padding:24px;">
      <div style="width:860px;max-width:95vw;max-height:90vh;background:#1C1C20;border:1.5px solid #C8F135;box-shadow:8px 8px 0px #C8F135;display:flex;flex-direction:column;overflow:hidden;">
        <div style="padding:14px 18px;background:#0D0D0F;border-bottom:1.5px solid #2E2E34;display:flex;justify-content:space-between;align-items:center;">
          <div style="display:flex;align-items:center;gap:10px;">
            <span style="background:#C8F135;color:#121214;font-family:var(--font-mono);font-size:11px;font-weight:700;padding:3px 8px;">+ TAMBAH SLIDE</span>
            <span style="font-family:var(--font-mono);font-size:12px;font-weight:700;color:#F7F6F2;">PILIH TEMPLATE LAYOUT (3 HOOK • 3 MATERI • 3 CTA)</span>
          </div>
          <div style="display:flex;gap:8px;">
            <button class="pd-btn" onclick="createSlideFromTemplate('blank', 1)">KANVAS KOSONG</button>
            <button class="pd-btn" style="padding:5px 9px;" onclick="state.showSlideModal=false;render();">✕</button>
          </div>
        </div>
        <div style="padding:18px;overflow-y:auto;display:flex;flex-direction:column;gap:18px;">
          ${groups.map(g => `
            <div>
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;">
                <span style="width:10px;height:10px;background:${g.badgeCol};display:inline-block;"></span>
                <span style="font-family:var(--font-mono);font-size:11px;font-weight:700;color:#F7F6F2;letter-spacing:0.05em;">${g.title}</span>
              </div>
              <div class="pd-modal-grid-3">
                ${g.items.map(it => `
                  <button onclick="createSlideFromTemplate('${it.cat}', ${it.v})" class="pd-btn" style="flex-direction:column;align-items:flex-start;text-align:left;padding:12px;gap:6px;background:#0D0D0F;">
                    <span style="font-family:var(--font-mono);font-size:12px;font-weight:700;color:#C8F135;">0${it.v}. ${it.name}</span>
                    <span style="font-family:var(--font-body);font-size:11px;font-weight:400;color:#CBD5E1;text-transform:none;letter-spacing:0;line-height:1.4;">${it.desc}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

const VISUAL_ART_PACKS = [
  {
    id: 'integer-scaling',
    title: 'Integer Scaling & Pixel Art Tajam',
    tag: 'PIXEL TECH • 5 SLIDE',
    theme: 'dark',
    hookStyle: 'editorial-split',
    desc: 'Membahas penyebab sprite 2D buram, integer scale lock (2x/4x/8x), dan shader nearest-neighbor.',
    caption: 'Kenapa sprite pixel art sering terlihat buram di layar ponsel?\n\n1. Masalah Utama: Skala pecahan seperti 1.5x memaksa GPU mencampur piksel lewat filter bilinear.\n2. Integer Lock: Kunci pembesaran pada kelipatan bulat (2x, 4x, 8x) agar setiap piksel tetap tajam.\n3. Shader Snap: Bulatkan koordinat UV ke grid texel sebelum sampling di GLSL.\n\nSimpan postingan ini untuk referensi project 2D kamu.\nFollow @rtrwstudio untuk bedah visual art lainnya.\n\n#pixelart #visualart #gamedev #shader #rtrwstudio',
    captionOptions: [
      {
        label: 'Edukasi',
        text: 'Kenapa sprite pixel art sering terlihat buram di layar ponsel?\n\n1. Masalah Utama: Skala pecahan seperti 1.5x memaksa GPU mencampur piksel lewat filter bilinear.\n2. Integer Lock: Kunci pembesaran pada kelipatan bulat (2x, 4x, 8x) agar setiap piksel tetap tajam.\n3. Shader Snap: Bulatkan koordinat UV ke grid texel sebelum sampling di GLSL.\n\nSimpan postingan ini untuk referensi project 2D kamu.\nFollow @rtrwstudio untuk bedah visual art lainnya.\n\n#pixelart #visualart #gamedev #shader #rtrwstudio'
      },
      {
        label: 'Singkat',
        text: 'Rahasia sprite 2D tajam 100%: kunci integer scaling (2x, 4x, 8x) dan matikan filter linear di shader GLSL.\n\nFollow @rtrwstudio untuk tips pixel art lainnya.\n\n#pixelart #visualart #rtrwstudio'
      }
    ],
    buildSlides(assets) {
      const ts = Date.now();
      const knight = assets.find(a => a.name.toLowerCase().includes('knight')) || assets[0];
      return [
        {
          id: `slide-va-${ts}-1`,
          name: '01-hook',
          theme: 'dark',
          role: 'cover',
          layoutConfig: { mode: 'flex-col', gap: 32, align: 'flex-start', justify: 'center' },
          elements: [
            {
              id: `el-va-${ts}-1`,
              type: 'hook',
              name: 'Modern Hook',
              colSpan: 2,
              alignSelf: 'stretch',
              width: 952,
              style: 'editorial-split',
              badge: 'PIXEL ART // 01',
              meta: 'INTEGER SCALING',
              headline: 'RAHASIA SPRITE',
              accentHeadline: 'TAJAM 100%',
              subhook: 'Cara mengunci skala pixel art 2D agar tetap crisp tanpa blur di layar ponsel maupun monitor.',
              ctaCue: 'SWIPE UNTUK BEDAH',
              fontSize: 70,
              visible: true
            }
          ]
        },
        {
          id: `slide-va-${ts}-2`,
          name: '02-masalah',
          theme: 'dark',
          role: 'step',
          stepNumber: 1,
          layoutConfig: { mode: 'flex-col', gap: 24, align: 'flex-start', justify: 'center' },
          elements: [
            { id: `el-va-${ts}-2a`, type: 'text', name: 'Label Step', colSpan: 2, alignSelf: 'stretch', width: 952, content: '01 // MASALAH UTAMA', variant: 'mono', fontSize: 22, color: '#C8F135', align: 'left', visible: true },
            { id: `el-va-${ts}-2b`, type: 'text', name: 'Judul Step', colSpan: 2, alignSelf: 'stretch', width: 952, content: 'KENAPA SPRITE\nJADI BURAM?', variant: 'display', fontSize: 52, color: '#F7F6F2', align: 'left', visible: true },
            { id: `el-va-${ts}-2c`, type: 'text', name: 'Isi Materi', colSpan: 2, alignSelf: 'stretch', width: 952, content: 'Skala pecahan seperti 1.5x memaksa GPU mencampur warna piksel bersebelahan lewat filter bilinear.', variant: 'body', fontSize: 32, color: '#CBD5E1', align: 'left', visible: true },
            {
              id: `el-va-${ts}-2d`,
              type: 'code',
              name: 'viewport.gd',
              colSpan: 2,
              alignSelf: 'stretch',
              width: 952,
              filename: 'viewport.gd',
              language: 'gdscript',
              code: 'func lock_pixel_scale(win: Vector2i):\n\tvar scale := floor(win.y / 270.0)\n\tvar safe_scale = max(1, int(scale))\n\treturn Vector2i(480, 270) * safe_scale',
              fontSize: 23,
              showLineNumbers: true,
              focusedLines: [2, 3],
              onLightSurface: false,
              visible: true
            }
          ]
        },
        {
          id: `slide-va-${ts}-3`,
          name: '03-integer-lock',
          theme: 'dark',
          role: 'step',
          stepNumber: 2,
          layoutConfig: { mode: 'flex-col', gap: 24, align: 'center', justify: 'center' },
          elements: [
            { id: `el-va-${ts}-3a`, type: 'text', name: 'Label Step', colSpan: 2, alignSelf: 'stretch', width: 952, content: '02 // INTEGER LOCK', variant: 'mono', fontSize: 22, color: '#C8F135', align: 'left', visible: true },
            { id: `el-va-${ts}-3b`, type: 'text', name: 'Judul Step', colSpan: 2, alignSelf: 'stretch', width: 952, content: 'KUNCI KELIPATAN\nBULAT (2X, 4X, 8X)', variant: 'display', fontSize: 50, color: '#F7F6F2', align: 'left', visible: true },
            { id: `el-va-${ts}-3c`, type: 'text', name: 'Isi Materi', colSpan: 2, alignSelf: 'stretch', width: 952, content: 'Setiap 1 piksel asli menjadi blok 4x4 piksel identik sehingga tepi sprite tetap tajam sempurna.', variant: 'body', fontSize: 32, color: '#CBD5E1', align: 'left', visible: true },
            ...(knight ? [{ id: `el-va-${ts}-3d`, type: 'pixelart', name: knight.name, colSpan: 1, alignSelf: 'center', assetId: knight.id, scale: 8, cropRect: { x: 0, y: 0, w: 32, h: 32 }, borderFrame: true, label: '8x INTEGER SCALE (256PX)', visible: true }] : [])
          ]
        },
        {
          id: `slide-va-${ts}-4`,
          name: '04-shader-snap',
          theme: 'dark',
          role: 'step',
          stepNumber: 3,
          layoutConfig: { mode: 'flex-col', gap: 24, align: 'flex-start', justify: 'center' },
          elements: [
            { id: `el-va-${ts}-4a`, type: 'text', name: 'Label Step', colSpan: 2, alignSelf: 'stretch', width: 952, content: '03 // SHADER SNAP', variant: 'mono', fontSize: 22, color: '#C8F135', align: 'left', visible: true },
            { id: `el-va-${ts}-4b`, type: 'text', name: 'Judul Step', colSpan: 2, alignSelf: 'stretch', width: 952, content: 'MATIKAN FILTER\nLINEAR DI GLSL', variant: 'display', fontSize: 52, color: '#F7F6F2', align: 'left', visible: true },
            { id: `el-va-${ts}-4c`, type: 'text', name: 'Isi Materi', colSpan: 2, alignSelf: 'stretch', width: 952, content: 'Paksa UV koordinat membulat ke grid texel sebelum sampling warna dari sprite sheet.', variant: 'body', fontSize: 32, color: '#CBD5E1', align: 'left', visible: true },
            {
              id: `el-va-${ts}-4d`,
              type: 'code',
              name: 'pixel_snap.glsl',
              colSpan: 2,
              alignSelf: 'stretch',
              width: 952,
              filename: 'pixel_snap.glsl',
              language: 'glsl',
              code: 'vec2 snapUV(vec2 uv, vec2 texSize) {\n  vec2 texel = floor(uv * texSize) + 0.5;\n  return texel / texSize;\n}\n// Gunakan nearest-neighbor sampling',
              fontSize: 23,
              showLineNumbers: true,
              focusedLines: [2, 3],
              onLightSurface: false,
              visible: true
            }
          ]
        },
        {
          id: `slide-va-${ts}-5`,
          name: '05-cta',
          theme: 'dark',
          role: 'cta',
          layoutConfig: { mode: 'flex-col', gap: 28, align: 'flex-start', justify: 'center' },
          elements: [
            { id: `el-va-${ts}-5a`, type: 'cta', name: 'CTA Card', colSpan: 2, alignSelf: 'stretch', width: 952, gameTitle: 'RTRW STUDIO', genre: '2D Pixel Art & Shader', platform: 'Instagram @rtrwstudio', releaseStatus: 'Save & Share Postingan Ini', ctaText: 'FOLLOW @RTRWSTUDIO', visible: true }
          ]
        }
      ];
    }
  },
  {
    id: 'hue-shifting',
    title: 'Palet Warna & Hue Shifting',
    tag: 'COLOR THEORY • 5 SLIDE',
    theme: 'paper',
    hookStyle: 'bento-hero',
    desc: 'Teknik hue shifting agar shading tidak terlihat kotor, kontras siluet, dan shader swap palet GLSL.',
    caption: 'Shading pixel art terasa kusam? Coba teknik Hue Shifting:\n\n1. Jangan gelapkan warna memakai hitam murni — geser hue bayangan ke ungu/biru dingin dan highlight ke kuning hangat.\n2. Pisahkan nilai kontras karakter dari background yang rendah saturasi.\n3. Gunakan tekstur 1D LUT di GLSL untuk remapping palet otomatis.\n\nSimpan untuk referensi pewarnaan sprite kamu.\nFollow @rtrwstudio.\n\n#colortheory #pixelart #visualart #glsl #rtrwstudio',
    captionOptions: [
      {
        label: 'Edukasi',
        text: 'Shading pixel art terasa kusam? Coba teknik Hue Shifting:\n\n1. Jangan gelapkan warna memakai hitam murni — geser hue bayangan ke ungu/biru dingin dan highlight ke kuning hangat.\n2. Pisahkan nilai kontras karakter dari background yang rendah saturasi.\n3. Gunakan tekstur 1D LUT di GLSL untuk remapping palet otomatis.\n\nSimpan untuk referensi pewarnaan sprite kamu.\nFollow @rtrwstudio.\n\n#colortheory #pixelart #visualart #glsl #rtrwstudio'
      },
      {
        label: 'Singkat',
        text: 'Shading hidup anti kusam: geser hue bayangan ke dingin, highlight ke hangat, dan pisahkan kontras dari background.\n\nFollow @rtrwstudio.\n\n#colortheory #visualart #rtrwstudio'
      }
    ],
    buildSlides(assets) {
      const ts = Date.now();
      const knight = assets.find(a => a.name.toLowerCase().includes('knight')) || assets[0];
      return [
        {
          id: `slide-va-${ts}-1`,
          name: '01-hook',
          theme: 'paper',
          role: 'cover',
          layoutConfig: { mode: 'flex-col', gap: 32, align: 'flex-start', justify: 'center' },
          elements: [
            {
              id: `el-va-${ts}-1`,
              type: 'hook',
              name: 'Modern Hook',
              colSpan: 2,
              alignSelf: 'stretch',
              width: 952,
              style: 'bento-hero',
              badge: 'COLOR LAB // 02',
              meta: 'HUE SHIFTING',
              headline: 'SHADING HIDUP',
              accentHeadline: 'ANTI KUSAM',
              subhook: 'Cara menggeser rona warna saat membuat bayangan dan highlight agar pixel art lebih berkarakter.',
              ctaCue: 'SWIPE UNTUK BEDAH',
              fontSize: 70,
              visible: true
            }
          ]
        },
        {
          id: `slide-va-${ts}-2`,
          name: '02-teori-warna',
          theme: 'paper',
          role: 'editorial',
          layoutConfig: { mode: 'flex-col', gap: 24, align: 'flex-start', justify: 'center' },
          elements: [
            { id: `el-va-${ts}-2a`, type: 'text', name: 'Label', colSpan: 2, alignSelf: 'stretch', width: 952, content: '01 // HUE SHIFTING', variant: 'mono', fontSize: 22, color: '#FF4D2D', align: 'left', visible: true },
            { id: `el-va-${ts}-2b`, type: 'text', name: 'Judul', colSpan: 2, alignSelf: 'stretch', width: 952, content: 'JANGAN GELAPKAN\nPAKAI HITAM MURNI', variant: 'display', fontSize: 52, color: '#121214', align: 'left', visible: true },
            { id: `el-va-${ts}-2c`, type: 'text', name: 'Isi', colSpan: 2, alignSelf: 'stretch', width: 952, content: 'Geser hue bayangan menuju ungu atau biru dingin, dan arahkan highlight ke kuning hangat.', variant: 'body', fontSize: 32, color: '#2E2E34', align: 'left', visible: true },
            { id: `el-va-${ts}-2d`, type: 'swatch', name: 'Palet Hue Shift', colSpan: 2, alignSelf: 'center', title: 'PALET HUE SHIFT', colors: ['#FFE066', '#FF9F1C', '#FF4D2D', '#7B2CBF', '#1E1B4B'], visible: true }
          ]
        },
        {
          id: `slide-va-${ts}-3`,
          name: '03-kontras-nilai',
          theme: 'paper',
          role: 'editorial',
          layoutConfig: { mode: 'flex-col', gap: 24, align: 'center', justify: 'center' },
          elements: [
            { id: `el-va-${ts}-3a`, type: 'text', name: 'Label', colSpan: 2, alignSelf: 'stretch', width: 952, content: '02 // VALUE CONTRAST', variant: 'mono', fontSize: 22, color: '#FF4D2D', align: 'left', visible: true },
            { id: `el-va-${ts}-3b`, type: 'text', name: 'Judul', colSpan: 2, alignSelf: 'stretch', width: 952, content: 'PISAHKAN KARAKTER\nDARI BACKGROUND', variant: 'display', fontSize: 52, color: '#121214', align: 'left', visible: true },
            { id: `el-va-${ts}-3c`, type: 'text', name: 'Isi', colSpan: 2, alignSelf: 'stretch', width: 952, content: 'Jaga background tetap rendah saturasi agar karakter utama dengan aksen kontras langsung terbaca.', variant: 'body', fontSize: 32, color: '#2E2E34', align: 'left', visible: true },
            ...(knight ? [{ id: `el-va-${ts}-3d`, type: 'pixelart', name: knight.name, colSpan: 1, alignSelf: 'center', assetId: knight.id, scale: 8, cropRect: { x: 0, y: 0, w: 32, h: 32 }, borderFrame: true, label: 'HIGH VALUE SEPARATION', visible: true }] : [])
          ]
        },
        {
          id: `slide-va-${ts}-4`,
          name: '04-shader-palet',
          theme: 'paper',
          role: 'editorial',
          layoutConfig: { mode: 'flex-col', gap: 24, align: 'flex-start', justify: 'center' },
          elements: [
            { id: `el-va-${ts}-4a`, type: 'text', name: 'Label', colSpan: 2, alignSelf: 'stretch', width: 952, content: '03 // PALETTE SWAP', variant: 'mono', fontSize: 22, color: '#FF4D2D', align: 'left', visible: true },
            { id: `el-va-${ts}-4b`, type: 'text', name: 'Judul', colSpan: 2, alignSelf: 'stretch', width: 952, content: 'REMAPPING PALET\nOTOMATIS DI GLSL', variant: 'display', fontSize: 52, color: '#121214', align: 'left', visible: true },
            { id: `el-va-${ts}-4c`, type: 'text', name: 'Isi', colSpan: 2, alignSelf: 'stretch', width: 952, content: 'Gunakan tekstur 1D lookup table (LUT) untuk mengganti skin warna karakter tanpa menggambar ulang.', variant: 'body', fontSize: 32, color: '#2E2E34', align: 'left', visible: true },
            {
              id: `el-va-${ts}-4d`,
              type: 'code',
              name: 'palette_swap.glsl',
              colSpan: 2,
              alignSelf: 'stretch',
              width: 952,
              filename: 'palette_swap.glsl',
              language: 'glsl',
              code: 'uniform sampler2D palette_lut;\nvoid fragment() {\n  vec4 src = texture(TEXTURE, UV);\n  vec4 pal = texture(palette_lut, vec2(src.r, 0.5));\n  COLOR = vec4(pal.rgb, src.a);\n}',
              fontSize: 22,
              showLineNumbers: true,
              focusedLines: [4, 5],
              onLightSurface: true,
              visible: true
            }
          ]
        },
        {
          id: `slide-va-${ts}-5`,
          name: '05-cta',
          theme: 'paper',
          role: 'cta',
          layoutConfig: { mode: 'flex-col', gap: 28, align: 'flex-start', justify: 'center' },
          elements: [
            { id: `el-va-${ts}-5a`, type: 'cta', name: 'CTA Card', colSpan: 2, alignSelf: 'stretch', width: 952, gameTitle: 'RTRW STUDIO', genre: 'Visual Art & Color Theory', platform: 'Instagram @rtrwstudio', releaseStatus: 'Save & Share Postingan Ini', ctaText: 'FOLLOW @RTRWSTUDIO', visible: true }
          ]
        }
      ];
    }
  },
  {
    id: 'outline-siluet',
    title: 'Siluet & Outline Karakter 2D',
    tag: 'CHARACTER ART • 5 SLIDE',
    theme: 'dark',
    hookStyle: 'minimal-poster',
    desc: 'Tes siluet karakter, pembersihan jaggies / double pixel, tinted outline, dan shader outline 2D.',
    caption: '3 prinsip desain karakter 2D agar siluet langsung terbaca:\n\n1. Silhouette Test: Uji sprite dengan warna solid gelap.\n2. Shader Outline 2D: Deteksi piksel transparan di sebelah piksel solid untuk outline 1px otomatis.\n3. Tinted Outline (Sel-Out): Sesuaikan warna garis tepi dengan warna material.\n\nFollow @rtrwstudio untuk bedah karakter & visual art lainnya.\n\n#characterdesign #pixelart #visualart #gamedev #rtrwstudio',
    captionOptions: [
      {
        label: 'Edukasi',
        text: '3 prinsip desain karakter 2D agar siluet langsung terbaca:\n\n1. Silhouette Test: Uji sprite dengan warna solid gelap.\n2. Shader Outline 2D: Deteksi piksel transparan di sebelah piksel solid untuk outline 1px otomatis.\n3. Tinted Outline (Sel-Out): Sesuaikan warna garis tepi dengan warna material.\n\nFollow @rtrwstudio untuk bedah karakter & visual art lainnya.\n\n#characterdesign #pixelart #visualart #gamedev #rtrwstudio'
      },
      {
        label: 'Singkat',
        text: 'Desain karakter 2D lebih mudah dibaca lewat tes siluet, shader outline 1px, dan tinted outline.\n\nFollow @rtrwstudio.\n\n#characterdesign #visualart #rtrwstudio'
      }
    ],
    buildSlides(assets) {
      const ts = Date.now();
      const knight = assets.find(a => a.name.toLowerCase().includes('knight')) || assets[0];
      return [
        {
          id: `slide-va-${ts}-1`,
          name: '01-hook',
          theme: 'dark',
          role: 'cover',
          layoutConfig: { mode: 'flex-col', gap: 32, align: 'flex-start', justify: 'center' },
          elements: [
            {
              id: `el-va-${ts}-1`,
              type: 'hook',
              name: 'Modern Hook',
              colSpan: 2,
              alignSelf: 'stretch',
              width: 952,
              style: 'minimal-poster',
              badge: 'CHARACTER // 03',
              meta: 'SILUET & OUTLINE',
              headline: 'DESAIN KARAKTER',
              accentHeadline: 'MUDAH DIBACA',
              subhook: 'Tiga prinsip visual art untuk menjaga siluet karakter 2D tetap kuat dan bebas garis patah.',
              ctaCue: 'SWIPE UNTUK BEDAH',
              fontSize: 70,
              visible: true
            }
          ]
        },
        {
          id: `slide-va-${ts}-2`,
          name: '02-siluet',
          theme: 'dark',
          role: 'step',
          stepNumber: 1,
          layoutConfig: { mode: 'flex-col', gap: 24, align: 'center', justify: 'center' },
          elements: [
            { id: `el-va-${ts}-2a`, type: 'text', name: 'Label', colSpan: 2, alignSelf: 'stretch', width: 952, content: '01 // SILHOUETTE TEST', variant: 'mono', fontSize: 22, color: '#C8F135', align: 'left', visible: true },
            { id: `el-va-${ts}-2b`, type: 'text', name: 'Judul', colSpan: 2, alignSelf: 'stretch', width: 952, content: 'KENALI KARAKTER\nDARI BAYANGAN', variant: 'display', fontSize: 52, color: '#F7F6F2', align: 'left', visible: true },
            { id: `el-va-${ts}-2c`, type: 'text', name: 'Isi', colSpan: 2, alignSelf: 'stretch', width: 952, content: 'Uji sprite dengan warna solid gelap. Senjata, tanduk, atau jubah harus tetap jelas terbaca.', variant: 'body', fontSize: 32, color: '#CBD5E1', align: 'left', visible: true },
            ...(knight ? [{ id: `el-va-${ts}-2d`, type: 'pixelart', name: knight.name, colSpan: 1, alignSelf: 'center', assetId: knight.id, scale: 8, cropRect: { x: 0, y: 0, w: 32, h: 32 }, borderFrame: true, label: 'SILUET KARAKTER KUAT', visible: true }] : [])
          ]
        },
        {
          id: `slide-va-${ts}-3`,
          name: '03-jaggies',
          theme: 'dark',
          role: 'step',
          stepNumber: 2,
          layoutConfig: { mode: 'flex-col', gap: 24, align: 'flex-start', justify: 'center' },
          elements: [
            { id: `el-va-${ts}-3a`, type: 'text', name: 'Label', colSpan: 2, alignSelf: 'stretch', width: 952, content: '02 // CLEAN OUTLINE', variant: 'mono', fontSize: 22, color: '#C8F135', align: 'left', visible: true },
            { id: `el-va-${ts}-3b`, type: 'text', name: 'Judul', colSpan: 2, alignSelf: 'stretch', width: 952, content: 'SHADER OUTLINE 2D\nSECARA DINAMIS', variant: 'display', fontSize: 52, color: '#F7F6F2', align: 'left', visible: true },
            { id: `el-va-${ts}-3c`, type: 'text', name: 'Isi', colSpan: 2, alignSelf: 'stretch', width: 952, content: 'Deteksi piksel transparan di samping piksel solid untuk menggambar outline 1px secara otomatis.', variant: 'body', fontSize: 32, color: '#CBD5E1', align: 'left', visible: true },
            {
              id: `el-va-${ts}-3d`,
              type: 'code',
              name: 'outline_2d.glsl',
              colSpan: 2,
              alignSelf: 'stretch',
              width: 952,
              filename: 'outline_2d.glsl',
              language: 'glsl',
              code: 'vec2 ps = TEXTURE_PIXEL_SIZE;\nfloat a = texture(TEXTURE, UV + vec2(ps.x, 0)).a;\na += texture(TEXTURE, UV - vec2(ps.x, 0)).a;\nif (COLOR.a == 0.0 && a > 0.0) {\n  COLOR = vec4(0.07, 0.07, 0.08, 1.0);\n}',
              fontSize: 22,
              showLineNumbers: true,
              focusedLines: [4, 5],
              onLightSurface: false,
              visible: true
            }
          ]
        },
        {
          id: `slide-va-${ts}-4`,
          name: '04-tinted-outline',
          theme: 'dark',
          role: 'step',
          stepNumber: 3,
          layoutConfig: { mode: 'flex-col', gap: 24, align: 'center', justify: 'center' },
          elements: [
            { id: `el-va-${ts}-4a`, type: 'text', name: 'Label', colSpan: 2, alignSelf: 'stretch', width: 952, content: '03 // SEL-OUT TINT', variant: 'mono', fontSize: 22, color: '#C8F135', align: 'left', visible: true },
            { id: `el-va-${ts}-4b`, type: 'text', name: 'Judul', colSpan: 2, alignSelf: 'stretch', width: 952, content: 'WARNA GARIS TEPI\nMENGIKUTI MATERIAL', variant: 'display', fontSize: 52, color: '#F7F6F2', align: 'left', visible: true },
            { id: `el-va-${ts}-4c`, type: 'text', name: 'Isi', colSpan: 2, alignSelf: 'stretch', width: 952, content: 'Ganti outline hitam pekat dengan versi lebih gelap dari warna material agar sprite terlihat halus.', variant: 'body', fontSize: 32, color: '#CBD5E1', align: 'left', visible: true },
            { id: `el-va-${ts}-4d`, type: 'swatch', name: 'Outline Tint', colSpan: 2, alignSelf: 'center', title: 'TINTED OUTLINE PALETTE', colors: ['#C8F135', '#3A5A12', '#FF4D2D', '#6E1409', '#121214'], visible: true }
          ]
        },
        {
          id: `slide-va-${ts}-5`,
          name: '05-cta',
          theme: 'dark',
          role: 'cta',
          layoutConfig: { mode: 'flex-col', gap: 28, align: 'flex-start', justify: 'center' },
          elements: [
            { id: `el-va-${ts}-5a`, type: 'cta', name: 'CTA Card', colSpan: 2, alignSelf: 'stretch', width: 952, gameTitle: 'RTRW STUDIO', genre: '2D Character & Visual Art', platform: 'Instagram @rtrwstudio', releaseStatus: 'Save & Share Postingan Ini', ctaText: 'FOLLOW @RTRWSTUDIO', visible: true }
          ]
        }
      ];
    }
  }
];

function loadVisualArtPack(packId) {
  const pack = VISUAL_ART_PACKS.find(p => p.id === packId);
  if (!pack) return;
  const newSlides = pack.buildSlides(state.assets);
  state.title = pack.title;
  state.slides = newSlides;
  state.captionOptions = Array.isArray(pack.captionOptions) ? pack.captionOptions : [];
  state.captionText = pack.caption || state.captionOptions[0]?.text || '';
  state.captionCopied = false;
  state.selectedSlideId = newSlides[0].id;
  state.selectedElementId = null;
  state.showPackModal = false;
  render();
}

function slugifyFilename(str) {
  return String(str || 'pixeldeck-konten')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'pixeldeck-konten';
}

function downloadTextFile(filename, content, mimeType = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function getDeckJsonPayload() {
  const options = Array.isArray(state.captionOptions) && state.captionOptions.length
    ? state.captionOptions
    : (state.captionText ? [{ label: 'Utama', text: state.captionText }] : []);
  return {
    title: state.title,
    caption: state.captionText || options[0]?.text || '',
    captionOptions: options,
    slides: state.slides
  };
}

function downloadCurrentDeckJson() {
  const payload = JSON.stringify(getDeckJsonPayload(), null, 2);
  downloadTextFile(`${slugifyFilename(state.title)}-format.json`, payload, 'application/json;charset=utf-8');
}

function applyDeckJsonObject(parsed) {
  if (!parsed || !Array.isArray(parsed.slides) || !parsed.slides.length) {
    alert('Format JSON tidak valid: properti slides kosong.');
    return false;
  }
  const ts = Date.now();
  const defaultAssetId = state.assets[0]?.id;
  const sanitizedSlides = parsed.slides.map((s, sIdx) => ({
    id: s.id || `slide-imp-${ts}-${sIdx}`,
    name: s.name || `${String(sIdx + 1).padStart(2, '0')}-slide`,
    theme: s.theme === 'paper' ? 'paper' : 'dark',
    role: s.role || 'editorial',
    stepNumber: s.stepNumber,
    palette: s.palette,
    panoramic: s.panoramic && state.assets.some(a => a.id === s.panoramic.assetId) ? s.panoramic : undefined,
    layoutConfig: s.layoutConfig || { mode: 'flex-col', gap: 28, align: 'flex-start', justify: 'flex-start' },
    elements: Array.isArray(s.elements) ? s.elements.map((e, eIdx) => {
      const item = { ...e, id: e.id || `el-imp-${ts}-${sIdx}-${eIdx}`, visible: e.visible !== false };
      if (item.type === 'pixelart' && !state.assets.some(a => a.id === item.assetId) && defaultAssetId) {
        item.assetId = defaultAssetId;
      }
      if (item.type === 'cta') {
        item.gameTitle = item.gameTitle || 'RTRW STUDIO';
        item.platform = item.platform || 'Instagram @rtrwstudio';
        item.ctaText = item.ctaText || 'FOLLOW @RTRWSTUDIO';
      }
      return item;
    }) : []
  }));
  const rawOpts = Array.isArray(parsed.captionOptions)
    ? parsed.captionOptions
    : Array.isArray(parsed.captions)
      ? parsed.captions
      : [];
  const normalizedOpts = rawOpts
    .map((opt, idx) => typeof opt === 'string'
      ? { label: `Opsi ${idx + 1}`, text: opt }
      : { label: String(opt?.label || `Opsi ${idx + 1}`), text: String(opt?.text || '') })
    .filter(o => o.text.trim() !== '');

  if (parsed.title) state.title = String(parsed.title);
  state.captionOptions = normalizedOpts;
  if (typeof parsed.caption === 'string') {
    state.captionText = parsed.caption;
  } else if (normalizedOpts.length) {
    state.captionText = normalizedOpts[0].text;
  } else {
    state.captionText = '';
  }
  state.captionCopied = false;
  state.slides = sanitizedSlides;
  state.selectedSlideId = sanitizedSlides[0].id;
  state.selectedElementId = null;
  state.showPackModal = false;
  render();
  return true;
}

function importDeckJsonFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const cleaned = String(reader.result || '{}').replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
      const parsed = JSON.parse(cleaned);
      applyDeckJsonObject(parsed);
    } catch (err) {
      alert(`Gagal membaca file format JSON: ${err.message}`);
    }
  };
  reader.readAsText(file);
}

function renderPackModalHTML() {
  if (!state.showPackModal) return '';
  return `
    <div onclick="if(event.target===this){state.showPackModal=false;render();}" style="position:fixed;inset:0;background:rgba(13,13,15,0.9);z-index:1000;display:flex;align-items:center;justify-content:center;padding:20px;">
      <div style="width:820px;max-width:96vw;max-height:90vh;background:#1C1C20;border:2px solid #C8F135;box-shadow:8px 8px 0px #C8F135;display:flex;flex-direction:column;overflow:hidden;">
        <div style="padding:14px 18px;background:#0D0D0F;border-bottom:1.5px solid #2E2E34;display:flex;justify-content:space-between;align-items:center;">
          <div style="display:flex;align-items:center;gap:10px;">
            <span style="background:#C8F135;color:#121214;font-family:var(--font-mono);font-size:11px;font-weight:700;padding:3px 8px;">📚 VISUAL ART</span>
            <span style="font-family:var(--font-mono);font-size:12px;font-weight:700;color:#F7F6F2;">PAKET MATERI CAROUSEL SIAP PAKAI (HOOK + ISI + CODE + CTA)</span>
          </div>
          <button class="pd-btn" style="padding:5px 9px;" onclick="state.showPackModal=false;render();">✕</button>
        </div>
        <div style="padding:18px;overflow-y:auto;display:flex;flex-direction:column;gap:12px;">
          ${VISUAL_ART_PACKS.map((p, idx) => `
            <div class="pd-pack-card">
              <div style="display:flex;flex-direction:column;gap:5px;">
                <div style="display:flex;align-items:center;gap:8px;">
                  <span style="font-family:var(--font-mono);font-size:10px;font-weight:700;padding:2px 6px;background:${p.theme === 'paper' ? '#FF4D2D' : '#C8F135'};color:${p.theme === 'paper' ? '#F7F6F2' : '#121214'};">${p.tag}</span>
                  <span style="font-family:var(--font-mono);font-size:10px;color:#7A7A85;">HOOK: ${p.hookStyle.toUpperCase()}</span>
                </div>
                <div style="font-family:var(--font-display);font-size:16px;font-weight:800;color:#F7F6F2;">0${idx + 1}. ${escapeHtml(p.title)}</div>
                <div style="font-family:var(--font-body);font-size:12px;color:#CBD5E1;line-height:1.45;">${escapeHtml(p.desc)}</div>
              </div>
              <div style="display:flex;gap:6px;flex-shrink:0;">
                <button class="pd-btn pd-btn-primary" style="padding:10px 14px;" onclick="loadVisualArtPack('${p.id}')">MUAT DECK</button>
              </div>
            </div>
          `).join('')}
        </div>
        <div style="padding:12px 18px;background:#0D0D0F;border-top:1.5px solid #2E2E34;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="pd-btn" onclick="downloadCurrentDeckJson()">UNDUH FORMAT (.JSON)</button>
            <label class="pd-btn" style="cursor:pointer;">MUAT .JSON<input type="file" accept=".json,application/json" style="display:none;" onchange="importDeckJsonFile(this.files[0]);this.value='';" /></label>
          </div>
          <button class="pd-btn" onclick="state.showPackModal=false;render();">TUTUP</button>
        </div>
      </div>
    </div>
  `;
}

function renderPaletteModalHTML() {
  if (!state.showPaletteModal) return '';
  const c = state.deckPaletteCustom;
  return `
    <div onclick="if(event.target===this){state.showPaletteModal=false;render();}" style="position:fixed;inset:0;background:rgba(13,13,15,0.9);z-index:1000;display:flex;align-items:center;justify-content:center;padding:20px;">
      <div style="width:780px;max-width:96vw;max-height:90vh;background:#1C1C20;border:2px solid #C8F135;box-shadow:8px 8px 0px #C8F135;display:flex;flex-direction:column;overflow:hidden;">
        <div style="padding:14px 18px;background:#0D0D0F;border-bottom:1.5px solid #2E2E34;display:flex;justify-content:space-between;align-items:center;">
          <div style="display:flex;align-items:center;gap:10px;">
            <span style="background:#C8F135;color:#121214;font-family:var(--font-mono);font-size:11px;font-weight:700;padding:3px 8px;">🎨 PALETTE DECK</span>
            <span style="font-family:var(--font-mono);font-size:12px;font-weight:700;color:#F7F6F2;">UBAH WARNA KESELURUHAN SLIDE (${state.slides.length} SLIDE)</span>
          </div>
          <button class="pd-btn" style="padding:5px 9px;" onclick="state.showPaletteModal=false;render();">✕</button>
        </div>

        <div style="padding:18px;overflow-y:auto;display:flex;flex-direction:column;gap:16px;">
          <div>
            <div style="font-family:var(--font-mono);font-size:11px;font-weight:700;color:#C8F135;margin-bottom:10px;letter-spacing:0.05em;">01. PILIH PRESET PALETTE STUDIO (1-KLIK UNTUK SEMUA SLIDE)</div>
            <div class="pd-modal-grid-2">
              ${DECK_PALETTES.map(p => `
                <button onclick="applyDeckPaletteById('${p.id}')" class="pd-btn" style="padding:12px;background:#0D0D0F;flex-direction:column;align-items:stretch;gap:8px;text-align:left;">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span style="font-family:var(--font-display);font-size:14px;font-weight:800;color:#F7F6F2;">${escapeHtml(p.name)}</span>
                    <span style="font-family:var(--font-mono);font-size:9px;color:#7A7A85;text-transform:uppercase;">${p.theme}</span>
                  </div>
                  <div style="display:flex;gap:4px;height:20px;">
                    ${[p.bg, p.cardBg, p.fg, p.accent, p.secondary].map(hex => `<span title="${hex}" style="flex:1;background:${hex};border:1px solid #2E2E34;"></span>`).join('')}
                  </div>
                </button>
              `).join('')}
            </div>
          </div>

          <div style="padding:14px;background:#0D0D0F;border:1.5px solid #2E2E34;display:flex;flex-direction:column;gap:12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span style="font-family:var(--font-mono);font-size:11px;font-weight:700;color:#F7F6F2;">02. CUSTOM PALETTE KESELURUHAN DECK</span>
              <div style="display:flex;gap:4px;">
                <button type="button" class="pd-btn ${c.theme === 'dark' ? 'pd-btn-active' : ''}" style="padding:4px 8px;font-size:10px;" onclick="state.deckPaletteCustom.theme='dark';render();">BASE GELAP</button>
                <button type="button" class="pd-btn ${c.theme === 'paper' ? 'pd-btn-active' : ''}" style="padding:4px 8px;font-size:10px;" onclick="state.deckPaletteCustom.theme='paper';render();">BASE TERANG</button>
              </div>
            </div>
            <div class="pd-modal-grid-4">
              <div>
                <label class="pd-field-label">Background</label>
                <div style="display:flex;gap:4px;align-items:center;">
                  <input type="color" value="${escapeHtml(c.bg)}" oninput="state.deckPaletteCustom.bg=this.value" style="width:32px;height:30px;padding:0;border:1.5px solid #2E2E34;background:none;cursor:pointer;" />
                  <input class="pd-input" style="font-family:var(--font-mono);font-size:11px;" value="${escapeHtml(c.bg)}" oninput="state.deckPaletteCustom.bg=this.value" />
                </div>
              </div>
              <div>
                <label class="pd-field-label">Judul / Teks</label>
                <div style="display:flex;gap:4px;align-items:center;">
                  <input type="color" value="${escapeHtml(c.fg)}" oninput="state.deckPaletteCustom.fg=this.value" style="width:32px;height:30px;padding:0;border:1.5px solid #2E2E34;background:none;cursor:pointer;" />
                  <input class="pd-input" style="font-family:var(--font-mono);font-size:11px;" value="${escapeHtml(c.fg)}" oninput="state.deckPaletteCustom.fg=this.value" />
                </div>
              </div>
              <div>
                <label class="pd-field-label">Aksen Utama</label>
                <div style="display:flex;gap:4px;align-items:center;">
                  <input type="color" value="${escapeHtml(c.accent)}" oninput="state.deckPaletteCustom.accent=this.value" style="width:32px;height:30px;padding:0;border:1.5px solid #2E2E34;background:none;cursor:pointer;" />
                  <input class="pd-input" style="font-family:var(--font-mono);font-size:11px;" value="${escapeHtml(c.accent)}" oninput="state.deckPaletteCustom.accent=this.value" />
                </div>
              </div>
              <div>
                <label class="pd-field-label">Aksen Kedua</label>
                <div style="display:flex;gap:4px;align-items:center;">
                  <input type="color" value="${escapeHtml(c.secondary)}" oninput="state.deckPaletteCustom.secondary=this.value" style="width:32px;height:30px;padding:0;border:1.5px solid #2E2E34;background:none;cursor:pointer;" />
                  <input class="pd-input" style="font-family:var(--font-mono);font-size:11px;" value="${escapeHtml(c.secondary)}" oninput="state.deckPaletteCustom.secondary=this.value" />
                </div>
              </div>
            </div>
            <button type="button" class="pd-btn pd-btn-primary" style="width:100%;padding:10px;" onclick="applyCustomDeckPalette()">TERAPKAN CUSTOM PALETTE KE SEMUA SLIDE</button>
          </div>
        </div>

        <div style="padding:12px 18px;background:#0D0D0F;border-top:1.5px solid #2E2E34;display:flex;justify-content:space-between;align-items:center;">
          <span style="font-family:var(--font-mono);font-size:10px;color:#7A7A85;">Mengubah warna latar, judul, isi, label, callout, stiker, dan swatch di seluruh slide.</span>
          <button class="pd-btn" onclick="state.showPaletteModal=false;render();">TUTUP</button>
        </div>
      </div>
    </div>
  `;
}

function getCtaColors(el, slide) {
  const pal = getSlidePalette(slide);
  const isDark = !slide || slide.theme === 'dark';
  return {
    cardBg: el.cardBg || (isDark ? pal.cardBg : '#F2EFE9'),
    textColor: el.textColor || pal.fg,
    borderColor: el.borderColor || (isDark ? pal.accent : '#121214'),
    shadowColor: isDark ? '#0D0D0F' : '#121214',
    labelColor: el.labelColor || pal.secondary,
    btnBg: el.btnBg || pal.accent,
    btnText: el.btnText || pal.accentFg
  };
}

function getCtaRows(el) {
  const rows = [
    { label: el.genreLabel !== undefined ? el.genreLabel : 'GENRE:', value: el.genre },
    { label: el.platformLabel !== undefined ? el.platformLabel : 'PLATFORM:', value: el.platform },
    { label: el.statusLabel !== undefined ? el.statusLabel : 'STATUS:', value: el.releaseStatus }
  ];
  return rows.filter(r => String(r.value || '').trim() !== '' || String(r.label || '').trim() !== '');
}

function openCaptionModal() {
  state.captionCopied = false;
  state.showCaptionModal = true;
  render();
}

function selectCaptionOption(idx) {
  const opt = state.captionOptions?.[idx];
  if (!opt) return;
  state.captionText = opt.text || '';
  state.captionCopied = false;
  render();
}

async function copyGeneratedCaption() {
  try {
    await navigator.clipboard.writeText(state.captionText || '');
    state.captionCopied = true;
    render();
  } catch (_) {
    alert('Gagal menyalin otomatis. Silakan salin manual dari kotak teks.');
  }
}

function downloadGeneratedCaption() {
  downloadTextFile(`${slugifyFilename(state.title)}-caption.txt`, state.captionText || '', 'text/plain;charset=utf-8');
}

function renderCaptionModalHTML() {
  if (!state.showCaptionModal) return '';
  const opts = Array.isArray(state.captionOptions) ? state.captionOptions : [];
  return `
    <div onclick="if(event.target===this){state.showCaptionModal=false;render();}" style="position:fixed;inset:0;background:rgba(13,13,15,0.9);z-index:1000;display:flex;align-items:center;justify-content:center;padding:16px;">
      <div style="width:680px;max-width:96vw;max-height:90vh;background:#1C1C20;border:2px solid #C8F135;box-shadow:8px 8px 0px #C8F135;display:flex;flex-direction:column;overflow:hidden;">
        <div style="padding:14px 18px;background:#0D0D0F;border-bottom:1.5px solid #2E2E34;display:flex;justify-content:space-between;align-items:center;">
          <div style="display:flex;align-items:center;gap:10px;">
            <span style="background:#C8F135;color:#121214;font-family:var(--font-mono);font-size:11px;font-weight:700;padding:3px 8px;">CAPTION</span>
            <span style="font-family:var(--font-mono);font-size:12px;font-weight:700;color:#F7F6F2;">TEKS CAPTION DARI FORMAT JSON</span>
          </div>
          <button class="pd-btn" style="padding:5px 9px;" onclick="state.showCaptionModal=false;render();">✕</button>
        </div>

        <div style="padding:16px;overflow-y:auto;display:flex;flex-direction:column;gap:12px;">
          ${opts.length ? `
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span style="font-family:var(--font-mono);font-size:10px;color:#7A7A85;margin-right:4px;">PILIHAN CAPTION:</span>
              ${opts.map((o, idx) => `<button type="button" class="pd-btn ${state.captionText === o.text ? 'pd-btn-active' : ''}" style="padding:4px 10px;font-size:10px;" onclick="selectCaptionOption(${idx})">${escapeHtml(o.label)}</button>`).join('')}
            </div>
          ` : ''}

          <textarea rows="11" class="pd-input" style="font-size:13px;line-height:1.55;" oninput="state.captionText=this.value;state.captionCopied=false;scheduleTempDraftSave();" placeholder="Belum ada caption di JSON deck ini. Muat file .json yang memiliki field caption atau captionOptions.">${escapeHtml(state.captionText)}</textarea>
        </div>

        <div style="padding:12px 18px;background:#0D0D0F;border-top:1.5px solid #2E2E34;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <label class="pd-btn" style="cursor:pointer;">MUAT .JSON<input type="file" accept=".json,application/json" style="display:none;" onchange="importDeckJsonFile(this.files[0]);this.value='';" /></label>
            <button class="pd-btn" onclick="downloadGeneratedCaption()">UNDUH .TXT</button>
          </div>
          <div style="display:flex;gap:8px;">
            <button class="pd-btn" onclick="state.showCaptionModal=false;render();">TUTUP</button>
            <button class="pd-btn pd-btn-primary" onclick="copyGeneratedCaption()">${state.captionCopied ? 'TERSALIN ✓' : 'SALIN CAPTION'}</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderGuideModalHTML() {
  if (!state.showGuideModal) return '';
  const workflowSteps = [
    { num: '01', title: 'PILIH ATAU BUAT SLIDE', desc: 'Klik PACK ART untuk memuat deck siap pakai, atau tekan + SLIDE untuk memilih template Hook, Materi, CTA, maupun Kanvas Kosong.' },
    { num: '02', title: 'EDIT KONTEN & LAYOUT', desc: 'Klik elemen di kanvas untuk mengubah teks, kode, atau CTA di panel Inspektor. Gunakan PALETTE untuk mengganti warna seluruh slide sekaligus.' },
    { num: '03', title: 'AMBIL CAPTION DARI JSON', desc: 'Buka menu CAPTION untuk memilih opsi caption yang sudah tersedia di dalam deck/JSON, lalu salin atau unduh sebagai .TXT.' },
    { num: '04', title: 'EXPORT GAMBAR PNG (.ZIP)', desc: 'Pilih kualitas HD 2× (2160 × 2700 px) atau STD 1×, lalu tekan EXPORT ZIP untuk mengunduh semua slide.' }
  ];

  const jsonSteps = [
    { tag: 'LANGKAH 1', text: 'Muat salah satu paket di PACK ART, lalu klik UNDUH .JSON. File ini berisi struktur title, caption, captionOptions, dan slides.' },
    { tag: 'LANGKAH 2', text: 'Berikan file/isi JSON tersebut ke AI pilihan Anda di luar aplikasi, lalu minta AI mengganti topik/materinya tanpa mengubah struktur JSON.' },
    { tag: 'LANGKAH 3', text: 'Klik MUAT .JSON (di menu PACK ART atau CAPTION). Seluruh slide dan teks caption langsung terisi otomatis sesuai JSON.' }
  ];

  let hideWelcomeChecked = false;
  try { hideWelcomeChecked = localStorage.getItem('pixeldeck_hide_welcome_guide') === '1'; } catch (_) {}

  return `
    <div onclick="if(event.target===this){state.showGuideModal=false;render();}" class="pd-modal-backdrop">
      <div class="pd-modal-dialog" role="dialog" aria-modal="true" aria-label="Panduan PixelDeck">
        <div class="pd-modal-head">
          <div style="display:flex;align-items:center;gap:8px;min-width:0;">
            <span style="background:#C8F135;color:#121214;font-family:var(--font-mono);font-size:11px;font-weight:700;padding:3px 8px;flex-shrink:0;">GUIDEBOOK</span>
            <span style="font-family:var(--font-mono);font-size:12px;font-weight:700;color:#F7F6F2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">PANDUAN CEPAT PIXELDECK</span>
          </div>
          <button class="pd-btn" style="padding:5px 9px;flex-shrink:0;" onclick="state.showGuideModal=false;render();">✕</button>
        </div>

        <div class="pd-modal-body">
          <div>
            <div style="font-family:var(--font-mono);font-size:11px;font-weight:700;color:#C8F135;margin-bottom:8px;letter-spacing:0.05em;">01. ALUR KERJA MEMBUAT CAROUSEL</div>
            <div class="pd-modal-grid-2">
              ${workflowSteps.map(s => `
                <div style="padding:12px;background:#0D0D0F;border:1.5px solid #2E2E34;display:flex;flex-direction:column;gap:6px;">
                  <div style="display:flex;align-items:center;gap:8px;">
                    <span style="background:#C8F135;color:#121214;font-family:var(--font-mono);font-size:10px;font-weight:700;padding:2px 6px;">${s.num}</span>
                    <span style="font-family:var(--font-mono);font-size:11px;font-weight:700;color:#F7F6F2;">${s.title}</span>
                  </div>
                  <div style="font-family:var(--font-body);font-size:12px;color:#CBD5E1;line-height:1.45;">${s.desc}</div>
                </div>
              `).join('')}
            </div>
          </div>

          <div style="padding:12px;background:#0D0D0F;border:1.5px solid #C8F135;display:flex;flex-direction:column;gap:10px;">
            <div style="font-family:var(--font-mono);font-size:11px;font-weight:700;color:#C8F135;letter-spacing:0.05em;">02. CARA PALING SIMPEL DENGAN FORMAT JSON</div>
            <div class="pd-modal-grid-3">
              ${jsonSteps.map(j => `
                <div style="padding:10px;background:#1C1C20;border:1px solid #2E2E34;display:flex;flex-direction:column;gap:5px;">
                  <span style="font-family:var(--font-mono);font-size:10px;font-weight:700;color:#FF4D2D;">${j.tag}</span>
                  <div style="font-family:var(--font-body);font-size:12px;color:#F7F6F2;line-height:1.45;">${j.text}</div>
                </div>
              `).join('')}
            </div>
          </div>

          <div>
            <div style="font-family:var(--font-mono);font-size:11px;font-weight:700;color:#C8F135;margin-bottom:8px;letter-spacing:0.05em;">03. KONTROL NAVIGASI & PENYIMPANAN SEMENTARA</div>
            <div style="padding:12px;background:#0D0D0F;border:1.5px solid #2E2E34;display:flex;flex-direction:column;gap:6px;font-family:var(--font-body);font-size:12px;color:#CBD5E1;line-height:1.5;">
              <div><strong style="color:#F7F6F2;font-family:var(--font-mono);">DESKTOP:</strong> Geser kanvas dengan tahan <code style="color:#C8F135;">Space + Drag</code>, tombol tengah mouse, atau alat <code style="color:#C8F135;">[H] HAND</code>. Zoom menggunakan <code style="color:#C8F135;">Ctrl + Scroll</code> atau bar kontrol di bawah.</div>
              <div><strong style="color:#F7F6F2;font-family:var(--font-mono);">MOBILE:</strong> Gunakan bilah tab bawah (<strong>KOMPONEN • CANVAS • INSPEKTOR</strong>) dan tombol panah <code style="color:#C8F135;">‹ ›</code> di atas kanvas untuk berpindah halaman.</div>
              <div><strong style="color:#F7F6F2;font-family:var(--font-mono);">DRAFT 1 JAM:</strong> Perubahan tersimpan sementara di browser (<code style="color:#C8F135;">localStorage</code>) dan otomatis terhapus setelah <strong>1 jam</strong>.</div>
            </div>
          </div>

          <label style="display:flex;align-items:center;gap:8px;font-size:11px;color:#7A7A85;font-family:var(--font-mono);cursor:pointer;">
            <input type="checkbox" ${hideWelcomeChecked ? 'checked' : ''} onchange="toggleHideWelcomeGuide(this.checked)" />
            Jangan tampilkan panduan ini otomatis saat membuka halaman
          </label>
        </div>

        <div class="pd-modal-foot">
          <div class="pd-guide-actions">
            <button class="pd-btn" onclick="state.showGuideModal=false;state.showPackModal=true;render();">BUKA PACK ART</button>
            <button class="pd-btn" onclick="state.showGuideModal=false;openCaptionModal();">BUKA CAPTION</button>
          </div>
          <button class="pd-btn pd-btn-primary pd-guide-cta" onclick="state.showGuideModal=false;render();">MULAI EDITING</button>
        </div>
      </div>
    </div>
  `;
}

// =========================================================================
// 9. PURE CANVAS 2D NEAREST-NEIGHBOR EXPORT (.ZIP 1080 x 1350 PNG)
// =========================================================================

const IMAGE_CACHE = new Map();

function loadImage(src) {
  if (IMAGE_CACHE.has(src)) return IMAGE_CACHE.get(src);
  const promise = new Promise((res, rej) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => res(img);
    img.onerror = err => {
      IMAGE_CACHE.delete(src);
      rej(err);
    };
    img.src = src;
  });
  IMAGE_CACHE.set(src, promise);
  return promise;
}

function wrapCanvasLines(ctx, text, maxW) {
  const out = [];
  const pushBrokenWord = word => {
    let chunk = '';
    for (const ch of word) {
      if (ctx.measureText(chunk + ch).width > maxW && chunk) {
        out.push(chunk);
        chunk = ch;
      } else {
        chunk += ch;
      }
    }
    return chunk;
  };
  String(text || '').split('\n').forEach(p => {
    if (!p) { out.push(''); return; }
    let cur = '';
    p.split(' ').forEach(w => {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > maxW) {
        if (cur) out.push(cur);
        cur = ctx.measureText(w).width > maxW ? pushBrokenWord(w) : w;
      } else {
        cur = test;
      }
    });
    if (cur) out.push(cur);
  });
  return out;
}

function wrapCanvasCodeTokens(ctx, tokens, maxW) {
  const visualLines = [[]];
  let curW = 0;
  tokens.forEach(tok => {
    for (const ch of tok.text) {
      const cw = ctx.measureText(ch).width;
      if (curW + cw > maxW && curW > 0) {
        visualLines.push([]);
        curW = 0;
      }
      const line = visualLines[visualLines.length - 1];
      const prev = line[line.length - 1];
      if (prev && prev.type === tok.type) prev.text += ch;
      else line.push({ text: ch, type: tok.type });
      curW += cw;
    }
  });
  return visualLines;
}

async function renderSlideToPngBlob(slide, slideIdx, totalSlides) {
  await document.fonts.ready;
  const exportScale = state.exportScale === 2 ? 2 : 1;
  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_W * exportScale;
  canvas.height = CANVAS_H * exportScale;
  const ctx = canvas.getContext('2d');
  ctx.scale(exportScale, exportScale);
  ctx.imageSmoothingEnabled = false;

  const pal = getSlidePalette(slide);
  const isDark = slide.theme === 'dark';
  const bg = pal.bg;
  const fg = pal.fg;
  const borderCol = pal.borderCol;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  ctx.strokeStyle = isDark ? 'rgba(46,46,52,0.28)' : 'rgba(18,18,20,0.07)';
  ctx.lineWidth = 1.5;
  for (let gx = 0; gx <= CANVAS_W; gx += 135) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, CANVAS_H); ctx.stroke(); }
  for (let gy = 0; gy <= CANVAS_H; gy += 135) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(CANVAS_W, gy); ctx.stroke(); }

  if (slide.panoramic) {
    const pano = state.assets.find(a => a.id === slide.panoramic.assetId);
    if (pano) {
      const img = await loadImage(pano.dataUrl);
      const sw = img.width / slide.panoramic.totalSlices;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, sw * slide.panoramic.sliceIndex, 0, sw, img.height, 0, 0, CANVAS_W, CANVAS_H);
      const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      grad.addColorStop(0, 'rgba(18,18,20,0.25)');
      grad.addColorStop(0.35, 'rgba(18,18,20,0)');
      grad.addColorStop(1, 'rgba(18,18,20,0.75)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }
  }

  if (slide.role === 'step') {
    const stepSlides = state.slides.filter(s => s.role === 'step');
    const stepPos = Math.max(1, stepSlides.findIndex(s => s.id === slide.id) + 1);
    const stepTotal = Math.max(1, stepSlides.length);
    const stepNum = slide.stepNumber !== undefined ? slide.stepNumber : stepPos;
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.textBaseline = 'top';
    ctx.fillStyle = isDark ? pal.accent : pal.fg;
    ctx.textAlign = 'left';
    ctx.fillText(`STEP ${String(stepNum).padStart(2, '0')}`, OUTER_PAD, 64);
    ctx.fillStyle = pal.mutedCol;
    ctx.textAlign = 'right';
    ctx.fillText(`${String(stepPos).padStart(2, '0')} / ${String(stepTotal).padStart(2, '0')}`, CANVAS_W - OUTER_PAD, 64);
    const bw = CANVAS_W - OUTER_PAD * 2;
    ctx.fillStyle = isDark ? pal.borderCol : '#D5D1C8';
    ctx.fillRect(OUTER_PAD, 102, bw, 8);
    ctx.fillStyle = pal.accent;
    ctx.fillRect(OUTER_PAD, 102, Math.min(1, stepPos / stepTotal) * bw, 8);
  } else if (!slideHasFullHook(slide)) {
    ctx.font = '700 16px "JetBrains Mono", monospace';
    ctx.textBaseline = 'top';
    ctx.fillStyle = pal.mutedCol;
    ctx.textAlign = 'left';
    ctx.fillText(state.title.toUpperCase(), OUTER_PAD, 52);
    ctx.textAlign = 'right';
    ctx.fillText(`${String(slideIdx + 1).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}`, CANVAS_W - OUTER_PAD, 52);
    ctx.strokeStyle = isDark ? 'rgba(46,46,52,0.5)' : 'rgba(18,18,20,0.12)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(OUTER_PAD, 84);
    ctx.lineTo(CANVAS_W - OUTER_PAD, 84);
    ctx.stroke();
  }

  // Measure exact Flex/Grid positions from a 1080x1350 off-screen staging container using getBoundingClientRect
  const flowRects = new Map();
  const stage = document.createElement('div');
  stage.style.cssText = `position:fixed;left:-9999px;top:0;width:${CANVAS_W}px;height:${CANVAS_H}px;overflow:hidden;pointer-events:none;box-sizing:border-box;font-family:var(--font-body);`;
  stage.innerHTML = `<div style="${buildFlowContainerStyle(slide)}">${slide.elements.filter(e => e.type !== 'callout').map(e => renderSlideElementHTML(e, slide, false)).join('')}</div>`;
  document.body.appendChild(stage);
  const stageRect = stage.getBoundingClientRect();
  stage.querySelectorAll('[data-flow-el]').forEach(node => {
    const id = node.getAttribute('data-flow-el');
    const r = node.getBoundingClientRect();
    flowRects.set(id, {
      x: Math.round(r.left - stageRect.left),
      y: Math.round(r.top - stageRect.top),
      w: Math.round(r.width) || 952,
      h: Math.round(r.height) || CANVAS_H
    });
  });
  document.body.removeChild(stage);

  const cfg = slide.layoutConfig || { mode: 'flex-col', gap: 28, align: 'flex-start', justify: 'flex-start' };
  const isFlowCol = cfg.mode === 'flex-col' && !slideHasFullHook(slide);
  let flowCursorY = 0;

  for (const el of slide.elements) {
    if (!el.visible) continue;
    const rect = flowRects.get(el.id) || { x: el.x ?? 64, y: el.y ?? 150, w: el.width ?? 952, h: CANVAS_H };
    const rx = rect.x;
    let ry = rect.y;
    if (isFlowCol && el.type !== 'callout' && ry < flowCursorY) {
      ry = flowCursorY;
    }
    const rw = rect.w;
    const rh = rect.h;
    let drawnH = rh;

    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    if (el.type === 'text') {
      const ff = el.variant === 'display' ? '"Syne", sans-serif' : el.variant === 'mono' ? '"JetBrains Mono", monospace' : '"Plus Jakarta Sans", sans-serif';
      ctx.font = `${el.variant === 'display' ? 800 : 500} ${el.fontSize}px ${ff}`;
      if ('letterSpacing' in ctx) ctx.letterSpacing = el.variant === 'display' ? '-0.03em' : '0px';
      ctx.fillStyle = el.color;
      ctx.textAlign = el.align;
      const lh = el.fontSize * (el.variant === 'display' ? 1.05 : 1.5);
      const ax = el.align === 'center' ? rx + rw / 2 : el.align === 'right' ? rx + rw : rx;
      const wrapped = wrapCanvasLines(ctx, el.content, rw);
      wrapped.forEach((ln, i) => ctx.fillText(ln, ax, ry + i * lh));
      drawnH = Math.max(lh, wrapped.length * lh);
    } else if (el.type === 'pixelart') {
      const asset = state.assets.find(a => a.id === el.assetId);
      if (asset) {
        const img = await loadImage(asset.dataUrl);
        const sx = el.cropRect ? el.cropRect.x : 0;
        const sy = el.cropRect ? el.cropRect.y : 0;
        const sw = el.cropRect ? el.cropRect.w : asset.width;
        const sh = el.cropRect ? el.cropRect.h : asset.height;
        const dw = sw * el.scale;
        const dh = sh * el.scale;
        if (el.borderFrame) { ctx.fillStyle = isDark ? pal.accent : '#121214'; ctx.fillRect(rx + 4, ry + 4, dw, dh); }
        ctx.fillStyle = '#0D0D0F';
        ctx.fillRect(rx, ry, dw, dh);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, sx, sy, sw, sh, rx, ry, dw, dh);
        if (el.borderFrame) { ctx.strokeStyle = borderCol; ctx.lineWidth = 2; ctx.strokeRect(rx, ry, dw, dh); }
        if (el.label) {
          ctx.font = '700 18px "JetBrains Mono", monospace';
          ctx.fillStyle = isDark ? pal.accent : '#121214';
          ctx.textAlign = 'left';
          ctx.fillText(el.label, rx, ry + dh + 10);
          drawnH = dh + 32;
        } else {
          drawnH = dh;
        }
      }
    } else if (el.type === 'code') {
      const rawLines = el.code.split('\n');
      const lh = el.fontSize * 1.45;
      const codeXStart = 28 + (el.showLineNumbers ? 56 : 0);
      const maxCodeW = Math.max(120, rw - codeXStart - 28);
      ctx.font = `400 ${el.fontSize}px "JetBrains Mono", monospace`;
      const visualRows = [];
      rawLines.forEach((lt, idx) => {
        const ln = idx + 1;
        const wrapped = wrapCanvasCodeTokens(ctx, tokenizeLine(lt, el.language), maxCodeW);
        wrapped.forEach((tokLine, subIdx) => {
          visualRows.push({ ln: subIdx === 0 ? ln : null, logicalLn: ln, toks: tokLine });
        });
      });

      const totH = 44 + 56 + visualRows.length * lh;
      ctx.fillStyle = el.onLightSurface ? '#121214' : '#C8F135';
      ctx.fillRect(rx + 4, ry + 4, rw, totH);
      ctx.fillStyle = '#0D0D0F';
      ctx.fillRect(rx, ry, rw, totH);
      ctx.strokeStyle = '#2E2E34'; ctx.lineWidth = 1.5; ctx.strokeRect(rx, ry, rw, totH);
      ctx.fillStyle = '#1C1C20';
      ctx.fillRect(rx, ry, rw, 44);
      ctx.font = '500 18px "JetBrains Mono", monospace';
      ctx.fillStyle = '#F7F6F2';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(el.filename, rx + 18, ry + 22);
      drawnH = totH;
      const badge = LANG_LABELS[el.language] || 'CODE';
      ctx.font = '700 15px "JetBrains Mono", monospace';
      const bw = ctx.measureText(badge).width + 20;
      ctx.fillStyle = '#C8F135';
      ctx.fillRect(rx + rw - 18 - bw, ry + 9, bw, 26);
      ctx.fillStyle = '#121214';
      ctx.textAlign = 'center';
      ctx.fillText(badge, rx + rw - 18 - bw / 2, ry + 22);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      const hasF = (el.focusedLines || []).length > 0;
      visualRows.forEach((row, idx) => {
        const ly = ry + 44 + 28 + idx * lh;
        const foc = (el.focusedLines || []).includes(row.logicalLn);
        ctx.save();
        ctx.globalAlpha = hasF ? (foc ? 1 : 0.35) : 1;
        if (foc) { ctx.fillStyle = 'rgba(200,241,53,0.12)'; ctx.fillRect(rx, ly - 2, rw, lh); ctx.fillStyle = '#C8F135'; ctx.fillRect(rx, ly - 2, 3, lh); }
        let cx = rx + 28;
        ctx.font = `400 ${el.fontSize}px "JetBrains Mono", monospace`;
        if (el.showLineNumbers) {
          if (row.ln !== null) {
            ctx.fillStyle = '#7A7A85';
            ctx.fillText(String(row.ln).padStart(2, '0'), cx, ly);
          }
          cx += 56;
        }
        row.toks.forEach(t => { ctx.fillStyle = SYNTAX_COLORS[t.type]; ctx.fillText(t.text, cx, ly); cx += ctx.measureText(t.text).width; });
        ctx.restore();
      });
    } else if (el.type === 'sticker') {
      const fz = el.fontSize || 22;
      ctx.font = `700 ${fz}px "JetBrains Mono", monospace`;
      const w = ctx.measureText(el.text).width + 48;
      const h = 48;
      ctx.translate(rx + w / 2, ry + h / 2);
      ctx.rotate((el.rotation * Math.PI) / 180);
      ctx.translate(-w / 2, -h / 2);
      ctx.fillStyle = '#121214';
      ctx.beginPath(); ctx.roundRect(4, 4, w, h, 24); ctx.fill();
      ctx.fillStyle = el.bgColor;
      ctx.beginPath(); ctx.roundRect(0, 0, w, h, 24); ctx.fill();
      ctx.strokeStyle = '#121214'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = el.textColor; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(el.text, w / 2, h / 2);
    } else if (el.type === 'callout') {
      const sx = el.startX !== undefined ? el.startX : el.x + 20;
      const sy = el.startY !== undefined ? el.startY : el.y + 20;
      const ex = el.elbowMode === 'hv' ? el.targetX : sx;
      const ey = el.elbowMode === 'hv' ? sy : el.targetY;
      ctx.strokeStyle = el.color; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(el.targetX, el.targetY); ctx.stroke();
      ctx.fillStyle = el.color; ctx.beginPath(); ctx.arc(sx, sy, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(el.targetX, el.targetY, 6, 0, Math.PI * 2); ctx.fill();
      ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
      const lns = wrapCanvasLines(ctx, el.label, 324);
      const bh = 28 + lns.length * 32;
      ctx.fillStyle = el.color; ctx.fillRect(el.x + 4, el.y + 4, 360, bh);
      ctx.fillStyle = '#0D0D0F'; ctx.fillRect(el.x, el.y, 360, bh);
      ctx.strokeStyle = el.color; ctx.lineWidth = 2; ctx.strokeRect(el.x, el.y, 360, bh);
      ctx.fillStyle = '#F7F6F2'; lns.forEach((l, i) => ctx.fillText(l, el.x + 18, el.y + 14 + i * 32));
    } else if (el.type === 'swatch') {
      const h = 56 + el.colors.slice(0, 5).length * 64;
      drawnH = h;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = isDark ? pal.accent : '#121214'; ctx.fillRect(rx + 4, ry + 4, 380, h);
      ctx.fillStyle = pal.cardBg; ctx.fillRect(rx, ry, 380, h);
      ctx.strokeStyle = borderCol; ctx.lineWidth = 2; ctx.strokeRect(rx, ry, 380, h);
      ctx.font = '700 18px "JetBrains Mono", monospace'; ctx.fillStyle = fg; ctx.fillText(el.title, rx + 20, ry + 20);
      el.colors.slice(0, 5).forEach((hex, idx) => {
        const sy = ry + 56 + idx * 64;
        ctx.fillStyle = hex; ctx.fillRect(rx + 20, sy, 52, 52);
        ctx.strokeStyle = borderCol; ctx.lineWidth = 1.5; ctx.strokeRect(rx + 20, sy, 52, 52);
        ctx.font = '700 22px "JetBrains Mono", monospace'; ctx.fillStyle = fg; ctx.textBaseline = 'middle';
        ctx.fillText(hex, rx + 86, sy + 26); ctx.textBaseline = 'top';
      });
    } else if (el.type === 'hook') {
      const st = el.style || 'editorial-split';
      const fz = Number(el.fontSize) || 70;
      const accentBg = pal.accent;
      const accentFg = pal.accentFg;
      const secBg = pal.secondary;
      const cardBg = pal.cardBg;
      const subCol = pal.bodyCol;

      const drawHookPill = (text, px, py, padX, padY, pillFz, shOff) => {
        ctx.save();
        ctx.font = `700 ${pillFz}px "JetBrains Mono", monospace`;
        const w = ctx.measureText(text).width + padX * 2;
        const h = pillFz + padY * 2;
        ctx.translate(px + w / 2, py + h / 2);
        ctx.rotate((-4 * Math.PI) / 180);
        ctx.translate(-w / 2, -h / 2);
        ctx.fillStyle = '#121214';
        ctx.beginPath(); ctx.roundRect(shOff, shOff, w, h, h / 2); ctx.fill();
        ctx.fillStyle = '#FF4D2D';
        ctx.beginPath(); ctx.roundRect(0, 0, w, h, h / 2); ctx.fill();
        ctx.strokeStyle = '#121214'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#F7F6F2'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(text, w / 2, h / 2);
        ctx.restore();
        return { w, h };
      };

      if (st === 'bento-hero') {
        const pad = 48;
        const innerW = rw - pad * 2;
        const x0 = rx + pad;
        const y0 = ry + pad;
        const gap = 22;
        const leftW = (innerW - gap) * (1.55 / 2.5);
        const rightW = innerW - gap - leftW;
        const rightX = x0 + leftW + gap;

        ctx.font = '500 32px "Plus Jakarta Sans", sans-serif';
        const subLines = wrapCanvasLines(ctx, el.subhook, leftW - 104);
        const subH = 64 + subLines.length * (32 * 1.42);
        ctx.font = '800 30px "Syne", sans-serif';
        const metaLines = wrapCanvasLines(ctx, el.meta, rightW - 64);
        const kpiH = 56 + 18 + 20 + metaLines.length * 33 + 18 + 38;
        const midH = Math.max(210, subH, kpiH);
        const barH = 82;
        const topH = Math.max(420, rh - pad * 2 - midH - barH - 48);

        // Top Full-Width Hero Card
        ctx.fillStyle = isDark ? '#C8F135' : '#121214'; ctx.fillRect(x0 + 6, y0 + 6, innerW, topH);
        ctx.fillStyle = cardBg; ctx.fillRect(x0, y0, innerW, topH);
        ctx.strokeStyle = borderCol; ctx.lineWidth = 2; ctx.strokeRect(x0, y0, innerW, topH);
        drawHookPill(el.badge, x0 + 48, y0 + 48, 24, 10, 20, 3);
        ctx.font = '700 16px "JetBrains Mono", monospace';
        ctx.fillStyle = isDark ? '#7A7A85' : '#55555E'; ctx.textAlign = 'right';
        ctx.fillText('COVER // 01', x0 + innerW - 48, y0 + 58);
        ctx.textAlign = 'left';

        const heroFz = fz + 10;
        const accFz = fz + 6;
        ctx.font = `800 ${heroFz}px "Syne", sans-serif`;
        const hLines = wrapCanvasLines(ctx, el.headline, innerW - 96);
        ctx.font = `800 ${accFz}px "Syne", sans-serif`;
        const aLines = el.accentHeadline ? wrapCanvasLines(ctx, el.accentHeadline, innerW - 140) : [];
        const textBlockH = hLines.length * (heroFz * 0.98) + (aLines.length ? 18 + 20 + aLines.length * (accFz * 1.02) : 0);
        let ly = y0 + topH - 48 - textBlockH;

        ctx.font = `800 ${heroFz}px "Syne", sans-serif`; ctx.fillStyle = fg;
        hLines.forEach(ln => { ctx.fillText(ln, x0 + 48, ly); ly += heroFz * 0.98; });
        if (aLines.length) {
          ly += 18;
          ctx.font = `800 ${accFz}px "Syne", sans-serif`;
          const maxAw = Math.min(innerW - 96, Math.max(...aLines.map(ln => ctx.measureText(ln).width)) + 44);
          const ah = 20 + aLines.length * (accFz * 1.02);
          ctx.fillStyle = '#121214'; ctx.fillRect(x0 + 54, ly + 6, maxAw, ah);
          ctx.fillStyle = accentBg; ctx.fillRect(x0 + 48, ly, maxAw, ah);
          ctx.strokeStyle = '#121214'; ctx.lineWidth = 2; ctx.strokeRect(x0 + 48, ly, maxAw, ah);
          ctx.fillStyle = accentFg;
          aLines.forEach((ln, idx) => ctx.fillText(ln, x0 + 70, ly + 10 + idx * (accFz * 1.02)));
        }

        // Middle Bento Row: Subhook Card (Left) + KPI Accent Tile (Right)
        const midY = y0 + topH + 24;
        ctx.fillStyle = isDark ? '#2E2E34' : '#121214'; ctx.fillRect(x0 + 6, midY + 6, leftW, midH);
        ctx.fillStyle = cardBg; ctx.fillRect(x0, midY, leftW, midH);
        ctx.strokeStyle = borderCol; ctx.lineWidth = 2; ctx.strokeRect(x0, midY, leftW, midH);
        ctx.fillStyle = secBg; ctx.fillRect(x0 + 36, midY + 32, 8, midH - 64);
        ctx.font = '500 32px "Plus Jakarta Sans", sans-serif'; ctx.fillStyle = subCol;
        const subStartY = midY + Math.max(32, (midH - subLines.length * (32 * 1.42)) / 2);
        subLines.forEach((ln, idx) => ctx.fillText(ln, x0 + 68, subStartY + idx * (32 * 1.42)));

        ctx.fillStyle = '#121214'; ctx.fillRect(rightX + 6, midY + 6, rightW, midH);
        ctx.fillStyle = accentBg; ctx.fillRect(rightX, midY, rightW, midH);
        ctx.strokeStyle = '#121214'; ctx.lineWidth = 2; ctx.strokeRect(rightX, midY, rightW, midH);
        ctx.save();
        ctx.globalAlpha = 0.85;
        ctx.font = '800 15px "JetBrains Mono", monospace'; ctx.fillStyle = accentFg;
        ctx.fillText('TOPIK UTAMA', rightX + 32, midY + 28);
        ctx.restore();
        ctx.font = '800 30px "Syne", sans-serif'; ctx.fillStyle = accentFg;
        const metaStartY = midY + Math.max(66, (midH - metaLines.length * 33) / 2);
        metaLines.forEach((ln, idx) => ctx.fillText(ln, rightX + 32, metaStartY + idx * 33));
        ctx.strokeStyle = accentFg; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(rightX + 32, midY + midH - 62); ctx.lineTo(rightX + rightW - 32, midY + midH - 62); ctx.stroke();
        ctx.font = '800 16px "JetBrains Mono", monospace'; ctx.fillStyle = accentFg;
        ctx.fillText('4:5 IG', rightX + 32, midY + midH - 44);
        ctx.textAlign = 'right'; ctx.fillText('1080PX', rightX + rightW - 32, midY + midH - 44);
        ctx.textAlign = 'left';

        // Bottom Swipe Action Strip
        const barY = midY + midH + 24;
        ctx.fillStyle = accentBg; ctx.fillRect(x0 + 6, barY + 6, innerW, barH);
        ctx.fillStyle = isDark ? '#0D0D0F' : '#121214'; ctx.fillRect(x0, barY, innerW, barH);
        ctx.strokeStyle = borderCol; ctx.lineWidth = 2; ctx.strokeRect(x0, barY, innerW, barH);
        ctx.font = '700 21px "JetBrains Mono", monospace'; ctx.fillStyle = '#F7F6F2'; ctx.textBaseline = 'middle';
        ctx.fillText(el.ctaCue, x0 + 34, barY + barH / 2);
        const arrW = ctx.measureText('>>>').width + 36;
        ctx.fillStyle = accentBg; ctx.fillRect(x0 + innerW - 34 - arrW, barY + 19, arrW, 44);
        ctx.fillStyle = accentFg; ctx.textAlign = 'center';
        ctx.font = '800 21px "JetBrains Mono", monospace';
        ctx.fillText('>>>', x0 + innerW - 34 - arrW / 2, barY + barH / 2);
        ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      } else if (st === 'minimal-poster') {
        const pad = 64;
        const innerW = rw - pad * 2;
        const x0 = rx + pad;
        const topY = ry + pad;
        const botY = ry + rh - pad;

        // Oversized 01 Watermark
        ctx.save();
        ctx.globalAlpha = 0.05;
        ctx.font = '800 420px "Syne", sans-serif'; ctx.fillStyle = fg; ctx.textAlign = 'right';
        ctx.fillText('01', rx + rw - 24, ry + 80);
        ctx.restore();

        // Top Meta Row + Divider
        ctx.fillStyle = accentBg; ctx.fillRect(x0, topY + 4, 14, 14);
        ctx.font = '700 19px "JetBrains Mono", monospace';
        ctx.fillStyle = isDark ? '#C8F135' : '#FF4D2D';
        ctx.fillText(el.meta, x0 + 26, topY);
        ctx.fillStyle = fg; ctx.textAlign = 'right'; ctx.fillText('+ + +', x0 + innerW, topY);
        ctx.textAlign = 'left';
        ctx.fillStyle = borderCol; ctx.fillRect(x0, topY + 48, innerW, 2);

        // Bottom Divider + Footer
        const footTop = botY - 82;
        ctx.fillStyle = borderCol; ctx.fillRect(x0, footTop, innerW, 2);
        const footBtnY = footTop + 34;
        drawHookPill(el.badge, x0, footBtnY, 28, 12, 20, 4);
        const ctaLabel = `${el.ctaCue} >>>`;
        ctx.font = '800 20px "JetBrains Mono", monospace';
        const ctaW = ctx.measureText(ctaLabel).width + 48;
        const ctaH = 48;
        ctx.fillStyle = '#121214'; ctx.fillRect(x0 + innerW - ctaW + 4, footBtnY + 4, ctaW, ctaH);
        ctx.fillStyle = accentBg; ctx.fillRect(x0 + innerW - ctaW, footBtnY, ctaW, ctaH);
        ctx.strokeStyle = '#121214'; ctx.lineWidth = 2; ctx.strokeRect(x0 + innerW - ctaW, footBtnY, ctaW, ctaH);
        ctx.fillStyle = accentFg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(ctaLabel, x0 + innerW - ctaW / 2, footBtnY + ctaH / 2);
        ctx.textAlign = 'left'; ctx.textBaseline = 'top';

        // Center Hero Vertically
        const mpFz = fz + 16;
        ctx.font = `800 ${mpFz}px "Syne", sans-serif`;
        const hLines = wrapCanvasLines(ctx, el.headline, innerW);
        const accLines = el.accentHeadline ? wrapCanvasLines(ctx, el.accentHeadline, innerW) : [];
        ctx.font = '500 36px "Plus Jakarta Sans", sans-serif';
        const subLines = wrapCanvasLines(ctx, el.subhook, Math.min(innerW, 880));
        const heroH = hLines.length * (mpFz * 0.96) + (accLines.length ? 12 + accLines.length * mpFz + 16 : 0) + 36 + subLines.length * (36 * 1.48);
        const availTop = topY + 50;
        let cy = availTop + Math.max(24, (footTop - availTop - heroH) / 2);

        ctx.font = `800 ${mpFz}px "Syne", sans-serif`; ctx.fillStyle = fg;
        hLines.forEach(ln => { ctx.fillText(ln, x0, cy); cy += mpFz * 0.96; });
        if (accLines.length) {
          cy += 12;
          ctx.fillStyle = isDark ? '#C8F135' : '#FF4D2D';
          let maxW = 0;
          accLines.forEach(ln => {
            maxW = Math.max(maxW, ctx.measureText(ln).width);
            ctx.fillText(ln, x0, cy);
            cy += mpFz;
          });
          ctx.fillStyle = accentBg; ctx.fillRect(x0, cy + 2, Math.min(innerW, maxW), 8);
          cy += 16;
        }
        cy += 36;
        ctx.font = '500 36px "Plus Jakarta Sans", sans-serif'; ctx.fillStyle = subCol;
        subLines.forEach(ln => { ctx.fillText(ln, x0, cy); cy += 36 * 1.48; });
      } else {
        // editorial-split (Default High-Impact Full-Screen Editorial)
        const pad = 64;
        const innerW = rw - pad * 2;
        const x0 = rx + pad;
        const topY = ry + pad;
        const botY = ry + rh - pad;

        // Top Masthead
        drawHookPill(el.badge, x0, topY, 24, 10, 20, 4);
        ctx.font = '700 17px "JetBrains Mono", monospace';
        const metaW = ctx.measureText(el.meta).width + 28;
        ctx.fillStyle = isDark ? '#1C1C20' : '#EAE5D9'; ctx.fillRect(x0 + innerW - metaW, topY + 4, metaW, 34);
        ctx.strokeStyle = borderCol; ctx.lineWidth = 1.5; ctx.strokeRect(x0 + innerW - metaW, topY + 4, metaW, 34);
        ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(el.meta, x0 + innerW - metaW / 2, topY + 21);
        ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        ctx.fillStyle = borderCol; ctx.fillRect(x0, topY + 68, innerW, 2);

        // Bottom Swipe Bar
        const barH = 84;
        const barY = botY - barH;
        ctx.fillStyle = accentBg; ctx.fillRect(x0 + 6, barY + 6, innerW, barH);
        ctx.fillStyle = isDark ? '#0D0D0F' : '#121214'; ctx.fillRect(x0, barY, innerW, barH);
        ctx.strokeStyle = borderCol; ctx.lineWidth = 2; ctx.strokeRect(x0, barY, innerW, barH);
        ctx.font = '700 21px "JetBrains Mono", monospace'; ctx.fillStyle = '#F7F6F2'; ctx.textBaseline = 'middle';
        ctx.fillText(el.ctaCue, x0 + 32, barY + barH / 2);
        const arrW = ctx.measureText('>>>').width + 36;
        ctx.fillStyle = accentBg; ctx.fillRect(x0 + innerW - 32 - arrW, barY + 19, arrW, 46);
        ctx.fillStyle = accentFg; ctx.textAlign = 'center';
        ctx.font = '800 22px "JetBrains Mono", monospace';
        ctx.fillText('>>>', x0 + innerW - 32 - arrW / 2, barY + barH / 2);
        ctx.textAlign = 'left'; ctx.textBaseline = 'top';

        // Center Hero Stage Vertically
        const edFz = fz + 12;
        const accFz = fz + 10;
        ctx.font = `800 ${edFz}px "Syne", sans-serif`;
        const hLines = wrapCanvasLines(ctx, el.headline, innerW);
        ctx.font = `800 ${accFz}px "Syne", sans-serif`;
        const accLines = el.accentHeadline ? wrapCanvasLines(ctx, el.accentHeadline, innerW - 48) : [];
        const accH = accLines.length ? 20 + accLines.length * (accFz * 1.02) : 0;
        ctx.font = '500 34px "Plus Jakarta Sans", sans-serif';
        const subLines = wrapCanvasLines(ctx, el.subhook, innerW - 68);
        const subH = 60 + subLines.length * (34 * 1.45);
        const stageH = hLines.length * (edFz * 0.98) + (accH ? 16 + accH : 0) + 34 + subH;
        const availTop = topY + 70;
        let cy = availTop + Math.max(24, (barY - availTop - stageH) / 2);

        ctx.font = `800 ${edFz}px "Syne", sans-serif`; ctx.fillStyle = fg;
        hLines.forEach(ln => { ctx.fillText(ln, x0, cy); cy += edFz * 0.98; });
        if (accLines.length) {
          cy += 16;
          ctx.font = `800 ${accFz}px "Syne", sans-serif`;
          const aw = Math.min(innerW, Math.max(...accLines.map(ln => ctx.measureText(ln).width)) + 48);
          ctx.save();
          ctx.translate(x0 + aw / 2, cy + accH / 2);
          ctx.rotate((-1.2 * Math.PI) / 180);
          ctx.translate(-aw / 2, -accH / 2);
          ctx.fillStyle = '#121214'; ctx.fillRect(6, 6, aw, accH);
          ctx.fillStyle = accentBg; ctx.fillRect(0, 0, aw, accH);
          ctx.strokeStyle = '#121214'; ctx.lineWidth = 2; ctx.strokeRect(0, 0, aw, accH);
          ctx.fillStyle = accentFg;
          accLines.forEach((ln, idx) => ctx.fillText(ln, 24, 10 + idx * (accFz * 1.02)));
          ctx.restore();
          cy += accH;
        }
        cy += 34;

        // Architectural Subhook Card
        ctx.fillStyle = cardBg; ctx.fillRect(x0, cy, innerW, subH);
        ctx.strokeStyle = borderCol; ctx.lineWidth = 1.5; ctx.strokeRect(x0, cy, innerW, subH);
        ctx.fillStyle = accentBg; ctx.fillRect(x0, cy, 8, subH);
        ctx.font = '500 34px "Plus Jakarta Sans", sans-serif'; ctx.fillStyle = subCol;
        subLines.forEach((ln, idx) => ctx.fillText(ln, x0 + 34, cy + 30 + idx * (34 * 1.45)));
      }
    } else if (el.type === 'cta') {
      const ctaCol = getCtaColors(el, slide);
      const metaRows = getCtaRows(el).map(r => ({ k: r.label, v: r.value }));
      ctx.font = '800 64px "Syne", sans-serif';
      const titleLines = wrapCanvasLines(ctx, el.gameTitle, rw - 96);
      const titleH = titleLines.length * 68;
      ctx.font = '700 24px "JetBrains Mono", monospace';
      const btnH = 82;
      const midStart = ry + 48 + titleH + 28;
      const midH = metaRows.length ? 44 + metaRows.length * 38 : 0;
      const btnY = midStart + (midH ? midH + 28 : 0);
      const cardH = (btnY + btnH + 48) - ry;

      ctx.fillStyle = ctaCol.shadowColor; ctx.fillRect(rx + 8, ry + 8, rw, cardH);
      ctx.fillStyle = ctaCol.cardBg; ctx.fillRect(rx, ry, rw, cardH);
      ctx.strokeStyle = ctaCol.borderColor; ctx.lineWidth = 2; ctx.strokeRect(rx, ry, rw, cardH);

      ctx.fillStyle = ctaCol.textColor; ctx.font = '800 64px "Syne", sans-serif';
      if ('letterSpacing' in ctx) ctx.letterSpacing = '-0.03em';
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      titleLines.forEach((l, i) => ctx.fillText(l, rx + 48, ry + 48 + i * 68));
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

      if (metaRows.length) {
        ctx.strokeStyle = ctaCol.borderColor; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(rx + 48, midStart); ctx.lineTo(rx + rw - 48, midStart); ctx.stroke();
        ctx.font = '700 24px "JetBrains Mono", monospace';
        metaRows.forEach((row, i) => {
          const my = midStart + 22 + i * 38;
          ctx.textAlign = 'left';
          ctx.fillStyle = ctaCol.labelColor;
          ctx.fillText(row.k, rx + 48, my);
          const kw = ctx.measureText(row.k ? row.k + ' ' : '').width;
          ctx.fillStyle = ctaCol.textColor;
          ctx.fillText(String(row.v || ''), rx + 48 + kw, my);
        });
        ctx.beginPath(); ctx.moveTo(rx + 48, midStart + midH); ctx.lineTo(rx + rw - 48, midStart + midH); ctx.stroke();
      }

      ctx.fillStyle = ctaCol.shadowColor; ctx.fillRect(rx + 52, btnY + 4, rw - 96, btnH);
      ctx.fillStyle = ctaCol.btnBg; ctx.fillRect(rx + 48, btnY, rw - 96, btnH);
      ctx.strokeStyle = ctaCol.borderColor; ctx.lineWidth = 2; ctx.strokeRect(rx + 48, btnY, rw - 96, btnH);
      ctx.fillStyle = ctaCol.btnText; ctx.font = '700 28px "JetBrains Mono", monospace';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(`→ ${el.ctaText}`, rx + rw / 2, btnY + btnH / 2);
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      drawnH = cardH;
    }
    ctx.restore();
    if (isFlowCol && el.type !== 'callout') {
      flowCursorY = Math.max(flowCursorY, ry + drawnH + (Number(cfg.gap) || 24));
    }
  }

  return new Promise(res => canvas.toBlob(res, 'image/png', 1.0));
}

async function exportZip() {
  if (state.isExporting || typeof JSZip === 'undefined') return;
  state.isExporting = true;
  render();
  try {
    const zip = new JSZip();
    for (let i = 0; i < state.slides.length; i++) {
      const blob = await renderSlideToPngBlob(state.slides[i], i, state.slides.length);
      const num = String(i + 1).padStart(2, '0');
      const slug = state.slides[i].name.replace(/^\d+-/, '').toLowerCase().replace(/[^a-z0-9-_]/g, '-');
      zip.file(`${num}-${slug || 'slide'}.png`, blob);
    }
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(zipBlob);
    a.download = `${state.title.toLowerCase().replace(/[^a-z0-9-_]+/g, '-') || 'pixeldeck'}.zip`;
    a.click();
  } finally {
    state.isExporting = false;
    render();
  }
}

// =========================================================================
// 10. WORKSPACE UI RENDERER (TOP BAR + LEFT 280PX + CENTER STRIP + RIGHT 300PX)
// =========================================================================

function setZoomAnchored(nextZoom) {
  const strip = document.getElementById('pd-center-strip');
  const clamped = Math.max(0.22, Math.min(1.0, +nextZoom.toFixed(2)));
  const ratio = clamped / state.zoom;
  state.zoom = clamped;
  if (strip) {
    const prevCenterX = strip.scrollLeft + strip.clientWidth / 2;
    const prevCenterY = strip.scrollTop + strip.clientHeight / 2;
    renderCenterStripOnly();
    strip.scrollLeft = Math.max(0, prevCenterX * ratio - strip.clientWidth / 2);
    strip.scrollTop = Math.max(0, prevCenterY * ratio - strip.clientHeight / 2);
  } else {
    renderCenterStripOnly();
  }
}

function renderSlideOnly(slideId) {
  const card = document.querySelector(`[data-slide-card="${slideId}"]`);
  const idx = state.slides.findIndex(s => s.id === slideId);
  if (!card || idx < 0) {
    renderCenterStripOnly();
    return;
  }
  card.outerHTML = renderSlideCardHTML(state.slides[idx], idx, state.slides.length);
  scheduleTempDraftSave();
}

function renderCenterStripHTML() {
  if (isMobileViewport()) {
    const idx = getSelectedSlideIndex();
    return renderSlideCardHTML(state.slides[idx], idx, state.slides.length);
  }
  return state.slides.map((s, i) => renderSlideCardHTML(s, i, state.slides.length)).join('');
}

function renderCenterStripOnly() {
  const strip = document.getElementById('pd-center-strip');
  if (!strip) { render(); return; }
  const sl = strip.scrollLeft;
  const st = strip.scrollTop;
  strip.innerHTML = renderCenterStripHTML();
  strip.scrollLeft = sl;
  strip.scrollTop = st;
  const zl = document.getElementById('pd-zoom-label');
  if (zl) zl.textContent = `${Math.round(state.zoom * 100)}%`;
}

function renderRightInspectorHTML(slide, slideIdx, el) {
  if (!el) {
    const cfg = slide.layoutConfig || { mode: 'flex-col', gap: 28, align: 'flex-start', justify: 'flex-start' };
    return `
      <div class="pd-section">
        <div class="pd-section-title"><span>SLIDE ${String(slideIdx + 1).padStart(2, '0')} • WADAH LAYOUT</span></div>
        <div>
          <label class="pd-field-label">Nama Slide (Filename)</label>
          <input class="pd-input" style="font-family:var(--font-mono);" value="${escapeHtml(slide.name)}" oninput="updateSlideProp('name', this.value, true)" />
        </div>
        <div>
          <label class="pd-field-label">Mode Wadah (Flex / Grid)</label>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;">
            <button class="pd-btn ${cfg.mode === 'flex-col' ? 'pd-btn-active' : ''}" style="font-size:9px;padding:6px 2px;" onclick="updateSlideLayout('mode', 'flex-col')">FLEX KOLOM</button>
            <button class="pd-btn ${cfg.mode === 'flex-row' ? 'pd-btn-active' : ''}" style="font-size:9px;padding:6px 2px;" onclick="updateSlideLayout('mode', 'flex-row')">FLEX BARIS</button>
            <button class="pd-btn ${cfg.mode === 'grid-2' ? 'pd-btn-active' : ''}" style="font-size:9px;padding:6px 2px;" onclick="updateSlideLayout('mode', 'grid-2')">GRID 2 KOL</button>
          </div>
        </div>
        <div>
          <label class="pd-field-label">Jarak Antar Item (Gap): ${cfg.gap}px</label>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;">
            ${[16, 24, 32, 48].map(g => `<button class="pd-btn ${cfg.gap === g ? 'pd-btn-active' : ''}" style="font-size:10px;padding:4px 0;" onclick="updateSlideLayout('gap', ${g})">${g}</button>`).join('')}
          </div>
        </div>
        <div>
          <label class="pd-field-label">Padding Kiri/Kanan Frame: ${cfg.padX || OUTER_PAD}px</label>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;">
            ${[40, 64, 80, 96].map(p => `<button class="pd-btn ${(cfg.padX || OUTER_PAD) === p ? 'pd-btn-active' : ''}" style="font-size:10px;padding:4px 0;" onclick="updateSlideLayout('padX', ${p})">${p}</button>`).join('')}
          </div>
        </div>
        <div>
          <label class="pd-field-label">Matriks Perataan Figma (X & Y)</label>
          <div class="pd-figma-matrix">
            ${['flex-start', 'center', 'flex-end'].map(jy =>
              ['flex-start', 'center', 'flex-end'].map(ax => {
                const act = cfg.align === ax && cfg.justify === jy;
                return `<button type="button" class="pd-figma-dot ${act ? 'is-active' : ''}" title="X:${ax} Y:${jy}" onclick="setSlideAlignXY('${ax}', '${jy}')"></button>`;
              }).join('')
            ).join('')}
          </div>
          <button class="pd-btn ${cfg.justify === 'space-between' ? 'pd-btn-active' : ''}" style="width:100%;margin-top:6px;font-size:10px;padding:5px 0;" onclick="updateSlideLayout('justify', '${cfg.justify === 'space-between' ? 'flex-start' : 'space-between'}')">AUTO SPACE (PENUH VERTIKAL)</button>
        </div>
        <div>
          <label class="pd-field-label">Tema Latar</label>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
            <button class="pd-btn ${slide.theme === 'dark' ? 'pd-btn-active' : ''}" onclick="updateSlideProp('theme', 'dark')">OBSIDIAN #121214</button>
            <button class="pd-btn ${slide.theme === 'paper' ? 'pd-btn-active' : ''}" onclick="updateSlideProp('theme', 'paper')">PAPER #F2EFE9</button>
          </div>
        </div>
        <button class="pd-btn" style="width:100%;border-color:#C8F135;color:#C8F135;" onclick="state.showPaletteModal=true;render();">🎨 PALETTE SEMUA SLIDE</button>
        ${slide.role === 'step' ? `
          <div>
            <label class="pd-field-label">Step Number</label>
            <input type="number" min="1" class="pd-input" value="${slide.stepNumber || 1}" oninput="updateSlideProp('stepNumber', Math.max(1, Number(this.value)||1), true)" />
          </div>
        ` : ''}
        ${slide.panoramic ? `
          <div>
            <label class="pd-field-label">Peta Panorama (Auto-Slice 3 Slide)</label>
            <select class="pd-input" onchange="updateSlideProp('panoramicAssetId', this.value)">
              ${state.assets.map(a => `<option value="${a.id}" ${slide.panoramic.assetId === a.id ? 'selected' : ''}>${escapeHtml(a.name)} (${a.width}×${a.height})</option>`).join('')}
            </select>
          </div>
        ` : ''}
        <div style="display:flex;gap:6px;margin-top:6px;">
          <button class="pd-btn" style="flex:1;" onclick="duplicateSlide('${slide.id}')">DUPLIKAT</button>
          <button class="pd-btn pd-btn-danger" ${state.slides.length <= 1 ? 'disabled' : ''} onclick="deleteSlide('${slide.id}')">HAPUS</button>
        </div>
      </div>
    `;
  }

  let specific = '';
  if (el.type === 'text') {
    const words = el.content.trim().split(/\s+/).filter(Boolean).length;
    const minSz = el.variant === 'body' ? 32 : 18;
    specific = `
      <div>
        <div style="display:flex;justify-content:space-between;">
          <label class="pd-field-label">Konten Teks</label>
          <span id="insp-word-badge" style="font-family:var(--font-mono);font-size:10px;color:${words > MAX_TEXT_WORDS ? '#F4D06F' : '#C8F135'};">${words}/${MAX_TEXT_WORDS} KATA</span>
        </div>
        <textarea rows="4" class="pd-input" oninput="updateElementProp('${el.id}', 'content', this.value, true)">${escapeHtml(el.content)}</textarea>
      </div>
      <div>
        <label class="pd-field-label">Tipografi</label>
        <select class="pd-input" onchange="updateElementProp('${el.id}', 'variant', this.value)">
          <option value="display" ${el.variant === 'display' ? 'selected' : ''}>Syne Display</option>
          <option value="body" ${el.variant === 'body' ? 'selected' : ''}>Plus Jakarta Sans Body</option>
          <option value="mono" ${el.variant === 'mono' ? 'selected' : ''}>JetBrains Mono</option>
        </select>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
        <div>
          <label class="pd-field-label">Font Size (px)</label>
          <input type="number" min="${minSz}" max="140" class="pd-input" value="${el.fontSize}" oninput="updateElementProp('${el.id}', 'fontSize', Math.max(${minSz}, Number(this.value)||${minSz}), true)" />
        </div>
        <div>
          <label class="pd-field-label">Lebar (px)</label>
          <input type="number" min="200" max="1000" class="pd-input" value="${el.width}" oninput="updateElementProp('${el.id}', 'width', Number(this.value)||400, true)" />
        </div>
      </div>
      <div>
        <label class="pd-field-label">Warna Teks</label>
        <div style="display:flex;gap:6px;">
          ${['#F7F6F2', '#121214', '#C8F135', '#FF4D2D', '#F4D06F'].map(c => `<button onclick="updateElementProp('${el.id}', 'color', '${c}')" style="width:28px;height:28px;background:${c};border:${el.color === c ? '2px solid #C8F135' : '1.5px solid #2E2E34'};cursor:pointer;"></button>`).join('')}
        </div>
      </div>
    `;
  } else if (el.type === 'pixelart') {
    specific = `
      <div>
        <label class="pd-field-label">Aset Pixel Art</label>
        <select class="pd-input" onchange="updateElementProp('${el.id}', 'assetId', this.value)">
          ${state.assets.map(a => `<option value="${a.id}" ${el.assetId === a.id ? 'selected' : ''}>${escapeHtml(a.name)}</option>`).join('')}
        </select>
      </div>
      <div>
        <label class="pd-field-label">Integer Scale Lock</label>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;">
          ${[1, 2, 4, 8].map(sc => `<button class="pd-btn ${el.scale === sc ? 'pd-btn-active' : ''}" onclick="updateElementProp('${el.id}', 'scale', ${sc})">${sc}×</button>`).join('')}
        </div>
      </div>
      <button class="pd-btn" onclick="openCropper('${el.assetId}', '${el.id}')">✂ SPRITE SHEET CROPPER</button>
      <label style="display:flex;align-items:center;gap:8px;font-size:12px;cursor:pointer;">
        <input type="checkbox" ${el.showPixelGrid ? 'checked' : ''} onchange="updateElementProp('${el.id}', 'showPixelGrid', this.checked)" /> Pixel Grid Overlay
      </label>
      <label style="display:flex;align-items:center;gap:8px;font-size:12px;cursor:pointer;">
        <input type="checkbox" ${el.borderFrame ? 'checked' : ''} onchange="updateElementProp('${el.id}', 'borderFrame', this.checked)" /> Sharp Frame + Shadow
      </label>
      <div>
        <label class="pd-field-label">Label Keterangan</label>
        <input class="pd-input" style="font-family:var(--font-mono);" value="${escapeHtml(el.label || '')}" oninput="updateElementProp('${el.id}', 'label', this.value, true)" />
      </div>
    `;
  } else if (el.type === 'code') {
    const lim = analyzeCodeLimits(el.code);
    const lines = el.code.split('\n');
    specific = `
      <div>
        <label class="pd-field-label">Window Header Filename</label>
        <input class="pd-input" style="font-family:var(--font-mono);" value="${escapeHtml(el.filename)}" oninput="updateElementProp('${el.id}', 'filename', this.value, true)" />
      </div>
      <div>
        <label class="pd-field-label">Bahasa Game Dev</label>
        <select class="pd-input" style="font-family:var(--font-mono);" onchange="updateElementProp('${el.id}', 'language', this.value)">
          ${Object.keys(LANG_LABELS).map(lk => `<option value="${lk}" ${el.language === lk ? 'selected' : ''}>${LANG_LABELS[lk]}</option>`).join('')}
        </select>
      </div>
      <div>
        <div style="display:flex;justify-content:space-between;">
          <label class="pd-field-label">Isi Kode</label>
          <span id="insp-code-badge" style="font-family:var(--font-mono);font-size:10px;color:${lim.exceedsLines || lim.exceedsChars ? '#F4D06F' : '#C8F135'};">${lim.lineCount}/14L • ${lim.maxLineLength}/48C</span>
        </div>
        <textarea rows="8" class="pd-input code-no-ligatures" style="font-size:11px;white-space:pre;" onkeydown="handleCodeKeydown(event, '${el.id}')" oninput="updateElementProp('${el.id}', 'code', this.value, true)">${escapeHtml(el.code)}</textarea>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
        <div>
          <label class="pd-field-label">Font Size (≥22px)</label>
          <input type="number" min="${MIN_CODE_FONT}" max="36" class="pd-input" value="${el.fontSize}" oninput="updateElementProp('${el.id}', 'fontSize', Math.max(${MIN_CODE_FONT}, Number(this.value)||24), true)" />
        </div>
        <div>
          <label class="pd-field-label">Lebar (px)</label>
          <input type="number" min="500" max="980" class="pd-input" value="${el.width}" oninput="updateElementProp('${el.id}', 'width', Number(this.value)||952, true)" />
        </div>
      </div>
      <label style="display:flex;align-items:center;gap:8px;font-size:12px;cursor:pointer;">
        <input type="checkbox" ${el.showLineNumbers ? 'checked' : ''} onchange="updateElementProp('${el.id}', 'showLineNumbers', this.checked)" /> Tampilkan Nomor Baris
      </label>
      <div>
        <label class="pd-field-label">Line Focus / Dimming (Maks 3)</label>
        <div id="insp-line-pills" style="display:flex;flex-wrap:wrap;gap:4px;">
          ${lines.map((_, i) => {
            const ln = i + 1;
            const act = (el.focusedLines || []).includes(ln);
            return `<button type="button" class="pd-btn ${act ? 'pd-btn-active' : ''}" style="padding:3px 7px;font-size:10px;" onclick="toggleFocusLine('${el.id}', ${ln})">L${String(ln).padStart(2, '0')}</button>`;
          }).join('')}
        </div>
      </div>
    `;
  } else if (el.type === 'sticker') {
    specific = `
      <div>
        <label class="pd-field-label">Teks Stiker</label>
        <input class="pd-input" style="font-family:var(--font-mono);" value="${escapeHtml(el.text)}" oninput="updateElementProp('${el.id}', 'text', this.value, true)" />
      </div>
      <div>
        <label class="pd-field-label">Rotasi (deg)</label>
        <input type="number" class="pd-input" value="${el.rotation}" oninput="updateElementProp('${el.id}', 'rotation', Number(this.value)||0, true)" />
      </div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;">
        <button class="pd-btn" style="background:#FF4D2D;color:#F7F6F2;font-size:9px;" onclick="updateElementProp('${el.id}','bgColor','#FF4D2D');updateElementProp('${el.id}','textColor','#F7F6F2')">VERMILION</button>
        <button class="pd-btn" style="background:#C8F135;color:#121214;font-size:9px;" onclick="updateElementProp('${el.id}','bgColor','#C8F135');updateElementProp('${el.id}','textColor','#121214')">ACID LIME</button>
        <button class="pd-btn" style="background:#F2EFE9;color:#121214;font-size:9px;" onclick="updateElementProp('${el.id}','bgColor','#F2EFE9');updateElementProp('${el.id}','textColor','#121214')">PAPER</button>
      </div>
    `;
  } else if (el.type === 'callout') {
    const sx = el.startX !== undefined ? el.startX : el.x + 20;
    const sy = el.startY !== undefined ? el.startY : el.y + 20;
    specific = `
      <div>
        <label class="pd-field-label">Catatan Callout</label>
        <textarea rows="3" class="pd-input" oninput="updateElementProp('${el.id}', 'label', this.value, true)">${escapeHtml(el.label)}</textarea>
      </div>
      <div>
        <label class="pd-field-label">Arah Siku Garis (90°)</label>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;">
          <button class="pd-btn ${(el.elbowMode || 'vh') === 'vh' ? 'pd-btn-active' : ''}" onclick="updateElementProp('${el.id}', 'elbowMode', 'vh')">VERTIKAL → HORIZ</button>
          <button class="pd-btn ${el.elbowMode === 'hv' ? 'pd-btn-active' : ''}" onclick="updateElementProp('${el.id}', 'elbowMode', 'hv')">HORIZ → VERTIKAL</button>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
        <div><label class="pd-field-label">Pangkal X</label><input type="number" class="pd-input" value="${sx}" oninput="updateElementProp('${el.id}', 'startX', Number(this.value)||0, true)" /></div>
        <div><label class="pd-field-label">Pangkal Y</label><input type="number" class="pd-input" value="${sy}" oninput="updateElementProp('${el.id}', 'startY', Number(this.value)||0, true)" /></div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
        <div><label class="pd-field-label">Ujung Panah X</label><input type="number" class="pd-input" value="${el.targetX}" oninput="updateElementProp('${el.id}', 'targetX', Number(this.value)||0, true)" /></div>
        <div><label class="pd-field-label">Ujung Panah Y</label><input type="number" class="pd-input" value="${el.targetY}" oninput="updateElementProp('${el.id}', 'targetY', Number(this.value)||0, true)" /></div>
      </div>
      <div>
        <label class="pd-field-label">Warna Garis</label>
        <div style="display:flex;gap:6px;">
          ${['#C8F135', '#FF4D2D', '#F4D06F', '#F7F6F2'].map(c => `<button onclick="updateElementProp('${el.id}', 'color', '${c}')" style="width:28px;height:28px;background:${c};border:${el.color === c ? '2px solid #C8F135' : '1.5px solid #2E2E34'};cursor:pointer;"></button>`).join('')}
        </div>
      </div>
    `;
  } else if (el.type === 'swatch') {
    specific = `
      <div>
        <label class="pd-field-label">Judul Swatch</label>
        <input class="pd-input" style="font-family:var(--font-mono);" value="${escapeHtml(el.title)}" oninput="updateElementProp('${el.id}', 'title', this.value, true)" />
      </div>
      <div>
        <label class="pd-field-label">Ekstrak Ulang dari Aset</label>
        <select class="pd-input" onchange="const a=state.assets.find(x=>x.id===this.value);if(a){updateElementProp('${el.id}','colors',[...a.dominantColors])}">
          <option value="">Pilih Pixel Art...</option>
          ${state.assets.map(a => `<option value="${a.id}">${escapeHtml(a.name)}</option>`).join('')}
        </select>
      </div>
    `;
  } else if (el.type === 'hook') {
    specific = `
      <div>
        <label class="pd-field-label">Gaya Hook Modern</label>
        <div style="display:grid;grid-template-columns:1fr;gap:4px;">
          <button class="pd-btn ${(el.style || 'editorial-split') === 'editorial-split' ? 'pd-btn-active' : ''}" onclick="updateElementProp('${el.id}', 'style', 'editorial-split')">01. EDITORIAL SPLIT</button>
          <button class="pd-btn ${el.style === 'bento-hero' ? 'pd-btn-active' : ''}" onclick="updateElementProp('${el.id}', 'style', 'bento-hero')">02. BENTO HERO CARD</button>
          <button class="pd-btn ${el.style === 'minimal-poster' ? 'pd-btn-active' : ''}" onclick="updateElementProp('${el.id}', 'style', 'minimal-poster')">03. SWISS POSTER</button>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
        <div><label class="pd-field-label">Badge Pill</label><input class="pd-input" style="font-family:var(--font-mono);" value="${escapeHtml(el.badge)}" oninput="updateElementProp('${el.id}', 'badge', this.value, true)" /></div>
        <div><label class="pd-field-label">Metadata</label><input class="pd-input" style="font-family:var(--font-mono);" value="${escapeHtml(el.meta)}" oninput="updateElementProp('${el.id}', 'meta', this.value, true)" /></div>
      </div>
      <div><label class="pd-field-label">Headline Utama</label><input class="pd-input" value="${escapeHtml(el.headline)}" oninput="updateElementProp('${el.id}', 'headline', this.value, true)" /></div>
      <div><label class="pd-field-label">Highlight Aksen</label><input class="pd-input" value="${escapeHtml(el.accentHeadline || '')}" oninput="updateElementProp('${el.id}', 'accentHeadline', this.value, true)" /></div>
      <div><label class="pd-field-label">Subhook Penjelasan</label><textarea rows="3" class="pd-input" oninput="updateElementProp('${el.id}', 'subhook', this.value, true)">${escapeHtml(el.subhook)}</textarea></div>
      <div style="display:grid;grid-template-columns:1.4fr 1fr;gap:6px;">
        <div><label class="pd-field-label">Teks Swipe Cue</label><input class="pd-input" style="font-family:var(--font-mono);" value="${escapeHtml(el.ctaCue)}" oninput="updateElementProp('${el.id}', 'ctaCue', this.value, true)" /></div>
        <div><label class="pd-field-label">Font Size</label><input type="number" min="42" max="96" class="pd-input" value="${el.fontSize || 70}" oninput="updateElementProp('${el.id}', 'fontSize', Math.max(42, Number(this.value)||70), true)" /></div>
      </div>
    `;
  } else if (el.type === 'cta') {
    const ctaCol = getCtaColors(el, slide);
    const gLbl = el.genreLabel !== undefined ? el.genreLabel : 'GENRE:';
    const pLbl = el.platformLabel !== undefined ? el.platformLabel : 'PLATFORM:';
    const sLbl = el.statusLabel !== undefined ? el.statusLabel : 'STATUS:';
    specific = `
      <div><label class="pd-field-label">Judul Studio / CTA</label><input class="pd-input" value="${escapeHtml(el.gameTitle)}" oninput="updateElementProp('${el.id}', 'gameTitle', this.value, true)" /></div>
      <div style="display:grid;grid-template-columns:0.9fr 1.3fr;gap:6px;">
        <div><label class="pd-field-label">Label Baris 1</label><input class="pd-input" style="font-family:var(--font-mono);" value="${escapeHtml(gLbl)}" oninput="updateElementProp('${el.id}', 'genreLabel', this.value, true)" /></div>
        <div><label class="pd-field-label">Isi Baris 1</label><input class="pd-input" value="${escapeHtml(el.genre)}" oninput="updateElementProp('${el.id}', 'genre', this.value, true)" /></div>
      </div>
      <div style="display:grid;grid-template-columns:0.9fr 1.3fr;gap:6px;">
        <div><label class="pd-field-label">Label Baris 2</label><input class="pd-input" style="font-family:var(--font-mono);" value="${escapeHtml(pLbl)}" oninput="updateElementProp('${el.id}', 'platformLabel', this.value, true)" /></div>
        <div><label class="pd-field-label">Isi Baris 2</label><input class="pd-input" value="${escapeHtml(el.platform)}" oninput="updateElementProp('${el.id}', 'platform', this.value, true)" /></div>
      </div>
      <div style="display:grid;grid-template-columns:0.9fr 1.3fr;gap:6px;">
        <div><label class="pd-field-label">Label Baris 3</label><input class="pd-input" style="font-family:var(--font-mono);" value="${escapeHtml(sLbl)}" oninput="updateElementProp('${el.id}', 'statusLabel', this.value, true)" /></div>
        <div><label class="pd-field-label">Isi Baris 3</label><input class="pd-input" value="${escapeHtml(el.releaseStatus)}" oninput="updateElementProp('${el.id}', 'releaseStatus', this.value, true)" /></div>
      </div>
      <div><label class="pd-field-label">Teks Tombol CTA</label><input class="pd-input" value="${escapeHtml(el.ctaText)}" oninput="updateElementProp('${el.id}', 'ctaText', this.value, true)" /></div>
      <div>
        <label class="pd-field-label">Warna Card CTA (Dinamis)</label>
        <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:6px;">
          <label style="display:flex;flex-direction:column;align-items:center;gap:2px;font-size:9px;font-family:var(--font-mono);color:#7A7A85;">CARD<input type="color" value="${escapeHtml(ctaCol.cardBg)}" oninput="updateElementProp('${el.id}', 'cardBg', this.value, true)" style="width:100%;height:26px;padding:0;border:1px solid #2E2E34;background:none;" /></label>
          <label style="display:flex;flex-direction:column;align-items:center;gap:2px;font-size:9px;font-family:var(--font-mono);color:#7A7A85;">TEKS<input type="color" value="${escapeHtml(ctaCol.textColor)}" oninput="updateElementProp('${el.id}', 'textColor', this.value, true)" style="width:100%;height:26px;padding:0;border:1px solid #2E2E34;background:none;" /></label>
          <label style="display:flex;flex-direction:column;align-items:center;gap:2px;font-size:9px;font-family:var(--font-mono);color:#7A7A85;">LABEL<input type="color" value="${escapeHtml(ctaCol.labelColor)}" oninput="updateElementProp('${el.id}', 'labelColor', this.value, true)" style="width:100%;height:26px;padding:0;border:1px solid #2E2E34;background:none;" /></label>
          <label style="display:flex;flex-direction:column;align-items:center;gap:2px;font-size:9px;font-family:var(--font-mono);color:#7A7A85;">BTN<input type="color" value="${escapeHtml(ctaCol.btnBg)}" oninput="updateElementProp('${el.id}', 'btnBg', this.value, true)" style="width:100%;height:26px;padding:0;border:1px solid #2E2E34;background:none;" /></label>
          <label style="display:flex;flex-direction:column;align-items:center;gap:2px;font-size:9px;font-family:var(--font-mono);color:#7A7A85;">BTN TXT<input type="color" value="${escapeHtml(ctaCol.btnText)}" oninput="updateElementProp('${el.id}', 'btnText', this.value, true)" style="width:100%;height:26px;padding:0;border:1px solid #2E2E34;background:none;" /></label>
        </div>
        <button type="button" class="pd-btn" style="width:100%;font-size:10px;padding:5px;" onclick="['cardBg','textColor','borderColor','labelColor','btnBg','btnText'].forEach(k=>delete getSelectedElement()[k]);render();">IKUTI PALETTE SLIDE</button>
      </div>
    `;
  }

  return `
    <div class="pd-section">
      <div class="pd-section-title">
        <span>INSPECTOR: ${el.type.toUpperCase()}</span>
        <button class="pd-btn" style="padding:3px 7px;font-size:10px;" onclick="selectSlide('${slide.id}', null)">← SLIDE</button>
      </div>
      <div style="display:flex;gap:6px;">
        <button class="pd-btn" style="flex:1;" onclick="duplicateElement('${el.id}')">DUPLIKAT</button>
        <button class="pd-btn pd-btn-danger" style="flex:1;" onclick="deleteElement('${el.id}')">HAPUS</button>
      </div>
      ${el.type === 'callout' ? `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
          <div>
            <label class="pd-field-label">Pos X</label>
            <div style="display:flex;gap:2px;">
              <button class="pd-btn" style="padding:4px 6px;" onclick="nudgeElement('${el.id}', -16, 0)">-</button>
              <input type="number" class="pd-input" value="${el.x}" oninput="updateElementProp('${el.id}', 'x', Number(this.value)||0, true)" />
              <button class="pd-btn" style="padding:4px 6px;" onclick="nudgeElement('${el.id}', 16, 0)">+</button>
            </div>
          </div>
          <div>
            <label class="pd-field-label">Pos Y</label>
            <div style="display:flex;gap:2px;">
              <button class="pd-btn" style="padding:4px 6px;" onclick="nudgeElement('${el.id}', 0, -16)">-</button>
              <input type="number" class="pd-input" value="${el.y}" oninput="updateElementProp('${el.id}', 'y', Number(this.value)||0, true)" />
              <button class="pd-btn" style="padding:4px 6px;" onclick="nudgeElement('${el.id}', 0, 16)">+</button>
            </div>
          </div>
        </div>
      ` : `
        <div>
          <label class="pd-field-label">Posisi di Wadah (Align Self)</label>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;">
            <button class="pd-btn ${(el.alignSelf || 'auto') === 'auto' || el.alignSelf === 'stretch' ? 'pd-btn-active' : ''}" style="padding:4px 0;font-size:9px;" onclick="updateElementProp('${el.id}', 'alignSelf', 'stretch')">PENUH</button>
            <button class="pd-btn ${el.alignSelf === 'flex-start' ? 'pd-btn-active' : ''}" style="padding:4px 0;font-size:9px;" onclick="updateElementProp('${el.id}', 'alignSelf', 'flex-start')">KIRI</button>
            <button class="pd-btn ${el.alignSelf === 'center' ? 'pd-btn-active' : ''}" style="padding:4px 0;font-size:9px;" onclick="updateElementProp('${el.id}', 'alignSelf', 'center')">TENGAH</button>
            <button class="pd-btn ${el.alignSelf === 'flex-end' ? 'pd-btn-active' : ''}" style="padding:4px 0;font-size:9px;" onclick="updateElementProp('${el.id}', 'alignSelf', 'flex-end')">KANAN</button>
          </div>
        </div>
        ${(slide.layoutConfig?.mode === 'grid-2') ? `
          <div>
            <label class="pd-field-label">Lebar Kolom Grid</label>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;">
              <button class="pd-btn ${el.colSpan === 1 ? 'pd-btn-active' : ''}" style="padding:5px 0;font-size:10px;" onclick="updateElementProp('${el.id}', 'colSpan', 1)">1 KOLOM (50%)</button>
              <button class="pd-btn ${(el.colSpan || 2) === 2 ? 'pd-btn-active' : ''}" style="padding:5px 0;font-size:10px;" onclick="updateElementProp('${el.id}', 'colSpan', 2)">2 KOLOM (100%)</button>
            </div>
          </div>
        ` : ''}
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;">
          <button class="pd-btn" style="padding:5px 0;font-size:10px;" onclick="moveElementOrder('${el.id}', -1)">↑ NAIK URUTAN</button>
          <button class="pd-btn" style="padding:5px 0;font-size:10px;" onclick="moveElementOrder('${el.id}', 1)">↓ TURUN URUTAN</button>
        </div>
      `}
      ${specific}
    </div>
  `;
}

function render() {
  const app = document.getElementById('app');
  if (!app) return;

  // Preserve camera scroll & panel scroll positions across re-renders
  const prevStrip = document.getElementById('pd-center-strip');
  const prevLeft = document.querySelector('.pd-left-panel');
  const prevRight = document.querySelector('.pd-right-panel');
  const stripSL = prevStrip ? prevStrip.scrollLeft : 0;
  const stripST = prevStrip ? prevStrip.scrollTop : 0;
  const leftST = prevLeft ? prevLeft.scrollTop : 0;
  const rightST = prevRight ? prevRight.scrollTop : 0;

  const slide = getSelectedSlide();
  const slideIdx = getSelectedSlideIndex();
  const el = getSelectedElement();
  const selPixel = el && el.type === 'pixelart' ? el : null;

  app.innerHTML = `
    <div class="pd-shell">
      <!-- TOP BAR (PRD §3.A) -->
      <header class="pd-topbar">
        <div class="pd-topbar-brand">
          <div style="display:flex;align-items:center;gap:8px;background:#0D0D0F;padding:4px 10px 4px 5px;border:1.5px solid #2E2E34;box-shadow:3px 3px 0px #C8F135;flex-shrink:0;">
            <svg width="22" height="22" viewBox="0 0 32 32" aria-hidden="true" style="display:block;flex-shrink:0;">
              <rect width="32" height="32" fill="#121214" />
              <rect x="1" y="1" width="30" height="30" fill="none" stroke="#C8F135" stroke-width="2" />
              <path d="M6 8h6.5a4.5 4.5 0 0 1 0 9H9.5v7H6V8zm3.5 3v3h3a1.5 1.5 0 0 0 0-3h-3z" fill="#F7F6F2" />
              <path d="M17 8h5a5 5 0 0 1 5 5v6a5 5 0 0 1-5 5h-5V8zm3.5 3v10H22a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-1.5z" fill="#C8F135" />
              <rect x="25" y="5" width="3" height="3" fill="#FF4D2D" />
            </svg>
            <span style="font-family:var(--font-display);font-weight:800;font-size:14px;letter-spacing:-0.02em;color:#F7F6F2;">PIXEL<span style="color:#C8F135;">DECK</span></span>
          </div>
          <input class="pd-input pd-topbar-title" value="${escapeHtml(state.title)}" oninput="state.title=this.value;scheduleTempDraftSave();" />
          <div class="pd-mobile-quick-actions">
            <button class="pd-btn" onclick="addSlide();state.mobileMenuOpen=false;">+ SLIDE</button>
            <button class="pd-btn pd-btn-primary" ${state.isExporting ? 'disabled' : ''} onclick="exportZip()">${state.isExporting ? '...' : 'EXPORT'}</button>
            <button class="pd-btn ${state.mobileMenuOpen ? 'pd-btn-active' : ''}" onclick="state.mobileMenuOpen=!state.mobileMenuOpen;render();" aria-label="Menu Studio">${state.mobileMenuOpen ? '✕' : '☰ MENU'}</button>
          </div>
        </div>

        <div class="pd-topbar-actions">
          <button class="pd-btn ${state.lockStaticLayout ? 'pd-btn-active' : ''}" onclick="state.lockStaticLayout=!state.lockStaticLayout;render();" title="Kunci Layout Statis (hanya Callout yang bisa digeser) atau Buka Kunci Drag Bebas">${state.lockStaticLayout ? 'STATIC' : 'DRAG ALL'}</button>
          <button class="pd-btn ${state.showSafeZone ? 'pd-btn-active' : ''}" onclick="state.showSafeZone=!state.showSafeZone;render();">SAFE-ZONE</button>
          <button class="pd-btn ${state.globalPixelGrid ? 'pd-btn-active' : ''}" onclick="state.globalPixelGrid=!state.globalPixelGrid;render();">GRID</button>
          <span style="width:1px;height:20px;background:#2E2E34;"></span>
          <button class="pd-btn" style="border-color:#C8F135;color:#C8F135;" onclick="state.showPackModal=true;render();">PACK ART</button>
          <button class="pd-btn" onclick="state.showPaletteModal=true;render();">PALETTE</button>
          <button class="pd-btn" onclick="openCaptionModal()">CAPTION</button>
          <button class="pd-btn" onclick="state.showGuideModal=true;render();">PANDUAN</button>
          <button class="pd-btn" onclick="addSlide()">+ SLIDE</button>
          <button class="pd-btn" onclick="downloadCurrentDeckJson()" title="Download format konten deck aktif (.json)">UNDUH .JSON</button>
          <button class="pd-btn ${state.exportScale === 2 ? 'pd-btn-active' : ''}" onclick="state.exportScale=state.exportScale===2?1:2;render();" title="Kualitas Export PNG: 2x Ultra HD (2160x2700) atau 1x Standard (1080x1350)">${state.exportScale === 2 ? 'HD 2×' : 'STD 1×'}</button>
          <button class="pd-btn pd-btn-primary" ${state.isExporting ? 'disabled' : ''} onclick="exportZip()">${state.isExporting ? 'RENDERING...' : 'EXPORT ZIP'}</button>
        </div>
      </header>

      ${state.mobileMenuOpen ? `
        <div class="pd-mobile-drawer">
          <div class="pd-mobile-drawer-group">
            <span class="pd-mobile-drawer-label">ALAT KANVAS & KONTEN</span>
            <div class="pd-mobile-drawer-grid">
              <button class="pd-btn ${state.lockStaticLayout ? 'pd-btn-active' : ''}" onclick="state.lockStaticLayout=!state.lockStaticLayout;render();">${state.lockStaticLayout ? 'STATIC' : 'DRAG ALL'}</button>
              <button class="pd-btn ${state.showSafeZone ? 'pd-btn-active' : ''}" onclick="state.showSafeZone=!state.showSafeZone;render();">SAFE-ZONE</button>
              <button class="pd-btn ${state.globalPixelGrid ? 'pd-btn-active' : ''}" onclick="state.globalPixelGrid=!state.globalPixelGrid;render();">GRID</button>
              <button class="pd-btn" onclick="state.mobileMenuOpen=false;state.showPaletteModal=true;render();">PALETTE</button>
              <button class="pd-btn" style="border-color:#C8F135;color:#C8F135;" onclick="state.mobileMenuOpen=false;state.showPackModal=true;render();">PACK ART</button>
              <button class="pd-btn" onclick="state.mobileMenuOpen=false;openCaptionModal();">CAPTION IG</button>
              <button class="pd-btn" onclick="state.mobileMenuOpen=false;state.showGuideModal=true;render();">PANDUAN</button>
              <button class="pd-btn" onclick="state.mobileMenuOpen=false;downloadCurrentDeckJson();">UNDUH .JSON</button>
              <button class="pd-btn ${state.exportScale === 2 ? 'pd-btn-active' : ''}" onclick="state.exportScale=state.exportScale===2?1:2;render();">${state.exportScale === 2 ? 'EXPORT: HD 2×' : 'EXPORT: STD 1×'}</button>
              <button class="pd-btn pd-btn-danger" onclick="if(confirm('Hapus penyimpanan sementara (draft 1 jam)?'))clearTempDraft();">RESET DRAFT (${getDraftRemainingMinutes()}M)</button>
            </div>
          </div>
        </div>
      ` : ''}

      <!-- MOBILE & TABLET BOTTOM NAVIGATION BAR (<= 1024px) -->
      <nav class="pd-mobile-tabs" aria-label="Navigasi Panel">
        <button class="pd-mobile-tab-btn ${state.mobileTab === 'left' ? 'is-active' : ''}" onclick="state.mobileTab='left';state.mobileMenuOpen=false;render();">
          <span>KOMPONEN</span>
          <span class="pd-mobile-tab-sub">${slide.elements.length} LAYER</span>
        </button>
        <button class="pd-mobile-tab-btn ${state.mobileTab === 'canvas' ? 'is-active' : ''}" onclick="state.mobileTab='canvas';state.mobileMenuOpen=false;render();">
          <span>CANVAS</span>
          <span class="pd-mobile-tab-sub">SLIDE ${String(slideIdx + 1).padStart(2, '0')}/${String(state.slides.length).padStart(2, '0')}</span>
        </button>
        <button class="pd-mobile-tab-btn ${state.mobileTab === 'right' ? 'is-active' : ''}" onclick="state.mobileTab='right';state.mobileMenuOpen=false;render();">
          <span>INSPEKTOR</span>
          <span class="pd-mobile-tab-sub">${el ? el.type.toUpperCase() : 'LAYOUT'}</span>
        </button>
      </nav>

      <!-- MAIN WORKSPACE: LEFT (280px) + CENTER STRIP + RIGHT (300px) -->
      <div class="pd-workspace" data-mobile-tab="${state.mobileTab}">
        <!-- LEFT PANEL (280px) -->
        <aside class="pd-left-panel">
          <div class="pd-section">
            <div class="pd-section-title"><span>ASSET BIN (PNG / GIF)</span><span>${state.assets.length}</span></div>
            <label style="border:1.5px dashed #2E2E34;background:#0D0D0F;padding:12px 8px;text-align:center;cursor:pointer;display:block;" ondragover="event.preventDefault()" ondrop="event.preventDefault();handleUploadFiles(event.dataTransfer.files);">
              <div style="font-family:var(--font-mono);font-size:11px;color:#C8F135;font-weight:700;">DROP / UPLOAD PNG & GIF</div>
              <div style="font-size:10px;color:#7A7A85;margin-top:2px;">Nearest-Neighbor 100% Tajam</div>
              <input type="file" accept="image/png,image/gif" multiple style="display:none;" onchange="handleUploadFiles(this.files);this.value='';" />
            </label>
            <div style="display:flex;flex-direction:column;gap:6px;max-height:155px;overflow-y:auto;">
              ${state.assets.map(a => `
                <div style="display:flex;align-items:center;gap:6px;padding:5px;background:#0D0D0F;border:1.5px solid #2E2E34;">
                  <img src="${a.dataUrl}" class="pixelated" style="width:30px;height:30px;object-fit:contain;background:#121214;border:1px solid #2E2E34;" />
                  <div style="flex:1;min-width:0;">
                    <div style="font-family:var(--font-mono);font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(a.name)}</div>
                    <div style="font-family:var(--font-mono);font-size:9px;color:#7A7A85;">${a.width}×${a.height}px</div>
                  </div>
                  <button class="pd-btn" style="padding:4px 5px;" title="Crop Frame" onclick="openCropper('${a.id}')">✂</button>
                  <button class="pd-btn" style="padding:4px 5px;" title="Tambah ke Slide" onclick="addPixelArtToSlide('${a.id}')">+</button>
                  ${state.assets.length > 1 ? `<button class="pd-btn pd-btn-danger" style="padding:4px 5px;" onclick="deleteAsset('${a.id}')">✕</button>` : ''}
                </div>
              `).join('')}
            </div>
          </div>

          <div class="pd-section">
            <div class="pd-section-title"><span>TAMBAH BLOK KONTEN</span></div>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">
              <button class="pd-btn pd-btn-primary" style="padding:7px 4px;font-size:10px;" onclick="addPresetBlock('hook')">+ HOOK</button>
              <button class="pd-btn pd-btn-primary" style="padding:7px 4px;font-size:10px;" onclick="addPresetBlock('materi')">+ MATERI</button>
              <button class="pd-btn pd-btn-primary" style="padding:7px 4px;font-size:10px;" onclick="addPresetBlock('cta')">+ CTA</button>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
              <button class="pd-btn" onclick="addComponent('text')">ADD TEXT</button>
              <button class="pd-btn" onclick="addComponent('code')">CODE BLOCK</button>
              <button class="pd-btn" onclick="addComponent('sticker')">STICKER</button>
              <button class="pd-btn" onclick="addComponent('callout')">CALLOUT 90°</button>
            </div>
            <button class="pd-btn" onclick="addComponent('swatch')">AUTO COLOR SWATCH (5 HEX)</button>
          </div>

          ${selPixel ? `
            <div class="pd-section" style="background:rgba(200,241,53,0.06);">
              <div class="pd-section-title"><span>INTEGER SCALE LOCK</span></div>
              <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;">
                ${[1, 2, 4, 8].map(sc => `<button class="pd-btn ${selPixel.scale === sc ? 'pd-btn-active' : ''}" onclick="updateElementProp('${selPixel.id}', 'scale', ${sc})">${sc}×</button>`).join('')}
              </div>
            </div>
          ` : ''}

          <div class="pd-section" style="flex:1;border-bottom:none;">
            <div class="pd-section-title"><span>LAYERS (${slide.elements.length})</span></div>
            <div style="display:flex;flex-direction:column;gap:5px;">
              ${slide.elements.map((item, idx) => `
                <div onclick="selectSlide('${slide.id}', '${item.id}')" style="display:flex;align-items:center;gap:4px;padding:6px;background:${state.selectedElementId === item.id ? 'rgba(200,241,53,0.14)' : '#0D0D0F'};border:1.5px solid ${state.selectedElementId === item.id ? '#C8F135' : '#2E2E34'};cursor:pointer;">
                  <span style="flex:1;font-family:var(--font-mono);font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:${item.visible ? 1 : 0.4};">${escapeHtml(item.name)}</span>
                  <button onclick="event.stopPropagation();moveElementOrder('${item.id}', -1)" style="background:none;border:none;color:#7A7A85;cursor:pointer;" ${idx === 0 ? 'disabled' : ''}>↑</button>
                  <button onclick="event.stopPropagation();moveElementOrder('${item.id}', 1)" style="background:none;border:none;color:#7A7A85;cursor:pointer;" ${idx === slide.elements.length - 1 ? 'disabled' : ''}>↓</button>
                  <button onclick="event.stopPropagation();toggleElementVisible('${item.id}')" style="background:none;border:none;color:#7A7A85;cursor:pointer;">${item.visible ? '👁' : '—'}</button>
                  <button onclick="event.stopPropagation();deleteElement('${item.id}')" style="background:none;border:none;color:#FF4D2D;cursor:pointer;">✕</button>
                </div>
              `).join('')}
            </div>
          </div>
        </aside>

        <!-- MOBILE SLIDE SWITCHER BAR (Canvas Tab Only) -->
        ${state.mobileTab === 'canvas' ? `
          <div class="pd-mobile-slide-bar">
            <div class="pd-mobile-slide-pills">
              ${state.slides.map((s, i) => `
                <button class="pd-btn ${s.id === slide.id ? 'pd-btn-active' : ''}" style="padding:4px 8px;font-size:10px;flex-shrink:0;" onclick="selectSlide('${s.id}', null)">${String(i + 1).padStart(2, '0')}</button>
              `).join('')}
            </div>
            <div style="display:flex;gap:3px;flex-shrink:0;">
              <button class="pd-btn" style="padding:4px 8px;font-size:10px;" ${slideIdx === 0 ? 'disabled' : ''} onclick="navigateSlide(-1)" title="Halaman Sebelumnya">‹</button>
              <button class="pd-btn" style="padding:4px 8px;font-size:10px;" ${slideIdx === state.slides.length - 1 ? 'disabled' : ''} onclick="navigateSlide(1)" title="Halaman Berikutnya">›</button>
              <button class="pd-btn" style="padding:4px 6px;font-size:10px;" onclick="duplicateSlide('${slide.id}')">DUP</button>
              <button class="pd-btn pd-btn-danger" style="padding:4px 6px;font-size:10px;" ${state.slides.length <= 1 ? 'disabled' : ''} onclick="deleteSlide('${slide.id}')">DEL</button>
            </div>
          </div>
        ` : ''}

        <!-- CENTER CANVAS: HORIZONTAL STRIP (DESKTOP) / SINGLE FOCUSED SLIDE (MOBILE) -->
        <main id="pd-center-strip" class="pd-center-strip ${state.canvasTool === 'hand' || state.spacePanning ? 'is-hand' : ''}" onmousedown="startCanvasPan(event)">
          ${renderCenterStripHTML()}
        </main>

        ${!isMobileViewport() ? `
          <div class="pd-figma-hud" aria-label="Alat Kanvas Figma">
            <button class="pd-btn ${state.canvasTool === 'select' ? 'pd-btn-active' : ''}" onclick="state.canvasTool='select';render();" title="Select Tool (V)">[V] SELECT</button>
            <button class="pd-btn ${state.canvasTool === 'hand' ? 'pd-btn-active' : ''}" onclick="state.canvasTool='hand';render();" title="Hand / Pan Tool (H atau tahan Space)">[H] HAND</button>
            <span style="width:1px;height:18px;background:#2E2E34;"></span>
            <button class="pd-btn" onclick="setZoomAnchored(state.zoom - 0.06)">-</button>
            <span id="pd-zoom-label" style="font-family:var(--font-mono);font-size:10px;font-weight:700;min-width:38px;text-align:center;color:#F7F6F2;">${Math.round(state.zoom * 100)}%</span>
            <button class="pd-btn" onclick="setZoomAnchored(state.zoom + 0.06)">+</button>
            <button class="pd-btn" onclick="fitZoomToScreen()">FIT</button>
            <button class="pd-btn" onclick="state.zoom=0.5;renderCenterStripOnly();">50%</button>
            <button class="pd-btn" onclick="state.zoom=1.0;renderCenterStripOnly();">100%</button>
          </div>
        ` : ''}

        <!-- RIGHT PANEL (300px) -->
        <aside class="pd-right-panel">
          ${renderRightInspectorHTML(slide, slideIdx, el)}
        </aside>
      </div>
    </div>
    ${renderCropperModalHTML()}
    ${renderSlideTemplateModalHTML()}
    ${renderPackModalHTML()}
    ${renderPaletteModalHTML()}
    ${renderCaptionModalHTML()}
    ${renderGuideModalHTML()}
  `;

  // Restore camera & panel scroll positions
  const nextStrip = document.getElementById('pd-center-strip');
  const nextLeft = document.querySelector('.pd-left-panel');
  const nextRight = document.querySelector('.pd-right-panel');
  if (nextStrip) { nextStrip.scrollLeft = stripSL; nextStrip.scrollTop = stripST; }
  if (nextLeft) nextLeft.scrollTop = leftST;
  if (nextRight) nextRight.scrollTop = rightST;
  scheduleTempDraftSave();
}

// Figma-style Canvas Pan (Wheel/Trackpad) & Ctrl+Wheel Zoom
document.addEventListener('wheel', e => {
  const strip = document.getElementById('pd-center-strip');
  if (!strip || !strip.contains(e.target)) return;
  if (e.ctrlKey || e.metaKey) {
    e.preventDefault();
    const dir = e.deltaY < 0 ? 1 : -1;
    setZoomAnchored(state.zoom + dir * 0.05);
    return;
  }
  if (e.shiftKey) {
    e.preventDefault();
    strip.scrollLeft += e.deltaY || e.deltaX;
    return;
  }
  const hasVertOverflow = strip.scrollHeight > strip.clientHeight + 2;
  if (!hasVertOverflow && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
    e.preventDefault();
    strip.scrollLeft += e.deltaY;
  }
}, { passive: false });

// Keyboard Escape, Delete & Arrow Nudge
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (state.cropper || state.showSlideModal || state.showPackModal || state.showPaletteModal || state.showCaptionModal || state.showGuideModal) {
      state.cropper = null;
      state.showSlideModal = false;
      state.showPackModal = false;
      state.showPaletteModal = false;
      state.showCaptionModal = false;
      state.showGuideModal = false;
      render();
      return;
    }
    if (state.selectedElementId) {
      state.selectedElementId = null;
      render();
      return;
    }
  }
  const tag = (document.activeElement?.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
  if (e.code === 'Space' && !state.spacePanning) {
    e.preventDefault();
    state.spacePanning = true;
    const strip = document.getElementById('pd-center-strip');
    if (strip) strip.classList.add('is-hand');
    return;
  }
  if (e.key === 'v' || e.key === 'V') {
    state.canvasTool = 'select';
    render();
    return;
  }
  if (e.key === 'h' || e.key === 'H') {
    state.canvasTool = 'hand';
    render();
    return;
  }
  if (!state.selectedElementId) return;
  if (e.key === 'Delete' || e.key === 'Backspace') {
    e.preventDefault();
    deleteElement(state.selectedElementId);
  } else if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
    const el = getSelectedElement();
    if (!el || (state.lockStaticLayout && el.type !== 'callout')) return;
    e.preventDefault();
    const step = e.shiftKey ? 10 : 1;
    if (e.key === 'ArrowLeft') el.x = (el.x || 0) - step;
    if (e.key === 'ArrowRight') el.x = (el.x || 0) + step;
    if (e.key === 'ArrowUp') el.y = (el.y || 0) - step;
    if (e.key === 'ArrowDown') el.y = (el.y || 0) + step;
    renderSlideOnly(getSelectedSlide().id);
  }
});

window.addEventListener('keyup', e => {
  if (e.code === 'Space' && state.spacePanning) {
    state.spacePanning = false;
    const strip = document.getElementById('pd-center-strip');
    if (strip && state.canvasTool !== 'hand') strip.classList.remove('is-hand');
  }
});

let resizeTimer = null;
let lastViewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1280;
window.addEventListener('resize', () => {
  const tag = (document.activeElement?.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
  if (window.innerWidth === lastViewportWidth) return;
  lastViewportWidth = window.innerWidth;
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (isMobileViewport()) {
      state.zoom = getInitialResponsiveZoom();
    }
    render();
  }, 150);
});

// Auto-expire temporary localStorage draft every 1 hour
setInterval(() => {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed?.expiresAt || Date.now() >= parsed.expiresAt) {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
      state.draftExpiresAt = null;
    }
  } catch (_) {}
}, 30000);

window.onload = render;
