/** Kichik User-Agent tahlilchisi (tashqi kutubxonasiz): `Chrome · macOS` kabi yorliq uchun. */

export type DeviceKind = 'desktop' | 'mobile' | 'tablet' | 'unknown';

export interface ParsedUserAgent {
  browser: string | null;
  os: string | null;
  device: DeviceKind;
  /** `Chrome · macOS`, `Safari · iOS`, yoki `Noma'lum qurilma` */
  label: string;
}

/** Tartib muhim: Edge/Opera/Yandex/Samsung UA'larida "Chrome" ham bo'ladi, Chrome'da esa "Safari". */
const BROWSERS: [RegExp, string][] = [
  [/Edg(e|A|iOS)?\//, 'Edge'],
  [/OPR\/|Opera/, 'Opera'],
  [/YaBrowser\//, 'Yandex'],
  [/SamsungBrowser\//, 'Samsung Internet'],
  [/Firefox\/|FxiOS\//, 'Firefox'],
  [/Chrome\/|CriOS\//, 'Chrome'],
  [/Safari\//, 'Safari'],
  [/PostmanRuntime\//, 'Postman'],
  [/curl\//, 'curl'],
  [/(node-fetch|axios|undici|node)\b/i, 'Node.js'],
];

const OSES: [RegExp, string][] = [
  [/Windows NT/, 'Windows'],
  [/iPhone|iPad|iPod/, 'iOS'],
  [/Android/, 'Android'],
  [/CrOS/, 'ChromeOS'],
  [/Mac OS X|Macintosh/, 'macOS'],
  [/Linux/, 'Linux'],
];

export function parseUserAgent(ua: string | null | undefined): ParsedUserAgent {
  if (!ua) return { browser: null, os: null, device: 'unknown', label: "Noma'lum qurilma" };

  const browser = BROWSERS.find(([re]) => re.test(ua))?.[1] ?? null;
  const os = OSES.find(([re]) => re.test(ua))?.[1] ?? null;

  let device: DeviceKind = 'desktop';
  if (/iPad|Tablet/.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua))) device = 'tablet';
  else if (/Mobi|iPhone|iPod|Android/.test(ua)) device = 'mobile';
  else if (!browser && !os) device = 'unknown';

  const parts = [browser, os].filter(Boolean);
  return { browser, os, device, label: parts.length ? parts.join(' · ') : "Noma'lum qurilma" };
}
