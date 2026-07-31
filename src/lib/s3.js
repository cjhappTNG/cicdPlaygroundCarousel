const BUCKET = 'cicd-workshop-playground';
const REGION = 'eu-central-1';
export const BASE_URL = `https://${BUCKET}.s3.${REGION}.amazonaws.com`;
// Routed through Vite's dev proxy to avoid CORS — see vite.config.js.
// In production, deploy this app into the bucket itself (same-origin) or
// enable CORS on the bucket.
const LIST_URL = `/s3-list?list-type=2&delimiter=/`;

function extractUserNames(xml) {
  const prefixes = xml.matchAll(/<CommonPrefixes><Prefix>([^<]+)\/<\/Prefix><\/CommonPrefixes>/g);
  return [...prefixes].map((m) => m[1]);
}

export async function fetchParticipants() {
  const res = await fetch(LIST_URL);
  if (!res.ok) {
    throw new Error(`Failed to list bucket: ${res.status}`);
  }
  const xml = await res.text();
  return extractUserNames(xml);
}

export function pageUrl(username) {
  return `${BASE_URL}/${username}/index.html`;
}
