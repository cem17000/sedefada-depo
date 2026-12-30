import { Fragment, useEffect, useState, type ReactNode } from 'react';
import type { Lang } from '../lib/i18n';
import { parseEcologyText } from '../lib/ecology';

function renderInlineText(text: string): ReactNode {
  return text.split(/(\*\*.*?\*\*)/g).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }

    return <Fragment key={index}>{part}</Fragment>;
  });
}

export function EcologyPage({ lang }: { lang: Lang }) {
  const [source, setSource] = useState<string>('');

  useEffect(() => {
    let active = true;
    const loadText = lang === 'tr'
      ? import('../../public/sedefada ekoloji 01?raw')
      : import('../../public/sedefada ecology 01?raw');

    loadText.then((module) => {
      if (active) setSource(module.default);
    });

    return () => {
      active = false;
    };
  }, [lang]);

  if (!source) {
    return (
      <div className="space-y-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse">
            <div className="h-48 bg-sedef-border/20 rounded-xl" />
          </div>
        ))}
      </div>
    );
  }

  const blocks = parseEcologyText(source);

  return (
    <article className="blog-card p-6 md:p-8">
      <div className="prose ecology-content max-w-none text-sedef-primary">
        {blocks.map((block, index) => {
          if (block.type === 'section') {
            return <h2 key={index}>{block.content}</h2>;
          }

          if (block.type === 'subsection') {
            return <h3 key={index}>{block.content}</h3>;
          }

          return <p key={index}>{renderInlineText(block.content)}</p>;
        })}
      </div>
    </article>
  );
}