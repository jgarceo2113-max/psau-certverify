import { AuthCard, AuthFooter, AuthHeader } from '../components';
import { SignupForm } from './signup-form';

const SignupPage = () => {
  return (
    <>
      <AuthHeader
        title='Create an Account'
        subtitle='Join Us Today! Enter your details to get started'
      />

      <AuthCard>
        <SignupForm />
      </AuthCard>

      <AuthFooter
        text='Already have an account?'
        linkHref='/login'
        linkText='Log In'
      />
    </>
  );
};

export { SignupPage };
