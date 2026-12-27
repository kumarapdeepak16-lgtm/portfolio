/**
 * Validates URLs before assigning to href/src attributes.
 * Allows http(s), mailto, and safe root-relative app/media paths only.
 */
export function safeUrl(raw: string | undefined | null): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/api/media/') || trimmed.startsWith('/assets/')) {
    if (trimmed.includes('..')) return '';
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:'
    ) {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

/**
 * Extracts a safe embeddable YouTube or Vimeo URL if a valid demo video link is provided.
 */
export function getEmbedVideoUrl(raw: string | undefined | null): string {
  const safe = safeUrl(raw);
  if (!safe || safe.startsWith('mailto:') || safe.startsWith('/')) return '';
  try {
    const url = new URL(safe);
    const host = url.hostname.toLowerCase();
    if (host === 'www.youtube.com' || host === 'youtube.com') {
      const id = url.searchParams.get('v');
      if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return `https://www.youtube-nocookie.com/embed/${id}`;
      }
      const match = url.pathname.match(/^\/embed\/([a-zA-Z0-9_-]{6,20})$/);
      if (match) {
        return `https://www.youtube-nocookie.com/embed/${match[1]}`;
      }
    }
    if (host === 'youtu.be') {
      const id = url.pathname.slice(1);
      if (/^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return `https://www.youtube-nocookie.com/embed/${id}`;
      }
    }
    if (host === 'vimeo.com' || host === 'www.vimeo.com') {
      const id = url.pathname.replace(/^\/+/, '');
      if (/^\d{4,14}$/.test(id)) {
        return `https://player.vimeo.com/video/${id}`;
      }
    }
    return '';
  } catch {
    return '';
  }
}
