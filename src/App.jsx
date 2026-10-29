import { Routes, Route } from "react-router-dom";
import Login from "./login.jsx";
import SignUp from "./signup.jsx";
import ResetPassword from './resetPassword.jsx'
//import Home from "./home";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/signup" element={<SignUp />} />ßß
      <Route path="/resetPassword" element={<ResetPassword />} />
      {/* <Route path="/home" element={<Home />} /> */}
    </Routes>
  )
}