/** Inline SVG icons (inherit the text colour), used instead of arrow, play and close characters that some systems draw as emoji. */
const STROKE = {
  'arrow-right': 'M3 8h10M9 4l4 4-4 4',
  'arrow-left': 'M13 8H3M7 4L3 8l4 4',
  'arrow-up-right': 'M5 11l6-6M6 5h5v5',
  'arrow-down': 'M8 3v10M4 9l4 4 4-4',
  'arrow-up': 'M8 13V3M4 7l4-4 4 4',
  close: 'M4 4l8 8M12 4l-8 8',
} as const;
const FILLED = {
  play: 'M4 2.5v11l9-5.5z',
  pause: 'M4 3h3v10H4zM9 3h3v10H9z',
} as const;

export type IconName = keyof typeof STROKE | keyof typeof FILLED;

export default function Icon({ name }: { name: IconName }) {
  return (
    <svg className="icon" viewBox="0 0 16 16" width="1em" height="1em" aria-hidden="true" focusable="false">
      {name in STROKE
        ? <path d={STROKE[name as keyof typeof STROKE]} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        : <path d={FILLED[name as keyof typeof FILLED]} fill="currentColor" />}
    </svg>
  );
}
