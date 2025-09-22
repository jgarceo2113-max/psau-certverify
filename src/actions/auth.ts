"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ID } from "node-appwrite";
import type { LoginFormData } from "@/features/auth/login/login-form";
import type { SignupFormData } from "@/features/auth/signup/signup-schema";
import { createAdminClient, createSessionClient } from "@/lib/server/appwrite";

const COOKIE_NAME = process.env.APPWRITE_COOKIE_NAME ?? "aw-certverify";
const BASE_URL = process.env.NEXT_PUBLIC_APP_BASE_URL;

export async function getLoggedInUser() {
  try {
    const { account } = await createSessionClient();
    return await account.get();
  } catch {
    return null;
  }
}

export async function sendVerificationEmail() {
  try {
    if (!BASE_URL) {
      throw new Error("NEXT_PUBLIC_APP_BASE_URL is not defined");
    }

    const { account } = await createSessionClient();
    await account.createVerification({
      url: `${BASE_URL}/verify`,
    });
    return { ok: true };
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to send verification email";
    return { ok: false, error: message };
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
      sameSite: "strict",
      maxAge: rememberMe ? 60 * 60 * 24 * 30 : undefined,
    });

    return { ok: true };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Login failed";
    return { ok: false, error: message };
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
    await users.updateLabels({ userId: user.$id, labels: ["user"] });
    redirect("/login");
  } catch (error: unknown) {
    // Handle Next.js redirect errors
    if (
      error instanceof Error &&
      (error.message === "NEXT_REDIRECT" ||
        // biome-ignore lint/suspicious/noExplicitAny: Next.js redirect errors have digest property not in Error type
        (error as any).digest?.startsWith("NEXT_REDIRECT"))
    ) {
      return;
    }

    const message = error instanceof Error ? error.message : "Sign up failed";
    return { ok: false, error: message };
  }
}

export async function logOut() {
  try {
    const { account } = await createSessionClient();

    (await cookies()).delete(COOKIE_NAME);
    await account.deleteSession({ sessionId: "current" });

    redirect("/login");
  } catch (error: unknown) {
    // Handle Next.js redirect errors
    if (
      error instanceof Error &&
      (error.message === "NEXT_REDIRECT" ||
        // biome-ignore lint/suspicious/noExplicitAny: Next.js redirect errors have digest property not in Error type
        (error as any).digest?.startsWith("NEXT_REDIRECT"))
    ) {
      return;
    }

    const message = error instanceof Error ? error.message : "Log out failed";
    return { ok: false, error: message };
  }
}
