import { Button, Modal } from "react-bootstrap";

export default function ConfirmModal({ show, title, body, confirmText = "Confirm", variant = "danger", busy, onConfirm, onHide }) {
  return (
    <Modal show={show} onHide={onHide} centered contentClassName="cy-modal">
      <Modal.Header closeButton closeVariant="white">
        <Modal.Title className="fs-5">{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body className="cy-text-soft">{body}</Modal.Body>
      <Modal.Footer>
        <Button variant="outline-secondary" onClick={onHide} disabled={busy}>Cancel</Button>
        <Button variant={variant} onClick={onConfirm} disabled={busy}>{busy ? "Please wait..." : confirmText}</Button>
      </Modal.Footer>
    </Modal>
  );
}
