import { Check, X } from "lucide-react";
import { STATUS_FLOW } from "../../utils/constants";

export default function StatusStepper({ status }) {
  const rejected = status === "Rejected";
  const current = rejected ? 1 : STATUS_FLOW.indexOf(status);
  return (
    <div className="cy-stepper">
      {STATUS_FLOW.map((step, i) => {
        const isRejectStep = rejected && i === 1;
        const label = isRejectStep ? "Rejected" : step;
        let cls = "";
        if (isRejectStep) cls = "rejected";
        else if (i < current || (i === current && step === "Resolved")) cls = "done";
        else if (i === current) cls = "active";
        return (
          <div key={step} className={`cy-step ${cls}`}>
            <span className="cy-step-dot">{cls === "done" ? <Check size={13} strokeWidth={3} /> : isRejectStep ? <X size={13} strokeWidth={3} /> : i + 1}</span>
            <span className="cy-step-label">{label}</span>
          </div>
        );
      })}
    </div>
  );
}
