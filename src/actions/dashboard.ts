import { getLoggedInUser } from ".";
import { getHealth } from "./health";
import {
  getIssuedCertificates,
  getPendingCertificates,
  getTemplateCount,
} from "./templates";

export async function getDashboardStats() {
  const user = await getLoggedInUser();

  const [templates, issued, pending, health] = await Promise.allSettled([
    getTemplateCount(user),
    getIssuedCertificates(user),
    getPendingCertificates(user),
    getHealth(),
  ]);

  return {
    templates:
      templates.status === "fulfilled"
        ? templates.value
        : { error: templates.reason },
    issuedCertificates:
      issued.status === "fulfilled" ? issued.value : { error: issued.reason },
    pendingCertificates:
      pending.status === "fulfilled"
        ? pending.value
        : { error: pending.reason },
    health:
      health.status === "fulfilled" ? health.value : { error: health.reason },
  };
}
