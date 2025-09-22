'use server';

import { LoginFormData } from '@/features/auth/login/login-form';
import { SignupFormData } from '@/features/auth/signup/signup-schema';
import { createAdminClient, createSessionClient } from '@/lib/server/appwrite';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ID } from 'node-appwrite';

const COOKIE_NAME = process.env.APPWRITE_COOKIE_NAME ?? 'aw-certverify';

export async function getLoggedInUser() {
  try {
    const { account } = await createSessionClient();
    return await account.get();
  } catch (err) {
    return null;
  }
}

export async function sendVerificationEmail() {
  try {
    const { account } = await createSessionClient();

    await account.createVerification({
      url: `${process.env.NEXT_PUBLIC_APP_BASE_URL!}/verify`,
    });
  } catch (error) {
    throw error;
  }
}

export async function loginWithEmail(data: LoginFormData) {
  const { email, password, rememberMe } = data;
  try {
    const { account } = await createAdminClient();

    const session = await account.createEmailPasswordSession({
      email,
      password,
    });

    (await cookies()).set(COOKIE_NAME, session.secret, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      maxAge: rememberMe ? 60 * 60 * 24 * 30 : undefined,
    });

    return { ok: true };
  } catch (error: any) {
    return { ok: false, error: error.message ?? 'Login failed' };
  }
}

export async function signupWithEmail(data: SignupFormData) {
  const { fullName, email, password } = data;

  try {
    const { account, users } = await createAdminClient();

    const user = await account.create({
      userId: ID.unique(),
      email,
      password,
      name: fullName,
    });

    await users.updateLabels({ userId: user.$id, labels: ['user'] });

    redirect('/login');
  } catch (error: any) {
    if (
      error.message === 'NEXT_REDIRECT' ||
      error.digest?.startsWith('NEXT_REDIRECT')
    ) {
      return;
    }
    return { ok: false, error: error.message ?? 'Sign up failed' };
  }
}

export async function logOut() {
  try {
    const { account } = await createSessionClient();

    (await cookies()).delete(COOKIE_NAME);
    await account.deleteSession({ sessionId: 'current' });

    redirect('/login');
  } catch (error: any) {
    if (
      error.message === 'NEXT_REDIRECT' ||
      error.digest?.startsWith('NEXT_REDIRECT')
    ) {
      return;
    }
    return { ok: false, error: error.message ?? 'Logout failed' };
  }
}
