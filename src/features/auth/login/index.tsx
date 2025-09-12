import { AuthCard, AuthFooter, AuthHeader } from '../components';
import { LoginForm } from './login-form';

const LoginPage = () => {
  return (
    <>
      <AuthHeader
        title='Login to your account!'
        subtitle='Welcome Back! Please enter your details.'
      />

      <AuthCard>
        <LoginForm />
      </AuthCard>

      <AuthFooter
        text="Don't have an account?"
        linkHref='/signup'
        linkText='Sign Up'
      />
    </>
  );
};

export { LoginPage };
