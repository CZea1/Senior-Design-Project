import { withAuthenticator, WithAuthenticatorProps } from "@aws-amplify/ui-react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const REDIRECT_AFTER_AUTH_KEY = "redirectToHomeAfterAuth";

export function Login({ signOut, user }: WithAuthenticatorProps) {
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      return;
    }

    const shouldRedirect = sessionStorage.getItem(REDIRECT_AFTER_AUTH_KEY) === "true";
    if (shouldRedirect) {
      sessionStorage.removeItem(REDIRECT_AFTER_AUTH_KEY);
      navigate("/home", { replace: true });
    }
  }, [navigate, user]);

  const handleSignOut = async () => {
    sessionStorage.setItem(REDIRECT_AFTER_AUTH_KEY, "true");
    await Promise.resolve(signOut?.());
  };

  const displayName = user?.username || user?.signInDetails?.loginId || "Unknown user";

  return (
    <>
      <h1>Account</h1>
      <h2>Signed in as {displayName}</h2>
      <button onClick={handleSignOut}>Sign Out</button>
    </>
  );
}

export default withAuthenticator(Login);