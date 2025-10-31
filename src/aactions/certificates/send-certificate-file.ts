"use server";

import { createSessionClient } from "@/lib/server/appwrite";
import sgMail from "@sendgrid/mail";
import { VoidActionResponse } from "../shared/types";
import { getEnv } from "../shared/utils";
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
    console.log("1. Setting SendGrid API key");
    const apiKey = process.env.SENDGRID_API_KEY;
    const sender = process.env.EMAIL_SENDER;

    if (!apiKey || !sender) {
      return { ok: false, error: "Missing SendGrid configuration" };
    }

    sgMail.setApiKey(apiKey);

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

    console.log("6. Sending email via SendGrid");
    await sgMail.send({
      from: sender,
      to: recipient,
      subject,
      html,
      attachments: [
        {
          content: Buffer.from(fileBuffer).toString("base64"),
          filename,
          type: format === "pdf" ? "application/pdf" : "image/png",
          disposition: "attachment",
        },
      ],
    });

    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message ?? "Failed to send email" };
  }
}
