import { Link } from "react-router-dom";

export default function Signup() {
  return (
    <>
      <h1>Sign up</h1>
      <p>Account creation is coming soon.</p>
      <p>Already have an account? <Link to="/login">Log in</Link></p>
    </>
  );
}
