export function callbackUrl(): string {
  const from = new URLSearchParams(window.location.search).get('from') ?? '/';
  const path = from.startsWith('/') && !from.startsWith('//') ? from : '/';

  return new URL(path, window.location.origin).href;
}
