// Re-export PostEditor as default so it's `dynamic`-importable with ssr:false.
// Slate-based editors inject DOM attributes (data-slate-*, contenteditable
// flags) that don't survive SSR cleanly — rendering client-only avoids
// hydration mismatches without polluting the SSR tree.
'use client';

export { PostEditor as default } from './PostEditor';
