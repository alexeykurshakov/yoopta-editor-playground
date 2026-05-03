// Tiny localStorage wrapper for draft persistence.
// Same key for both layouts so designers can edit on desktop, then
// switch to mobile and see the same content.

import type { YooptaContentValue } from '@yoopta/editor';

const KEY = 'yoopta-playground:draft-v1';
const TITLE_KEY = 'yoopta-playground:title-v1';

export function loadDraft(): YooptaContentValue | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw) as YooptaContentValue;
  } catch {
    return null;
  }
}

export function saveDraft(value: YooptaContentValue): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(value));
  } catch {
    // quota exceeded — silently ignore in playground
  }
}

export function clearDraft(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(KEY);
  window.localStorage.removeItem(TITLE_KEY);
}

export function loadTitle(): string {
  if (typeof window === 'undefined') return '';
  return window.localStorage.getItem(TITLE_KEY) ?? '';
}

export function saveTitle(title: string): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(TITLE_KEY, title);
}
