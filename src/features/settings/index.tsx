import { Tabs, TabsContent, TabsList } from '@/components/ui/tabs';
import { LockIcon, Settings2Icon, UserIcon } from 'lucide-react';
import { AppPreferences, DisplaySettings, TabsTrigger } from './components';

const SettingsPage = () => {
  return (
    <Tabs defaultValue='account'>
      <TabsList className='w-full mb-5'>
        <TabsTrigger value='account'>
          <UserIcon />
          Account
        </TabsTrigger>
        <TabsTrigger value='security'>
          <LockIcon />
          Security
        </TabsTrigger>
        <TabsTrigger value='preferences'>
          <Settings2Icon />
          Preferences
        </TabsTrigger>
      </TabsList>
      <TabsContent value='account'>Account</TabsContent>
      <TabsContent value='security'>SEcurty</TabsContent>
      <TabsContent value='preferences'>
        <div className='grid grid-cols-1 sm:grid-cols-2 gap-4 items-start'>
          <DisplaySettings />
          <AppPreferences />
        </div>
      </TabsContent>
    </Tabs>
  );
};

export { SettingsPage };
