import { ResetForm } from "@/features/password-reset";

const ResetPasswordPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ userId?: string; secret?: string; expire?: string }>;
}) => {
  const { userId, secret, expire } = await searchParams;

  if (!userId || !secret) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-muted/30">
        <p className="text-destructive text-center">
          Invalid or expired recovery link.
        </p>
      </div>
    );
  }

  if (expire) {
    const expiresAt = new Date(decodeURIComponent(expire));
    const now = new Date();

    if (now > expiresAt) {
      return (
        <div className="flex items-center justify-center min-h-screen bg-muted/30">
          <p className="text-destructive text-center">
            This recovery link has expired. Please request a new one.
          </p>
        </div>
      );
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-muted/30">
      <ResetForm userId={userId} secret={secret} />
    </div>
  );
};

export default ResetPasswordPage;
