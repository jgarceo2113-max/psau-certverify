"use client";

import { CircleCheckIcon, CircleXIcon } from "lucide-react";
import { useShallow } from "zustand/react/shallow";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { formatToReadableTimestamp } from "@/lib/utils";
import { useVerifyStore } from "./verification-method/store/verifyStore";
import type { CertificateData } from "./verification-method/types/types";

const ValidDialog = ({
  data,
}: {
  data: NonNullable<CertificateData["data"]>;
}) => (
  <div className="flex flex-col items-center justify-center">
    <CircleCheckIcon
      size={85}
      className="stroke-background text-green-800 dark:text-green-400"
      fill="currentColor"
    />
    <p
      id="verification-description"
      className="text-xl font-bold text-green-800 dark:text-green-400"
    >
      Certificate is Valid
    </p>
    <div className="mt-5 w-full rounded-md border border-green-800/30 bg-green-800/20 p-3 text-sm text-green-800 dark:border-green-400/30 dark:bg-green-400/20 dark:text-green-400">
      <div className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
        <span className="font-semibold">Holder Name:</span>
        <span>{data.holderName}</span>
        <span className="font-semibold">Certificate ID:</span>
        <span>{data.id}</span>
        <span className="font-semibold">Issuance Date:</span>
        <span>{formatToReadableTimestamp(data.issuanceDate)}</span>
        <span className="font-semibold">Issuer ID:</span>
        <span>{data.issuer}</span>
      </div>
    </div>
  </div>
);
ValidDialog.displayName = "ValidUI";

const RevokedDialog = ({
  data,
}: {
  data: NonNullable<CertificateData["data"]>;
}) => (
  <div className="flex flex-col items-center justify-center">
    <CircleXIcon
      size={85}
      className="stroke-background text-destructive"
      fill="currentColor"
    />
    <p
      id="verification-description"
      className="text-destructive text-xl font-bold"
    >
      Certificate is Revoked
    </p>
    <div className="border-destructive/30 bg-destructive/20 text-destructive mt-5 w-full rounded-md border p-3 text-sm">
      <div className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
        <span className="font-semibold">Holder Name:</span>
        <span>{data.holderName}</span>
        <span className="font-semibold">Certificate ID:</span>
        <span>{data.id}</span>
        <span className="font-semibold">Issuance Date:</span>
        <span>{formatToReadableTimestamp(data.issuanceDate)}</span>
        <span className="font-semibold">Issuer ID:</span>
        <span>{data.issuer}</span>
      </div>
      <p className="mt-3 text-center text-xs">
        This certificate has been revoked. Please contact the admin office for
        details.
      </p>
    </div>
  </div>
);
RevokedDialog.displayName = "RevokeUI";

const InvalidDialog = ({ id }: { id?: CertificateData["id"] }) => (
  <div className="flex flex-col items-center justify-center">
    <CircleXIcon
      size={85}
      className="stroke-background text-destructive"
      fill="currentColor"
    />
    <p
      id="verification-description"
      className="text-destructive text-xl font-bold"
    >
      Certificate is Invalid
    </p>
    <div className="border-destructive/30 bg-destructive/20 text-destructive mt-5 w-full rounded-md border p-3 text-center text-sm">
      <p>
        This certificate does not exist in our records. If you think this is a
        mistake, please report it to the admin office.
      </p>
      <div className="mt-3">
        <p className="font-semibold">ID Not found</p>
        <span className="text-xs opacity-70">{id ?? ""}</span>
      </div>
    </div>
  </div>
);
InvalidDialog.displayName = "InvalidUI";

const ResultsDialog = () => {
  const { results, isActive, hideDialog } = useVerifyStore(
    useShallow((s) => ({
      results: s.results,
      isActive: s.displayResults,
      hideDialog: s.hideDialog,
    })),
  );

  return (
    <AlertDialog open={isActive} onOpenChange={hideDialog}>
      <AlertDialogContent className="sm:max-w-sm">
        <AlertDialogHeader>
          <AlertDialogTitle>Verification Results</AlertDialogTitle>
          <AlertDialogDescription aria-describedby="verification-description" />
        </AlertDialogHeader>
        {!results ||
        !results.validity ||
        (results.status !== "1" && results.status !== "-1") ? (
          <InvalidDialog id={results?.id} />
        ) : results.status === "1" ? (
          <ValidDialog data={results.data!} />
        ) : (
          <RevokedDialog data={results.data!} />
        )}
        <AlertDialogFooter>
          <AlertDialogCancel className="w-full">Close</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
ResultsDialog.displayName = "ResultsDialog";

export { ResultsDialog };
