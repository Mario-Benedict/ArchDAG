'use client';

import { Fragment } from 'react';

export interface RichTextProps {
  text: string;
}

/**
 * Safely renders lightweight inline markdown (**bold** and `code`)
 * so technical explanations look clean and human-readable with zero raw asterisks.
 */
export function RichText({ text }: RichTextProps) {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);

  return (
    <>
      {tokens.map((token, idx) => {
        if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
          return (
            <strong key={idx} className="font-bold text-[#1E1915]">
              {token.slice(2, -2)}
            </strong>
          );
        }
        if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
          return (
            <code
              key={idx}
              className="rounded border border-[#E5DACB] bg-[#FAF6F0] px-1.5 py-0.5 font-mono text-[0.88em] font-semibold text-amber-900"
            >
              {token.slice(1, -1)}
            </code>
          );
        }
        return <Fragment key={idx}>{token}</Fragment>;
      })}
    </>
  );
}
