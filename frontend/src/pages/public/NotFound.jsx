import { Link } from "react-router-dom";
import { Container } from "react-bootstrap";
import { ArrowLeft, ShieldQuestion } from "lucide-react";

export default function NotFound() {
  return (
    <section className="cy-page-hero" style={{ minHeight: "70vh" }}>
      <Container className="text-center position-relative">
        <span className="cy-empty-icon mx-auto"><ShieldQuestion size={30} /></span>
        <div className="cy-gradient-text display-3 fw-bold mt-3">404</div>
        <h1 className="h3">Page not found</h1>
        <p className="cy-muted">The page you are looking for does not exist or has been moved.</p>
        <Link to="/" className="btn btn-primary cy-btn mt-2"><ArrowLeft size={16} /> Back to home</Link>
      </Container>
    </section>
  );
}
