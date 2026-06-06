// Helper to get correct image URL
// If image starts with /uploads/ it's a local file, prepend backend URL
// If image starts with http it's an external URL, use as-is
export const getImageUrl = (url) => {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  if (url.startsWith('/uploads/')) return `http://localhost:5000${url}`;
  return url;
};
