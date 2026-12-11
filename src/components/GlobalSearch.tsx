'use client';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

export type SearchItem = { href: string; label: string; kind: string; alt?: string };

const plain = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const MAX_RESULTS = 8;

/** Header search with autocomplete (ARIA combobox): countries, regions and pages. Press "/" to focus it. */
export default function GlobalSearch({ items, placeholder, noResults, resultsLabel }: {
  items: SearchItem[]; placeholder: string; noResults: string; resultsLabel: string;
}) {
  const router = useRouter();
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const indexed = useMemo(() => items.map((item) => ({ item, text: plain(`${item.label} ${item.alt ?? ''}`), start: plain(item.label) })), [items]);
  const results = useMemo(() => {
    const q = plain(query.trim());
    if (!q) return [];
    return indexed
      .filter((entry) => entry.text.includes(q))
      .sort((a, b) => Number(b.start.startsWith(q)) - Number(a.start.startsWith(q)))
      .slice(0, MAX_RESULTS)
      .map((entry) => entry.item);
  }, [indexed, query]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable);
      if (event.key === '/' && !typing && !event.metaKey && !event.ctrlKey && !event.altKey) { event.preventDefault(); input.current?.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const go = (item: SearchItem) => { setOpen(false); setQuery(''); input.current?.blur(); router.push(item.href); };
  const showList = open && query.trim().length > 0;
  const optionId = (i: number) => `${id}-option-${i}`;

  return (
    <div className="header-search">
      <svg className="search-icon" width="18" height="18" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M13 13l5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
      <input
        ref={input} type="text" role="combobox" autoComplete="off" spellCheck={false}
        aria-label={placeholder} placeholder={placeholder}
        aria-expanded={showList} aria-controls={`${id}-list`} aria-autocomplete="list"
        aria-activedescendant={showList && results.length ? optionId(active) : undefined}
        value={query}
        onChange={(e) => { setQuery(e.target.value); setActive(0); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive((a) => Math.min(a + 1, results.length - 1)); }
          else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
          else if (e.key === 'Enter' && showList && results[active]) { e.preventDefault(); go(results[active]); }
          else if (e.key === 'Escape') { setOpen(false); setQuery(''); }
        }}
      />
      <ul id={`${id}-list`} role="listbox" aria-label={resultsLabel} className="search-results" hidden={!showList}>
        {results.map((item, i) => (
          <li key={item.href} id={optionId(i)} role="option" aria-selected={i === active} className={i === active ? 'active' : undefined}
            onMouseDown={(e) => { e.preventDefault(); go(item); }} onMouseEnter={() => setActive(i)}>
            <div>{item.label}</div><small>{item.kind}</small>
          </li>
        ))}
      </ul>
      <div className="sr-only" role="status">{showList ? (results.length ? `${results.length} ${resultsLabel}` : noResults) : ''}</div>
      {showList && results.length === 0 && <div className="search-empty" aria-hidden="true">{noResults}</div>}
    </div>
  );
}
