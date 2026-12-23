import { ClipboardList } from "lucide-react";

export default function EmptyState({ icon: Icon = ClipboardList, title = "Nothing here yet", text, action }) {
  return (
    <div className="cy-empty text-center">
      <span className="cy-empty-icon"><Icon size={26} /></span>
      <h6 className="mt-3 mb-1">{title}</h6>
      {text && <p className="cy-muted small mb-3">{text}</p>}
      {action}
    </div>
  );
}
