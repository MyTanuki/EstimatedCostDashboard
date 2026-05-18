import { Bell, Copy, Trash2 } from "lucide-react";
import { detectMarginAnomaly } from "../features/anomaly/anomalyDetection.js";
import { canDelete, canDuplicate, isCurrentApprover } from "../features/approvals/workflow.js";
import { getSlaStatus } from "../features/sla/slaStatus.js";
import { formatCurrency, formatPercent } from "../utils/format.js";
import { StatusBadge } from "./StatusBadge.jsx";
import { StepBadge } from "./StepBadge.jsx";

export function EstimationTable({ estimations, user, slaConfig, onSelect, onDuplicate, onDelete }) {
  if (estimations.length === 0) {
    return <section className="empty-state">ไม่มีเอกสารในมุมมองนี้</section>;
  }

  return (
    <section className="table-wrap">
      <table>
        <colgroup>
          <col className="col-doc" />
          <col className="col-department" />
          <col className="col-value" />
          <col className="col-margin" />
          <col className="col-approval" />
          <col className="col-sla" />
          <col className="col-actions" />
        </colgroup>
        <thead>
          <tr>
            <th>เอกสาร</th>
            <th>แผนก</th>
            <th>มูลค่า</th>
            <th>Margin</th>
            <th>Approval Status</th>
            <th>SLA</th>
            <th className="actions-column">Actions</th>
          </tr>
        </thead>
        <tbody>
          {estimations.map((estimation) => {
            const sla = getSlaStatus(estimation, slaConfig);
            const anomaly = detectMarginAnomaly(estimation);
            const actionRequired = isCurrentApprover(user, estimation);
            const ackRequired = estimation.status === "approved" && !estimation.acknowledged && [estimation.saleId, estimation.presaleId].includes(user.id);
            const isRevision = estimation.sourceType === "revision" && estimation.sourceEstNo;

            return (
              <tr key={estimation.estNo} className={estimation.deleted ? "row-deleted" : ""} onClick={() => onSelect(estimation)}>
                <td>
                  <div className="doc-cell">
                    <div>
                      <strong>{estimation.estNo}</strong>
                      {isRevision && <span className="mini-pill revision-source-pill">Revise from - {estimation.sourceEstNo}</span>}
                      {!isRevision && estimation.secondary && <span className="mini-pill alt-pill">From - {estimation.secondary}</span>}
                      {estimation.revision > 1 && <span className="mini-pill">Rev.{estimation.revision}</span>}
                      {estimation.deleted && <span className="mini-pill deleted">Deleted</span>}
                    </div>
                    <span className="doc-summary">
                      <b>{estimation.customer}</b>
                      <small>{estimation.project}</small>
                    </span>
                  </div>
                </td>
                <td>
                  <div className="department-cell">
                    <span>{estimation.department}</span>
                  </div>
                </td>
                <td>
                  <div className="number-cell value-cell">
                    <strong>{formatCurrency(estimation.projectValue)}</strong>
                  </div>
                </td>
                <td>
                  <div className="number-cell margin-cell">
                    <span className={anomaly?.severity && anomaly.severity !== "normal" ? `risk-${anomaly.severity}` : ""}>{formatPercent(estimation.margin)}</span>
                  </div>
                </td>
                <td>
                  <div className="timeline-inline timeline-compact">
                    <StatusBadge status={estimation.status} compact />
                    {estimation.approvalChain.map((step, index) => (
                      <StepBadge key={`${estimation.estNo}-${step.level}-${index}`} step={step} active={index === estimation.currentStepIndex} muted={index > estimation.currentStepIndex && ["pending", "returned"].includes(step.status)} compact />
                    ))}
                  </div>
                </td>
                <td>
                  <div className={`sla-dot sla-${sla.state}`}>
                    <strong>{sla.state === "na" ? "-" : `${sla.daysInStep}d`}</strong>
                  </div>
                </td>
                <td className="actions-cell">
                  <div className="row-actions" onClick={(event) => event.stopPropagation()}>
                    <span className={ackRequired ? "action-slot action-indicator ack-icon" : "action-slot action-placeholder"} title="รอ Ack" aria-hidden={!ackRequired}>
                      {ackRequired && <Bell size={15} />}
                    </span>
                    <span className={actionRequired ? "action-slot action-indicator attention-icon" : "action-slot action-placeholder"} title="ต้องพิจารณา" aria-hidden={!actionRequired}>
                      {actionRequired && <Bell size={15} />}
                    </span>
                    <button className="action-slot" type="button" title="Duplicate" disabled={!canDuplicate(user, estimation)} onClick={() => onDuplicate(estimation)}>
                      <Copy size={15} />
                    </button>
                    <button className="action-slot delete-action" type="button" title="Delete" disabled={!canDelete(user, estimation)} onClick={() => onDelete(estimation)}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
