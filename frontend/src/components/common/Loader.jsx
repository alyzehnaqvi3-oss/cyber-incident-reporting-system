import { Spinner } from "react-bootstrap";

export default function Loader({ text = "Loading...", full = false }) {
  return (
    <div className={`d-flex flex-column align-items-center justify-content-center gap-3 cy-muted ${full ? "cy-loader-full" : "py-5"}`}>
      <Spinner animation="border" variant="info" />
      <small>{text}</small>
    </div>
  );
}
