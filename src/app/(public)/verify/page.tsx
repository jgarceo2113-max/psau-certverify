const VerifyPage = ({
  searchParams,
}: {
  searchParams: { userId?: string; secret?: string };
}) => {
  const { userId, secret } = searchParams;

  if (!userId || !secret) {
    return <p>Invalid email link. Please try again.</p>;
  }

  return (
    <div>
      <h1>Welcome, user {userId}</h1>
      <p>Secret: {secret}</p>
    </div>
  );
};

export default VerifyPage;
