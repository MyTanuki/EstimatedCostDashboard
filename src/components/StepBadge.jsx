import { Check, Clock3, X } from "lucide-react";

const stepStyle = {
  pending: { icon: Clock3, className: "step step-pending", label: "รอพิจารณา" },
  verified: { icon: Check, className: "step step-verified", label: "Verified" },
  approved: { icon: Check, className: "step step-approved", label: "Approved" },
  returned: { icon: ReturnLoopIcon, className: "step step-returned", label: "Returned" },
  rejected: { icon: X, className: "step step-rejected", label: "Rejected" },
};

const levelAbbreviations = {
  MANAGER: "MGR",
};

const compactLevelAbbreviations = {
  MANAGER: "M",
  MGMT: "MG",
  CLEVEL: "CL",
  CEO: "CEO",
};

export function StepBadge({ step, active, muted, compact }) {
  const item = stepStyle[step.status] ?? stepStyle.pending;
  const Icon = item.icon;
  const levelLabel = compact ? compactLevelAbbreviations[step.level] ?? step.level : levelAbbreviations[step.level] ?? step.level;

  return (
    <div className={`${item.className} ${active ? "step-active" : ""} ${muted ? "step-muted" : ""} ${compact ? "step-compact" : ""}`} title={`${step.level} · ${item.label}`}>
      <span className="step-icon">
        <Icon size={13} />
      </span>
      <span>
        <strong title={step.level}>{levelLabel}</strong>
        {!compact && <small>{item.label}</small>}
      </span>
    </div>
  );
}

function ReturnLoopIcon({ size = 13 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M18.6 5H9.6C6 5 3.1 7.9 3.1 11.5S6 18 9.6 18h7.7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.3 14.5 20.8 18l-6.5 3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
