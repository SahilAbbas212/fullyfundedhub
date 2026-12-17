import { reader } from './reader.js';
export { publishedPages } from './reader.js';
import { loadEnv } from 'vite';
export function publicClient() {
  const env = loadEnv('production', process.cwd(), 'VITE_SUPABASE_');
  return reader(env);
}
