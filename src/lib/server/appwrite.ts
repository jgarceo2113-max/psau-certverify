'use server';
import { Account, Client, Health, TablesDB, Users } from 'node-appwrite';

export async function createAdminClient() {
  const client = new Client()
    .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
    .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT!)
    .setKey(process.env.NEXT_APPWRITE_KEY!);

  return {
    get account() {
      return new Account(client);
    },

    get users() {
      return new Users(client);
    },

    get tables() {
      return new TablesDB(client);
    },

    get health() {
      return new Health(client);
    },
  };
}
