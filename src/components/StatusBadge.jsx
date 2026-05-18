import { CheckCircle2, Clock3, FilePenLine, RotateCcw, XCircle, Bell } from "lucide-react";

const statusMap = {
  draft: { label: "DRAFT", className: "badge badge-neutral", icon: FilePenLine },
  pending: { label: "PENDING", className: "badge badge-blue", icon: Clock3 },
  returned: { label: "RETURNED", className: "badge badge-amber", icon: RotateCcw },
  rejected: { label: "REJECTED", className: "badge badge-red", icon: XCircle },
  approved: { label: "APPROVED", className: "badge badge-green", icon: CheckCircle2 },
  acknowledged: { label: "ACKED", className: "badge badge-purple", icon: Bell },
  verified: { label: "VERIFIED", className: "badge badge-green", icon: CheckCircle2 },
};

export function StatusBadge({ status, compact = false }) {
  const item = statusMap[status] ?? statusMap.draft;
  const Icon = item.icon;

  return (
    <span className={item.className}>
      <Icon size={compact ? 12 : 14} />
      {item.label}
    </span>
  );
}
