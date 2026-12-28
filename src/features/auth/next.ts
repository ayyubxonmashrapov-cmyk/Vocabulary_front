/** `next` parametri xavfsizmi (faqat ichki yo'l, `//evil.com` emas). */
export function safeNext(next: string | null | undefined, fallback = '/'): string {
  if (!next || !next.startsWith('/') || next.startsWith('//')) return fallback;
  return next;
}

/** `/login?next=<joriy sahifa>` — kirgandan keyin shu sahifaga qaytish uchun */
export function authLink(
  to: '/login' | '/signup',
  { pathname, search }: { pathname: string; search: string },
): string {
  const next = pathname + search;
  return next === '/' ? to : `${to}?next=${encodeURIComponent(next)}`;
}
