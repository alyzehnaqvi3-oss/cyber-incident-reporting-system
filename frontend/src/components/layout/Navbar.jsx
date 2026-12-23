import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Container, Nav, Navbar as BsNavbar } from "react-bootstrap";
import { ArrowRight, LayoutDashboard } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Logo from "../common/Logo";

export default function Navbar() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [expanded, setExpanded] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // navbar gets a background after the user scrolls a bit
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // close mobile menu when page changes
  useEffect(() => {
    setExpanded(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <BsNavbar expand="lg" fixed="top" expanded={expanded} onToggle={setExpanded} className={`cy-navbar ${scrolled || expanded ? "scrolled" : ""}`}>
      <Container>
        <Logo />
        <BsNavbar.Toggle aria-controls="main-nav" className="border-0 shadow-none" />
        <BsNavbar.Collapse id="main-nav">
          <Nav className="mx-auto gap-lg-2">
            <Nav.Link as={NavLink} to="/" end>Home</Nav.Link>
            <Nav.Link href="/#how-it-works">How it works</Nav.Link>
            <Nav.Link href="/#categories">Incident types</Nav.Link>
            <Nav.Link as={NavLink} to="/awareness">Cyber safety</Nav.Link>
          </Nav>
          <div className="d-flex flex-column flex-lg-row gap-2 mt-3 mt-lg-0">
            {user ? (
              <Link to="/dashboard" className="btn btn-primary cy-btn"><LayoutDashboard size={16} /> Go to dashboard</Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-link cy-nav-login">Sign in</Link>
                <Link to="/register" className="btn btn-primary cy-btn">Report an incident <ArrowRight size={16} /></Link>
              </>
            )}
          </div>
        </BsNavbar.Collapse>
      </Container>
    </BsNavbar>
  );
}
