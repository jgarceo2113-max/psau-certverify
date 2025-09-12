const AuthLayout = ({ children }: Readonly<{ children: React.ReactNode }>) => {
  return (
    <main className='flex min-h-screen flex-col items-center justify-center space-y-3 py-15'>
      {children}
    </main>
  );
};

export default AuthLayout;
