export function timeAgo(date) {
  const s = Math.floor((Date.now() - new Date(date)) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 604800) return `${Math.floor(s / 86400)}d ago`;
  return new Date(date).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

export const fullDate = (date) => new Date(date).toLocaleString();

export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
export const MAX_IMAGE = 5 * 1024 * 1024;

export function validateImage(file) {
  if (!IMAGE_TYPES.includes(file.type)) return 'Choose a JPG, PNG, WEBP or GIF image';
  if (file.size > MAX_IMAGE) return 'Image must be 5 MB or smaller';
  return '';
}
