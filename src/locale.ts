import { messages } from './translations';

export type Language = 'en' | 'id' | 'zh-Hans';
const supported = ['en', 'id', 'zh-Hans'] as const;

export function preference(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function remember(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* The current page still works without storage. */
  }
}

const requested =
  new URLSearchParams(location.search).get('lang') ??
  preference('jfe-language');
export let language: Language =
  supported.find((item) => item === requested) ?? 'en';

export function t(english: string) {
  if (language === 'en') return english;
  return messages[english]?.[language === 'id' ? 0 : 1] ?? english;
}

export function onLanguageChange(listener: () => void) {
  window.addEventListener('jfe-language', listener);
  return () => window.removeEventListener('jfe-language', listener);
}

export function currentLanguage() {
  return language;
}

export function chooseLanguage(value: string) {
  const next = supported.find((item) => item === value);
  if (!next || next === language) return;
  language = next;
  remember('jfe-language', language);
  const url = new URL(location.href);
  url.searchParams.set('lang', language);
  history.replaceState(history.state, '', url);
  window.dispatchEvent(new Event('jfe-language'));
}

export function translatePage() {
  // Bind to the English HTML once. Inline links, emphasis and open panels keep their identity.
  const bindings: Array<() => void> = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const text = walker.currentNode as Text;
    const original = text.data;
    const key = original.trim();
    if (
      messages[key] &&
      !text.parentElement?.closest('[data-trace-explorer]')
    ) {
      bindings.push(() => {
        if (text.isConnected) text.data = original.replace(key, t(key));
      });
    }
  }
  for (const attribute of ['alt', 'aria-label', 'title']) {
    document.querySelectorAll('[' + attribute + ']').forEach((element) => {
      const original = element.getAttribute(attribute)!;
      if (messages[original])
        bindings.push(() => element.setAttribute(attribute, t(original)));
    });
  }
  const title = document.title;
  const description = document.querySelector<HTMLMetaElement>(
    'meta[name="description"]',
  );
  const originalDescription = description?.content;
  function apply() {
    document.documentElement.lang = language;
    document.title = t(title);
    if (description && originalDescription)
      description.content = t(originalDescription);
    bindings.forEach((update) => update());
  }
  onLanguageChange(apply);
  apply();
}
