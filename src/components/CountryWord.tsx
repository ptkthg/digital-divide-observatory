import type { CSSProperties } from 'react';

const NARROW = 62;
const WIDE = 125;

/** Width axis (wdth) of the display font for a 0-100 value: no data stays at the regular width. */
export function widthFor(value: number | null | undefined) {
  if (value == null || !Number.isFinite(value)) return 100;
  return Math.round(NARROW + ((WIDE - NARROW) * Math.min(100, Math.max(0, value))) / 100);
}

/** Text whose letter width encodes the data: the more people online, the wider the letters. */
export default function CountryWord({ text, value, className }: { text: string; value: number | null | undefined; className?: string }) {
  const width = widthFor(value);
  const style: CSSProperties = { fontStretch: `${width}%`, fontVariationSettings: `'wdth' ${width}` };
  return <span className={className} style={style}>{text}</span>;
}
