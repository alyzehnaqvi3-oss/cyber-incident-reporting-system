import { useState } from "react";
import { Form, InputGroup } from "react-bootstrap";
import { Eye, EyeOff, Lock } from "lucide-react";

export default function PasswordInput({ value, onChange, placeholder = "Enter password", autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <InputGroup className="cy-input-group">
      <InputGroup.Text><Lock size={16} /></InputGroup.Text>
      <Form.Control type={show ? "text" : "password"} value={value} onChange={onChange} placeholder={placeholder} required minLength={8} autoComplete={autoComplete} />
      <button type="button" className="btn cy-eye" onClick={() => setShow(s => !s)} aria-label={show ? "Hide password" : "Show password"}>
        {show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </InputGroup>
  );
}
