export const BLOG_API_URL = import.meta.env.VITE_BLOG_API_URL || (import.meta.env.DEV ? 'http://localhost:3001' : 'https://sda-b3.vercel.app');

export async function blogRequest(path, options = {}) {
  const response = await fetch(`${BLOG_API_URL}${path}`, options);
  if (response.status === 204) return null;
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Unable to complete the blog request.');
  return data;
}
