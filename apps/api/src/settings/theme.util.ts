/** 由单一背景种子色推导前台浅色 / 深色主题的 CSS 变量（层次感：背景 / 表面 / 边框 / 主按钮） */

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function normalizeHex(hex: string): string | null {
  const t = hex.trim();
  const m = /^#?([0-9a-f]{6})$/i.exec(t);
  if (!m) return null;
  return `#${m[1].toLowerCase()}`;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const n = normalizeHex(hex);
  if (!n) return null;
  const x = parseInt(n.slice(1), 16);
  return { r: (x >> 16) & 255, g: (x >> 8) & 255, b: x & 255 };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const h = (x: number) =>
    clamp(Math.round(x), 0, 255)
      .toString(16)
      .padStart(2, "0");
  return `#${h(r)}${h(g)}${h(b)}`;
}

function mixRgb(
  a: { r: number; g: number; b: number },
  b: { r: number; g: number; b: number },
  t: number
): { r: number; g: number; b: number } {
  return {
    r: a.r + (b.r - a.r) * t,
    g: a.g + (b.g - a.g) * t,
    b: a.b + (b.b - a.b) * t
  };
}

function mixHex(a: string, b: string, t: number): string {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  if (!A || !B) return a;
  const m = mixRgb(A, B, t);
  return rgbToHex(m.r, m.g, m.b);
}

/** WCAG relative luminance */
export function luminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 1;
  const lin = (v: number) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const r = lin(rgb.r);
  const g = lin(rgb.g);
  const b = lin(rgb.b);
  return r * 0.2126 + g * 0.7152 + b * 0.0722;
}

/** WCAG 2.1 对比度（正文建议 ≥ 4.5，大字 / 次要 UI ≥ 3） */
export function contrastRatio(fg: string, bg: string): number {
  const L1 = luminance(fg);
  const L2 = luminance(bg);
  const lighter = Math.max(L1, L2);
  const darker = Math.min(L1, L2);
  return (lighter + 0.05) / (darker + 0.05);
}

/** 在多个背景上逐步把 `text` 拉向黑/白，直到均满足最低对比度 */
function bumpContrastOnSurfaces(text: string, surfaces: string[], minRatio: number): string {
  let c = text;
  for (let step = 0; step < 28; step++) {
    if (surfaces.every((s) => contrastRatio(c, s) >= minRatio)) {
      return c;
    }
    let worst: string = surfaces[0];
    let worstR = contrastRatio(c, surfaces[0]);
    for (const s of surfaces) {
      const r = contrastRatio(c, s);
      if (r < worstR) {
        worstR = r;
        worst = s;
      }
    }
    const toward = luminance(worst) > 0.55 ? "#000000" : "#ffffff";
    c = mixHex(c, toward, 0.11);
  }
  return c;
}

export type ThemeCssVars = Record<string, string>;

/** 浅色模式：以用户选的背景为基调，生成表面层级与主色对比；可选 `textColorHex` 覆盖主正文色 */
export function deriveLightTheme(seedHex: string, textColorHex?: string | null): ThemeCssVars {
  let bg = normalizeHex(seedHex) || "#ffffff";
  let lum = luminance(bg);
  /** 过暗则提亮作为「页面背景」，过亮则略压一点层次 */
  if (lum < 0.12) {
    bg = mixHex(bg, "#ffffff", 0.88);
    lum = luminance(bg);
  } else if (lum > 0.96) {
    bg = mixHex(bg, "#000000", 0.02);
    lum = luminance(bg);
  }

  const darkInk = "#111111";
  const lightInk = "#fafafa";
  const textNorm = textColorHex ? normalizeHex(String(textColorHex).trim()) : null;
  let onSurface: string;
  if (textNorm) {
    onSurface = bumpContrastOnSurfaces(textNorm, [bg], 4.5);
  } else {
    onSurface = lum > 0.55 ? darkInk : lightInk;
    onSurface = bumpContrastOnSurfaces(onSurface, [bg], 4.5);
  }

  /** 主按钮：浅色背景用纯黑按钮，深色背景用浅色按钮 */
  let primary = lum > 0.55 ? "#000000" : "#f4f4f5";
  let onPrimary = lum > 0.55 ? "#ffffff" : "#111111";
  primary = bumpContrastOnSurfaces(primary, [bg], 3);
  onPrimary = bumpContrastOnSurfaces(onPrimary, [primary], 4.5);

  const surface = mixHex(bg, onSurface, lum > 0.55 ? 0.04 : 0.08);
  const surfaceLow = mixHex(bg, onSurface, lum > 0.55 ? 0.055 : 0.1);
  const surfaceHigh = mixHex(bg, onSurface, lum > 0.55 ? 0.07 : 0.12);
  const outlineVar = mixHex(bg, onSurface, lum > 0.55 ? 0.09 : 0.14);
  const outline = mixHex(bg, onSurface, lum > 0.55 ? 0.14 : 0.22);

  /** 次要文案：从主字色向背景混合，再按页面背景 / 顶栏表面拉足对比度 */
  let muted = mixHex(onSurface, bg, lum > 0.55 ? 0.36 : 0.3);
  muted = bumpContrastOnSurfaces(muted, [bg, surface], 4.2);

  let tertiary = mixHex(muted, onSurface, 0.35);
  tertiary = bumpContrastOnSurfaces(tertiary, [bg, surface], 3.2);

  return {
    "--stitch-background": bg,
    "--stitch-surface": surface,
    "--stitch-surface-container-low": surfaceLow,
    "--stitch-surface-container-high": surfaceHigh,
    "--stitch-surface-container": mixHex(bg, onSurface, lum > 0.55 ? 0.065 : 0.11),
    "--stitch-primary": primary,
    "--stitch-on-primary": onPrimary,
    "--stitch-on-surface": onSurface,
    "--stitch-on-surface-variant": muted,
    "--stitch-outline-variant": outlineVar,
    "--stitch-outline": outline,
    "--stitch-primary-fixed-dim": mixHex(primary, bg, 0.45),
    "--stitch-on-tertiary-container": tertiary
  };
}

/** 深色模式：由种子向暗色偏移；可选 `textColorHex` 覆盖主正文色 */
export function deriveDarkTheme(seedHex: string, textColorHex?: string | null): ThemeCssVars {
  const seed = hexToRgb(normalizeHex(seedHex) || "#ffffff");
  if (!seed) {
    return deriveLightTheme("#111111", textColorHex);
  }
  /** 暗背景：种子与近黑混合 */
  const darkBg = rgbToHex(
    seed.r * 0.22 + 12,
    seed.g * 0.22 + 12,
    seed.b * 0.22 + 12
  );
  const textNorm = textColorHex ? normalizeHex(String(textColorHex).trim()) : null;
  let onSurface = textNorm ? bumpContrastOnSurfaces(textNorm, [darkBg], 4.5) : "#f4f4f5";
  const surface = mixHex(darkBg, onSurface, 0.06);
  const surfaceLow = mixHex(darkBg, onSurface, 0.09);
  const surfaceHigh = mixHex(darkBg, onSurface, 0.12);
  onSurface = bumpContrastOnSurfaces(onSurface, [darkBg, surface], 4.5);

  let primary = "#fafafa";
  let onPrimary = "#0f0f0f";
  primary = bumpContrastOnSurfaces(primary, [darkBg], 3);
  onPrimary = bumpContrastOnSurfaces(onPrimary, [primary], 4.5);

  const outlineVar = mixHex(darkBg, onSurface, 0.18);
  const outline = mixHex(darkBg, onSurface, 0.28);

  let muted = mixHex(onSurface, darkBg, 0.22);
  muted = bumpContrastOnSurfaces(muted, [darkBg, surface], 4.2);

  let tertiary = mixHex(muted, onSurface, 0.4);
  tertiary = bumpContrastOnSurfaces(tertiary, [darkBg, surface], 3.2);

  return {
    "--stitch-background": darkBg,
    "--stitch-surface": surface,
    "--stitch-surface-container-low": surfaceLow,
    "--stitch-surface-container-high": surfaceHigh,
    "--stitch-surface-container": mixHex(darkBg, onSurface, 0.1),
    "--stitch-primary": primary,
    "--stitch-on-primary": onPrimary,
    "--stitch-on-surface": onSurface,
    "--stitch-on-surface-variant": muted,
    "--stitch-outline-variant": outlineVar,
    "--stitch-outline": outline,
    "--stitch-primary-fixed-dim": mixHex(primary, darkBg, 0.35),
    "--stitch-on-tertiary-container": tertiary
  };
}
