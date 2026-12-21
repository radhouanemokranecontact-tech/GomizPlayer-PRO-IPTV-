'use strict';
/*
 * Pick a lightweight HLS variant from a master playlist before handing the
 * stream to ffmpeg. A master playlist with several renditions makes ffmpeg open
 * every variant (and its segments) before it creates the output file; under
 * load this can stall a recording for a minute or more. We fetch the playlist
 * once through the existing guarded client and choose the lowest-bandwidth
 * variant plus its audio rendition. Any failure fails OPEN to the original URL:
 * the ffmpeg proxy still validates every hop at connect time.
 */
const { safeGet, readLimited, isPrivateOrLocalHostname } = require('./net-guard');

function attrs(line) {
  const out = {};
  // HLS attributes may be quoted (URI="...") or bare (TYPE=AUDIO, DEFAULT=YES).
  const re = /([A-Z0-9-]+)=(?:"([^"]*)"|([^,]+))/g;
  let m;
  while ((m = re.exec(line))) out[m[1].toUpperCase()] = m[2] != null ? m[2] : String(m[3] || '').trim();
  return out;
}

async function selectFastVariant(rawUrl, headers = {}) {
  let u;
  try { u = new URL(String(rawUrl || '')); } catch (_) { return null; }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
  if (!/\.m3u8(\?|$)/i.test(u.pathname)) return null;
  const guard = isPrivateOrLocalHostname(u.hostname) ? 'lan' : 'all';
  let res;
  let body;
  // Under heavy load the provider API can abort once. Retry once before
  // falling back to the slow master URL.
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      res = await safeGet(String(rawUrl), { headers, guard, timeoutMs: 20000 });
      if (res.status !== 200 && res.status !== 206) throw new Error('HTTP ' + res.status);
      body = await readLimited(res.stream, 262144);
      break;
    } catch (_) {
      try { if (res && res.raw && res.raw.destroy) res.raw.destroy(); } catch (_) {}
      res = null;
      if (attempt === 0) await new Promise((r) => setTimeout(r, 1500));
    }
  }
  if (!body) return null;
  try { if (res && res.raw && res.raw.destroy) res.raw.destroy(); } catch (_) {}
  const lines = body.toString('utf8').split(/\r?\n/);
  const variants = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].trim();
    if (!/^#EXT-X-STREAM-INF:/i.test(line)) continue;
    const a = attrs(line);
    const bw = Number(a.BANDWIDTH || a.AVERAGE_BANDWIDTH || 0) || Infinity;
    let uri = '';
    for (let j = i + 1; j < Math.min(lines.length, i + 8); j += 1) {
      const n = lines[j].trim();
      if (n && !n.startsWith('#')) { uri = n; break; }
    }
    if (!uri) continue;
    try { variants.push({ bw, group: a.AUDIO || '', url: new URL(uri, res.finalUrl).toString() }); } catch (_) {}
  }
  if (!variants.length) return null;
  variants.sort((x, y) => x.bw - y.bw);
  const chosen = variants[0];
  try { if (!/^https?:$/.test(new URL(chosen.url).protocol)) return null; } catch (_) { return null; }
  let audioUrl = null;
  if (chosen.group) {
    let fallback = null;
    for (const line of lines) {
      if (!/^#EXT-X-MEDIA:/i.test(line.trim())) continue;
      const a = attrs(line);
      if ((a.TYPE || '').toUpperCase() !== 'AUDIO' || a['GROUP-ID'] !== chosen.group || !a.URI) continue;
      let resolved;
      try { resolved = new URL(a.URI, res.finalUrl).toString(); } catch (_) { continue; }
      if (!/^https?:$/.test(new URL(resolved).protocol)) continue;
      if ((a.DEFAULT || '').toUpperCase() === 'YES') { audioUrl = resolved; break; }
      if (!fallback) fallback = resolved;
    }
    if (!audioUrl) audioUrl = fallback;
  }
  return { url: chosen.url, audioUrl, bandwidth: chosen.bw };
}

module.exports = { selectFastVariant };
