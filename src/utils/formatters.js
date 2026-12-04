export function formatUSD(amount) {
  return `$${Number(amount || 0).toFixed(2)}`;
}

export function formatKhmerDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('km-KH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function getImageUrl(url, fallback = '/logo.jpeg') {
  return url && url.trim() ? url : fallback;
}
