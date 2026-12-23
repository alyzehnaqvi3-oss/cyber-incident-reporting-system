import { STATUS_COLORS } from "../../utils/constants";

export default function StatusBadge({ status }) {
  const color = STATUS_COLORS[status] || "#94a3b8";
  return (
    <span className="cy-badge" style={{ "--badge": color }}>
      <i />{status}
    </span>
  );
}
