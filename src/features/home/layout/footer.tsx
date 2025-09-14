import { Brand } from '@/components/shared/branding';
import { FooterLinks } from '../components';
import { ContactLinks, NavLinks, ResourceLinks } from '../constants';

const Footer = () => {
  return (
    <footer className='bg-primary text-primary-foreground'>
      <div className='mx-auto px-4 py-25 sm:max-w-7xl'>
        <div className='grid grid-cols-1 gap-x-12 gap-y-5 xl:grid-cols-[24rem_1fr_1fr_1fr]'>
          {/* Branding */}
          <div className='flex flex-col space-y-3'>
            <Brand
              size='xl'
              variant='stacked'
              alignment='left'
              boxed
              showTagline
              forceInvert
            />
            <p className='text-sm'>
              Official certificate validation system of Pampanga State
              Agricultural University
            </p>
          </div>

          {/* Links sections */}
          <FooterLinks title='Quick Links' items={NavLinks} />
          <FooterLinks title='PSAU Resources' items={ResourceLinks} external />
          <FooterLinks title='Contact PSAU' items={ContactLinks} external />
        </div>

        <hr className='bg-background my-10' />

        <div className='flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between'>
          <p className='text-sm'>
            &copy; {new Date().getFullYear()}, Pampanga State Agricultural
            University
          </p>
        </div>
      </div>
    </footer>
  );
};

export { Footer };
