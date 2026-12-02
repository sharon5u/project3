export type Connection = { url: string; token: string };
export function normalizeUrl(value: string): string {
  const url = new URL(value.trim());
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.search || url.hash || !['', '/'].includes(url.pathname)) throw new Error('Use only the server address, for example http://192.168.1.20:8000');
  if (url.protocol === 'http:') {
    const host = url.hostname;
    const octets = host.split('.').map(Number);
    const ipv4 = octets.length === 4 && octets.every(n => Number.isInteger(n) && n >= 0 && n <= 255);
    const local = host === 'localhost' || host.endsWith('.local') || (ipv4 && (octets[0] === 10 || octets[0] === 127 || (octets[0] === 192 && octets[1] === 168) || (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31) || (octets[0] === 100 && octets[1] >= 64 && octets[1] <= 127)));
    if (!local) throw new Error('Remote servers require HTTPS. HTTP is only for your own local computer.');
  }
  return url.origin;
}
export async function request(connection: Connection, path: string, body?: unknown, signal?: AbortSignal) {
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (signal?.aborted) controller.abort();
  signal?.addEventListener('abort', abort);
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; controller.abort(); }, 8000);
  try {
    const response = await fetch(connection.url + path, { method: body ? 'POST' : 'GET', headers: { Authorization: `Bearer ${connection.token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}), signal: controller.signal });
    if (response.status === 401) throw new Error('The pairing code is incorrect. Reconnect from the start screen.');
    if (response.status === 429) throw new Error('Your computer is busy. Pause for a moment and retry.');
    if (!response.ok) throw new Error(`Face service error (${response.status}). Check the server Terminal.`);
    return await response.json();
  } catch (e) {
    if (timedOut || (e instanceof Error && /abort|timed?\s*out|timeout/i.test(e.name + ' ' + e.message))) throw new Error('The face service took too long. Check Wi-Fi and retry.');
    if (e instanceof TypeError) throw new Error('Cannot reach your computer. Check its address, Wi-Fi, and that the server is running.');
    throw e;
  } finally { clearTimeout(timer); signal?.removeEventListener('abort', abort); }
}
