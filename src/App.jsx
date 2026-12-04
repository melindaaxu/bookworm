import { Link, NavLink, Routes, Route, useLocation, useNavigate } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import ResetPassword from './pages/resetPassword.jsx'
import Book from "./pages/Book.jsx";
import Library from "./pages/Library.jsx";
import Friends from "./pages/Friends.jsx";
import Rank from "./pages/Rank.jsx";
import Review from "./pages/Review.jsx";
import Profile from "./pages/Profile.jsx";
import "./App.css";

import ProtectedRoute from "./ProtectedRoute.jsx";

export default function App() {
  // [GenAI Use] Model: Claude Opus 5.5
  // [GenAI Use] Prompt: "Role: React developer. Context: my app allows users to search and rank books, and users stay logged in with a token saved in the browser. Task: in src/App.jsx, make the nav bar show only log in and sign up when not logged in. Log out should remove the token and take them to the login page. Criteria: Do not change the preexisting nav setup. Do not change code outside of App.jsx. Write the code and keep it minimal."
  // [GenAI Use] LLM Response Start
  // Re-read the token on every page change so the nav matches login state
  useLocation();
  const navigate = useNavigate();
  const loggedIn = Boolean(localStorage.getItem("token"));

  const logOut = () => {
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  };
  // [GenAI Use] LLM Response End

  return (
    <>
      <header className="site-header">
        <Link to="/" className="brand">Bookworm</Link>
        <nav aria-label="Main navigation">
          {/* [GenAI Use] Model: Claude Opus 5.5 (same prompt as the token and log out code above) */}
          {/* [GenAI Use] LLM Response Start */}
          {loggedIn ? (
            <>
              <NavLink to="/" end>Home</NavLink>
              <NavLink to="/review">New post</NavLink>
              <NavLink to="/me/books">My Books</NavLink>
              <NavLink to="/friends">Friends</NavLink>
              <button type="button" className="nav-button" onClick={logOut}>Log out</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Log in</NavLink>
              <NavLink to="/signup">Sign up</NavLink>
            </>
          )}
          {/* [GenAI Use] LLM Response End */}
          {/* [GenAI Use] Reflection: setting the token makes sense I wasn't sure on the syntax to do so previously. Nav buttons still work, and when im not logged in, it correctly only shows log in and sign in */}
        </nav>
      </header>
      <main className="page">
        <Routes>
          {/* Public */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/resetPassword" element={<ResetPassword />} />

          {/* Protected: need a login */}
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Home />} />
            <Route path="/books/:bookId" element={<Book />} />
            <Route path="/me/books" element={<Library />} />
            <Route path="/friends" element={<Friends />} />
            <Route path="/users/:username" element={<Profile />} />{/* [GenAI Use] Claude Opus 5.5, see search/follow prompt in server/models/User.js */}
            <Route path="/review" element={<Review />} />
            <Route path="/review/:bookId" element={<Review />} />
            <Route path="/rank/:bookId" element={<Rank />} />
          </Route>
          <Route path="*" element={
            <>
              <h1>Page not found</h1>
              <p>That page doesn't exist.</p>
              <Link to="/">Back to home</Link>
            </>
          } />
        </Routes>
      </main>
    </>
  );
}