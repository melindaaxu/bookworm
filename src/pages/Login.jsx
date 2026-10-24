import { Link } from "react-router-dom";

export default function Login() {
  return (
    <>
      <h1>Log in</h1>
      <p>Account sign-in is coming soon.</p>
      <p>New to Bookworm? <Link to="/signup">Sign up</Link></p>
    </>
  );
}
