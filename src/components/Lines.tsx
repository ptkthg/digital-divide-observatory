import { Fragment } from 'react';

/** Renders a string with "\n" as line breaks. */
export default function Lines({ text }: { text: string }) {
  return <>{text.split('\n').map((line, i) => <Fragment key={i}>{i > 0 && <br />}{line}</Fragment>)}</>;
}
