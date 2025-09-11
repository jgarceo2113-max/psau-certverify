import { Brand, BRAND_CONFIG } from '@/components/shared/branding';
import Head from 'next/head';

export default function Home() {
  return (
    <div className='p-8 min-h-screen'>
      <Head>
        <title>{BRAND_CONFIG.name} Font Showcase</title>
        <meta name='viewport' content='width=device-width, initial-scale=1.0' />
      </Head>
      <div className='max-w-6xl mx-auto'>
        <h1 className='text-3xl font-bold mb-6 text-primary dark:text-primary-foreground'>
          {BRAND_CONFIG.name} Font Showcase
        </h1>

        {/* Brand Component Variations */}
        <section className='mb-8'>
          <h2 className='text-2xl font-semibold mb-4 text-primary dark:text-primary-foreground'>
            Brand Component Variations
          </h2>
          <div className='space-y-6'>
            {/* Sizes */}
            <div>
              <h3 className='text-xl font-semibold mb-2'>Sizes</h3>
              <div className='grid grid-col-1 sm:grid-cols-2 gap-4'>
                {[true, false].map((isBoxed) => (
                  <div key={String(isBoxed)}>
                    {['xs', 'sm', 'md', 'lg', 'xl'].map((size) => (
                      <div key={size} className='mb-4 border'>
                        <div className='p-3 flex items-center justify-between'>
                          <Brand
                            size={size}
                            showTagline
                            forceInvert={false}
                            boxed={isBoxed}
                          />
                          <p className='size-3 p-4 flex items-center justify-center text-background bg-foreground rounded-full'>
                            {size}
                          </p>
                        </div>
                        <div className='p-3 bg-foreground flex items-center justify-between'>
                          <Brand
                            size={size}
                            showTagline
                            forceInvert={true}
                            boxed={isBoxed}
                          />
                          <p className='size-3 p-4 flex items-center justify-center text-foreground bg-background rounded-full'>
                            {size}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* Variants */}
            <div>
              <h3 className='text-xl font-semibold mb-2'>Variants</h3>
              <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                {[true, false].map((isBoxed) => (
                  <div key={String(isBoxed)} className='p-3 border'>
                    <p className='text-lg mb-2'>boxed: {String(isBoxed)}</p>
                    {['icon-only', 'stacked', 'horizontal'].map((variant) => (
                      <div key={variant} className='mb-4 border'>
                        <div className='p-3 flex items-center justify-between'>
                          <Brand
                            variant={variant}
                            boxed={isBoxed}
                            showTagline={variant !== 'icon-only'}
                            forceInvert={false}
                            className='mb-2 text-primary'
                          />
                          <p className='px-2 py-1 flex items-center justify-center text-background bg-foreground rounded-md'>
                            {variant}
                          </p>
                        </div>
                        <div className='p-3 bg-foreground flex items-center justify-between'>
                          <Brand
                            variant={variant}
                            boxed={isBoxed}
                            showTagline={variant !== 'icon-only'}
                            forceInvert={true}
                            className='text-primary-foreground'
                          />
                          <p className='px-2 py-1 flex items-center justify-center text-foreground bg-background rounded-md'>
                            {variant}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* <div>
              <h3 className='text-xl font-semibold mb-2 text-primary dark:text-primary-foreground'>
                Variants
              </h3>
              {['icon-only', 'stacked', 'horizontal'].map((variant) => (
                <div key={variant} className='mb-4'>
                  <Brand
                    variant={variant}
                    showTagline={variant !== 'icon-only'}
                    forceInvert={false}
                    className='mb-2 text-primary'
                  />
                  <Brand
                    variant={variant}
                    showTagline={variant !== 'icon-only'}
                    forceInvert={true}
                    className='text-primary-foreground'
                  />
                </div>
              ))}
            </div> */}

            {/* Alignments */}
            <div>
              <h3 className='text-xl font-semibold mb-2 text-primary dark:text-primary-foreground'>
                Alignments
              </h3>
              {['left', 'center', 'right'].map((alignment) => (
                <div key={alignment} className='mb-4'>
                  <Brand
                    alignment={alignment}
                    variant='stacked'
                    showTagline
                    forceInvert={false}
                    className='mb-2 text-primary'
                  />
                  <Brand
                    alignment={alignment}
                    variant='stacked'
                    showTagline
                    forceInvert={true}
                    className='text-primary-foreground'
                  />
                </div>
              ))}
            </div>

            {/* Boxed and Roundness */}
            <div>
              <h3 className='text-xl font-semibold mb-2 text-primary dark:text-primary-foreground'>
                Boxed & Roundness
              </h3>
              {['none', 'xs', 'sm', 'md', 'lg', 'xl', 'full'].map(
                (roundness) => (
                  <div key={roundness} className='mb-4'>
                    <Brand
                      boxed
                      roundness={roundness}
                      showTagline
                      forceInvert={false}
                      className='mb-2 text-primary'
                    />
                    <Brand
                      boxed
                      roundness={roundness}
                      showTagline
                      forceInvert={true}
                      className='text-primary-foreground'
                    />
                  </div>
                ),
              )}
            </div>
          </div>
        </section>

        {/* Font Weights */}
        <section className='mb-8'>
          <h2 className='text-2xl font-semibold mb-4 text-primary dark:text-primary-foreground'>
            Font Weights
          </h2>
          <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
            {[
              'font-thin',
              'font-extralight',
              'font-light',
              'font-normal',
              'font-medium',
              'font-semibold',
              'font-bold',
              'font-extrabold',
              'font-black',
            ].map((weight) => (
              <div className='mb-8'>
                {[
                  'text-xs',
                  'text-sm',
                  'text-base',
                  'text-lg',
                  'text-xl',
                  'text-2xl',
                  'text-3xl',
                  'text-4xl',
                ].map((size) =>
                  ['italic', ''].map((style) => (
                    <div className='mb-2'>
                      <p
                        key={`${weight}-${size}=${style}`}
                        className={`${weight} ${size} ${style} text-primary dark:text-primary-foreground`}
                      >
                        {weight} {size} {style}
                      </p>
                    </div>
                  )),
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
