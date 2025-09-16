import { getLoggedInUser } from '@/actions';
import { getUserSettings } from '@/actions/settings';
import { SettingsProvider, ThemeProvider, UserProvider } from '@/contexts';
import { FontLoader } from '@/features/settings/components';
import { DefaultSettingsValue } from '@/features/settings/stores/use-settings-store';
import { Settings } from '@/features/settings/types';
import { redirect } from 'next/navigation';
import { Toaster } from 'sonner';
import '../fonts.css';

const PrivateRouteLayout = async ({
  children,
}: Readonly<{ children: React.ReactNode }>) => {
  const user = await getLoggedInUser();
  if (!user) redirect('/login');

  let settings: Settings | undefined = undefined;
  const res = await getUserSettings(user);
  if (res.ok) settings = res.settings;

  return (
    <UserProvider initialUser={user}>
      <ThemeProvider
        defaultTheme={DefaultSettingsValue.preferences.theme}
        attribute='class'
        enableSystem
      >
        <FontLoader />
        <SettingsProvider initialSettings={settings}>
          <Toaster
            duration={8000}
            expand={false}
            position='bottom-right'
            richColors
            style={{ fontFamily: 'inherit' }}
          />
          <>{children}</>
        </SettingsProvider>
      </ThemeProvider>
    </UserProvider>
  );
};

export default PrivateRouteLayout;
