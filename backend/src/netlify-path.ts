export function restoreNetlifyPath(rawPath: string | undefined) {
  let path = rawPath && rawPath.length > 0 ? rawPath : '/';
  const marker = '/.netlify/functions/api';

  if (path === marker) {
    path = '/';
  } else if (path.startsWith(`${marker}/`)) {
    path = path.slice(marker.length) || '/';
  }

  if (path === '/health' || path.startsWith('/health/') || path === '/api' || path.startsWith('/api/')) {
    return path;
  }

  if (path === '/v1' || path.startsWith('/v1/')) {
    return `/api${path}`;
  }

  if (path === '/') {
    return '/';
  }

  return path.startsWith('/') ? `/api${path}` : `/api/${path}`;
}
