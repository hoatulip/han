// Imported first. Collects every error for the browser checks (window.__hanErrors) without hiding it from the console.
declare global { interface Window { __hanErrors: string[]; __han: Record<string, unknown> } }

window.__hanErrors ??= [];
window.__han ??= {};
export function report(where: string, e: unknown): void {
  const text = e instanceof Error ? `${e.name}: ${e.message}` : String(e);
  if (window.__hanErrors.length < 50) window.__hanErrors.push(`${where}: ${text}`);
}
addEventListener('error', (e) => report('error', e.error ?? e.message));
addEventListener('unhandledrejection', (e) => report('rejection', e.reason));
