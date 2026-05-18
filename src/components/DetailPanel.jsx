import { CheckCircle2, RotateCcw, Send, Trash2, XCircle } from "lucide-react";
import { canAcknowledge, isCurrentApprover } from "../features/approvals/workflow.js";
import { getSlaStatus } from "../features/sla/slaStatus.js";
import { formatCurrency, formatDateTime, formatPercent } from "../utils/format.js";
import { StatusBadge } from "./StatusBadge.jsx";
import { StepBadge } from "./StepBadge.jsx";

export function DetailPanel({ estimation, user, slaConfig, onClose, onAction }) {
  if (!estimation) return null;

  const currentStep = estimation.approvalChain[estimation.currentStepIndex];
  const actionRequired = isCurrentApprover(user, estimation);
  const isFinalStep = estimation.currentStepIndex === estimation.approvalChain.length - 1;
  const sla = getSlaStatus(estimation, slaConfig);
  const isRevision = estimation.sourceType === "revision" && estimation.sourceEstNo;

  const askComment = (message) => window.prompt(message, "") ?? "";
  const submitAction = (action) => {
    const needsComment = ["return", "reject"].includes(action);
    const comment = needsComment ? askComment(action === "return" ? "เหตุผลที่ Return" : "เหตุผลที่ Reject") : "";
    if (needsComment && !comment.trim()) return;
    onAction(estimation, action, comment);
  };

  return (
    <aside className="detail-panel">
      <div className="detail-header">
        <div>
          <strong>{estimation.estNo}</strong>
          {isRevision && <span className="mini-pill revision-source-pill detail-source-pill">Revise from - {estimation.sourceEstNo}</span>}
          {!isRevision && estimation.secondary && <span className="mini-pill alt-pill detail-source-pill">From - {estimation.secondary}</span>}
          <span>{estimation.customer}</span>
        </div>
        <button type="button" onClick={onClose}>
          <XCircle size={18} />
        </button>
      </div>

      <div className="detail-body">
        <StatusBadge status={estimation.status} />
        <h2>{estimation.project}</h2>
        <div className="detail-grid">
          <Metric label="Project Value" value={formatCurrency(estimation.projectValue)} />
          <Metric label="Margin" value={formatPercent(estimation.margin)} />
          <Metric label="Payback" value={`${estimation.paybackMonths} เดือน`} />
          <Metric label="Contract" value={`${estimation.contractMonths} เดือน`} />
        </div>

        <section className="detail-section">
          <h3>Approval Chain</h3>
          <div className="timeline-panel">
            {estimation.approvalChain.map((step, index) => {
              const detail = getApprovalStepDetail(step, index, estimation.currentStepIndex);
              const detailDate = getApprovalStepDate(step, index, estimation.currentStepIndex);
              return (
                <div key={`${step.level}-${index}`} className="timeline-row">
                  <StepBadge step={step} active={index === estimation.currentStepIndex} muted={index > estimation.currentStepIndex && ["pending", "returned"].includes(step.status)} />
                  <div>
                    <strong>{step.approverName}</strong>
                    {detail && <span className={step.status === "returned" ? "return-detail" : ""}>{detail}</span>}
                    {detailDate && <small>{formatDateTime(detailDate)}</small>}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="detail-section">
          <h3>Current State</h3>
          <p>{getCurrentStateText(estimation, currentStep, sla)}</p>
        </section>

        <section className="detail-section">
          <h3>History</h3>
          <div className="history-list">
            {estimation.history.map((entry, index) => (
              <div key={`${entry.type}-${entry.at}-${index}`}>
                <div className="history-main">
                  <strong>{entry.type}</strong>
                </div>
                <div className="history-meta">
                  <span className="history-actor">{entry.byName}</span>
                  <time dateTime={entry.at}>{formatDateTime(entry.at)}</time>
                </div>
                {entry.comment && <p>{entry.comment}</p>}
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="detail-actions">
        {actionRequired && (
          <>
            <button type="button" className="primary-button" onClick={() => submitAction(isFinalStep ? "approve" : "verify")}>
              <CheckCircle2 size={16} />
              {isFinalStep ? "Approve" : "Verify"}
            </button>
            <button type="button" className="warning-button" onClick={() => submitAction("return")}>
              <RotateCcw size={16} />
              Return
            </button>
            <button type="button" className="danger-button" onClick={() => submitAction("reject")}>
              <XCircle size={16} />
              Reject
            </button>
          </>
        )}
        {canAcknowledge(user, estimation) && (
          <button type="button" className="primary-button" onClick={() => onAction(estimation, "acknowledge")}>
            <Send size={16} />
            Acknowledge
          </button>
        )}
        {estimation.deleted ? (
          <button type="button" className="warning-button" onClick={() => onAction(estimation, "undelete")}>
            <RotateCcw size={16} />
            Undelete
          </button>
        ) : (
          <button type="button" className="ghost-button" onClick={() => onAction(estimation, "delete")}>
            <Trash2 size={16} />
            Delete
          </button>
        )}
      </div>
    </aside>
  );
}

function Metric({ label, value }) {
  return (
    <div className="detail-metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function getApprovalStepDetail(step, index, currentStepIndex) {
  if (step.status === "returned") {
    return step.comment ? `Return: ${step.comment}` : "Return กลับไปขั้นก่อนหน้า";
  }

  if (step.status === "rejected") {
    return step.comment ? `Reject: ${step.comment}` : "Rejected";
  }

  if (step.status === "approved") {
    return step.comment || "อนุมัติแล้ว";
  }

  if (step.status === "verified") {
    return step.comment || "Verified";
  }

  if (index === currentStepIndex) {
    if (step.returnedFrom) {
      const source = step.returnedFrom.fromLevel ? `จาก ${step.returnedFrom.fromLevel}` : "จากขั้นถัดไป";
      return step.returnedFrom.comment ? `รอพิจารณา · Return ${source}: ${step.returnedFrom.comment}` : `รอพิจารณา · Return ${source}`;
    }
    return "รอพิจารณา";
  }

  return step.comment ?? "";
}

function getApprovalStepDate(step, index, currentStepIndex) {
  if (step.signedAt) return step.signedAt;
  if (index === currentStepIndex && step.returnedFrom?.at) return step.returnedFrom.at;
  return undefined;
}

function getCurrentStateText(estimation, currentStep, sla) {
  if (estimation.status === "rejected") {
    const rejectedStep = estimation.approvalChain.find((step) => step.status === "rejected");
    return rejectedStep ? `ถูก Reject โดย ${rejectedStep.level} · ${rejectedStep.approverName}` : "เอกสารถูก Reject แล้ว";
  }

  if (estimation.status === "approved") {
    return "เอกสารอนุมัติแล้ว · รอ Ack";
  }

  if (estimation.status === "acknowledged") {
    return "เอกสารอนุมัติและ Ack แล้ว";
  }

  if (estimation.status === "returned") {
    return "เอกสารถูก Return แล้ว · รอแก้ไข/ส่งกลับ";
  }

  if (currentStep) {
    return `รอ ${currentStep.level} · ${currentStep.approverName} · SLA ${sla.daysInStep} วัน`;
  }

  return "เอกสารยังไม่อยู่ใน approval queue";
}
