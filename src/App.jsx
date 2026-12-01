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
  // Re-read the token on every page change so the nav matches login state
  useLocation();
  const navigate = useNavigate();
  const loggedIn = Boolean(localStorage.getItem("token"));

  const logOut = () => {
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  };

  return (
    <>
      <header className="site-header">
        <Link to="/" className="brand">Bookworm</Link>
        <nav aria-label="Main navigation">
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
            <Route path="/users/:username" element={<Profile />} />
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