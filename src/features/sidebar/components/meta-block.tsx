'use client';

import { usePathname } from 'next/navigation';
import { PageMeta } from '../config';

const MetaBlock = () => {
  const pathname = usePathname();
  const page = PageMeta[pathname];

  if (!page) return null;

  return (
    <section className='mb-8' aria-labelledby='pageTitle'>
      <header>
        <h1 id='pageTitle' className='mb-0 text-3xl font-semibold'>
          {page.title}
        </h1>
        <p className='text-muted-foreground'>{page.description}</p>
      </header>
    </section>
  );
};

export { MetaBlock };
