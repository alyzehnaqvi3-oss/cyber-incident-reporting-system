import { SEVERITY_COLORS } from "../../utils/constants";

export default function SeverityBadge({ severity }) {
  const color = SEVERITY_COLORS[severity] || "#94a3b8";
  return <span className="cy-sev" style={{ "--badge": color }}>{severity}</span>;
}
