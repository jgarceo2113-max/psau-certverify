"use server";
import { cookies } from "next/headers";
import {
  Account,
  Client,
  Databases,
  Functions,
  Health,
  Storage,
  Users,
} from "node-appwrite";

export async function createFunctionClient() {
  const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT;
  const project = process.env.NEXT_PUBLIC_APPWRITE_PROJECT;
  const key = process.env.NEXT_FN_APPWRITE_KEY;

  if (!endpoint) {
    throw new Error("NEXT_PUBLIC_APPWRITE_ENDPOINT is not defined");
  }
  if (!project) {
    throw new Error("NEXT_PUBLIC_APPWRITE_PROJECT is not defined");
  }
  if (!key) {
    throw new Error("NEXT_FN_APPWRITE_KEY is not defined");
  }

  const client = new Client()
    .setEndpoint(endpoint)
    .setProject(project)
    .setKey(key);

  return {
    get functions() {
      return new Functions(client);
    },
  };
}

export async function createAdminClient() {
  const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT;
  const project = process.env.NEXT_PUBLIC_APPWRITE_PROJECT;
  const key = process.env.NEXT_APPWRITE_KEY;

  if (!endpoint) {
    throw new Error("NEXT_PUBLIC_APPWRITE_ENDPOINT is not defined");
  }
  if (!project) {
    throw new Error("NEXT_PUBLIC_APPWRITE_PROJECT is not defined");
  }
  if (!key) {
    throw new Error("NEXT_APPWRITE_KEY is not defined");
  }

  const client = new Client()
    .setEndpoint(endpoint)
    .setProject(project)
    .setKey(key);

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
  const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT;
  const project = process.env.NEXT_PUBLIC_APPWRITE_PROJECT;

  if (!endpoint) {
    throw new Error("NEXT_PUBLIC_APPWRITE_ENDPOINT is not defined");
  }
  if (!project) {
    throw new Error("NEXT_PUBLIC_APPWRITE_PROJECT is not defined");
  }

  const client = new Client().setEndpoint(endpoint).setProject(project);

  const session = (await cookies()).get(
    process.env.APPWRITE_COOKIE_NAME ?? "aw-certverify",
  );

  if (!session || !session.value) {
    throw new Error("No session");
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
