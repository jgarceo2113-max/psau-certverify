'use server';
import { cookies } from 'next/headers';
import {
  Account,
  Client,
  Databases,
  Health,
  Storage,
  Users,
} from 'node-appwrite';

export async function createAdminClient() {
  const client = new Client()
    .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
    .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT!)
    .setKey(process.env.NEXT_APPWRITE_KEY!);

  return {
    get storage() {
      return new Storage(client);
    },

    get account() {
      return new Account(client);
    },

    get users() {
      return new Users(client);
    },

    get databases() {
      return new Databases(client);
    },

    get health() {
      return new Health(client);
    },
  };
}

export async function createSessionClient() {
  const client = new Client()
    .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
    .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT!);

  const session = (await cookies()).get(
    process.env.APPWRITE_COOKIE_NAME ?? 'aw-certverify',
  );
  if (!session || !session.value) {
    throw new Error('No session');
  }

  client.setSession(session.value);

  return {
    get account() {
      return new Account(client);
    },
    get databases() {
      return new Databases(client);
    },
    get storage() {
      return new Storage(client);
    },
  };
}
