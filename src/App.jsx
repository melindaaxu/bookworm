import { Routes, Route } from "react-router-dom";
import Login from "./login.jsx";
//import Home from "./home";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      {/* <Route path="/home" element={<Home />} /> */}
    </Routes>
  )
}