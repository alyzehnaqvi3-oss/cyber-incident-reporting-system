import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

// layout for the public website (home, awareness, login, register)
export default function PublicLayout() {
  return (
    <div className="cy-public">
      <Navbar />
      <main>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
