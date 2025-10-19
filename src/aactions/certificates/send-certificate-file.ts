"use server";

import { createSessionClient } from "@/lib/server/appwrite";
import nodemailer from "nodemailer";
import { VoidActionResponse } from "../shared/types";
import { getEnv, getSMTPEnv } from "../shared/utils";
import { getCertificateFiles } from "./get-certificate-file";

export async function sendCertificateEmail({
  recipient,
  subject,
  html,
  certificateId,
  format = "pdf",
}: {
  recipient: string;
  subject: string;
  html: string;
  certificateId: string;
  format?: string;
}): Promise<VoidActionResponse> {
  try {
    console.log("1. Getting SMTP config");
    const { hostname, port, username, password, sender } = getSMTPEnv();

    console.log("2. Creating session client");
    const { storage, databases } = await createSessionClient();

    console.log("3. Getting env");
    const { databaseId, certificates, certificatesBucket } = getEnv();

    console.log("4. Fetching certificate:", certificateId);
    const res = await getCertificateFiles(
      storage,
      databases,
      databaseId,
      certificates,
      certificateId,
      certificatesBucket,
      format,
    );

    if (!res.ok || !res.data) {
      return { ok: false, error: res.error || "Certificate not found" };
    }

    console.log("5. Certificate fetch result:", res.ok);
    const { fileBuffer, filename } = res.data;

    // Send email with attachment
    const transporter = nodemailer.createTransport({
      host: hostname,
      port: parseInt(port),
      secure: port === "465",
      auth: {
        user: username,
        pass: password,
      },
    });

    await transporter.sendMail({
      from: sender,
      to: recipient,
      subject,
      html,
      attachments: [
        {
          filename,
          content: Buffer.from(fileBuffer),
        },
      ],
    });

    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message ?? "Failed to send email" };
  }
}
