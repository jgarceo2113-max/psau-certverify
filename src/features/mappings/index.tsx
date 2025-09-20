import { DataInput, DataTable, FieldMapping, Preview } from './component';
import { DataProvider, Placeholder } from './contexts';

const Mappings = () => {
  return (
    <div className='grid grid-cols-1 lg:grid-cols-6 gap-6'>
      <div className='lg:col-span-4 space-y-6'>
        <DataInput />
        <DataTable />
        <FieldMapping />
      </div>
      <div className='lg:col-span-2 order-first lg:order-last'>
        <div className='lg:sticky lg:top-8'>
          <Preview />
        </div>
      </div>
    </div>
  );
};

// Default placeholders (can be overridden)
export const DEFAULT_PLACEHOLDERS: Placeholder[] = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
];

const MappingsPage = () => (
  <DataProvider placeholders={DEFAULT_PLACEHOLDERS}>
    <Mappings />
  </DataProvider>
);

export { MappingsPage };
