import { AlertTriangle, BarChart3, Bell, Copy, FilePenLine, Files, Moon, RotateCcw, Settings2, ShieldCheck, SunMedium, UserCheck, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { DelegateView } from "./components/DelegateView.jsx";
import { DetailPanel } from "./components/DetailPanel.jsx";
import { EstimationTable } from "./components/EstimationTable.jsx";
import { FilterBar } from "./components/FilterBar.jsx";
import { MetricCard } from "./components/MetricCard.jsx";
import { RoleSelector } from "./components/RoleSelector.jsx";
import { approvalRulesByDepartment, defaultSlaConfig } from "./data/approvalRules.js";
import { initialEstimations } from "./data/estimations.js";
import { roleLabels, users } from "./data/users.js";
import { detectMarginAnomaly } from "./features/anomaly/anomalyDetection.js";
import { createDuplicateEstimation, createRevisionEstimation } from "./features/approvals/estimationCopies.js";
import { applyApprovalAction, canRevise, isCurrentApprover, visibleEstimations } from "./features/approvals/workflow.js";
import { emptyFilters, filterEstimations } from "./features/filters/filterEstimations.js";
import { getSlaStatus } from "./features/sla/slaStatus.js";
import { formatCurrency } from "./utils/format.js";

const approvalLevelOptions = ["MANAGER", "MGMT", "CLEVEL", "CEO"];
const matrixApprovalLevels = ["CEO", "CLEVEL", "MGMT", "MANAGER"];
const approvalLevelLabels = {
  CEO: "CEO",
  CLEVEL: "CLEVEL",
  MGMT: "Management",
  MANAGER: "Manager",
};

const tabs = [
  { id: "dashboard", label: "Dashboard", icon: BarChart3 },
  { id: "my-actions", label: "รอพิจารณา", icon: Bell },
  { id: "my-acks", label: "รอ Ack", icon: Bell },
  { id: "sla", label: "SLA", icon: RotateCcw },
  { id: "anomaly", label: "AI Anomaly", icon: AlertTriangle },
  { id: "delegate", label: "Delegate", icon: UserCheck },
  { id: "rules", label: "Rules", icon: Settings2 },
];

export default function App() {
  const [currentUserId, setCurrentUserId] = useState("admin01");
  const [estimations, setEstimations] = useState(initialEstimations);
  const [filters, setFilters] = useState(emptyFilters);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [selectedEstNo, setSelectedEstNo] = useState(null);
  const [showDeleted, setShowDeleted] = useState(false);
  const [dark, setDark] = useState(false);
  const [rulesByDepartment, setRulesByDepartment] = useState(() => cloneRuleSet(approvalRulesByDepartment));
  const [slaConfig, setSlaConfig] = useState(() => cloneSlaConfig(defaultSlaConfig));
  const [duplicateSource, setDuplicateSource] = useState(null);

  useEffect(() => {
    const closePopupOnEscape = (event) => {
      if (event.key !== "Escape") return;

      if (duplicateSource) {
        event.preventDefault();
        setDuplicateSource(null);
        return;
      }

      if (selectedEstNo) {
        event.preventDefault();
        setSelectedEstNo(null);
      }
    };

    window.addEventListener("keydown", closePopupOnEscape);
    return () => window.removeEventListener("keydown", closePopupOnEscape);
  }, [duplicateSource, selectedEstNo]);

  const currentUser = users.find((user) => user.id === currentUserId) ?? users[0];
  const visible = useMemo(() => visibleEstimations(estimations, currentUser, showDeleted), [estimations, currentUser, showDeleted]);
  const filtered = useMemo(() => filterEstimations(visible, filters), [visible, filters]);
  const myActions = useMemo(() => visible.filter((estimation) => isCurrentApprover(currentUser, estimation)), [visible, currentUser]);
  const myAcks = useMemo(
    () => visible.filter((estimation) => estimation.status === "approved" && !estimation.acknowledged && [estimation.saleId, estimation.presaleId].includes(currentUser.id)),
    [visible, currentUser],
  );
  const slaAlerts = useMemo(
    () =>
      visible
        .map((estimation) => ({ estimation, sla: getSlaStatus(estimation, slaConfig) }))
        .filter(({ sla }) => sla.state === "warn" || sla.state === "breach")
        .sort((a, b) => b.sla.daysInStep - a.sla.daysInStep)
        .map(({ estimation }) => estimation),
    [visible, slaConfig],
  );
  const anomalies = useMemo(
    () =>
      visible
        .map((estimation) => ({ estimation, anomaly: detectMarginAnomaly(estimation) }))
        .filter(({ anomaly }) => anomaly && anomaly.severity !== "normal"),
    [visible],
  );

  const selected = estimations.find((estimation) => estimation.estNo === selectedEstNo) ?? null;
  const dashboardRows = activeTab === "my-actions" ? myActions : activeTab === "my-acks" ? myAcks : activeTab === "sla" ? slaAlerts : activeTab === "anomaly" ? anomalies.map(({ estimation }) => estimation) : filtered;

  const totals = useMemo(() => summarize(visible), [visible]);

  const updateEstimation = (source, action, comment = "") => {
    const now = new Date().toISOString();
    setEstimations((items) =>
      items.map((item) => (item.estNo === source.estNo ? applyApprovalAction(item, currentUser, action, comment, now) : item)),
    );
  };

  const duplicateEstimation = (source, duplicateType) => {
    if (duplicateType === "revision") {
      reviseEstimation(source);
      setDuplicateSource(null);
      return;
    }

    const now = new Date().toISOString();
    const nextNo = makeNextEstimationNo(estimations);
    const duplicate = createDuplicateEstimation(source, currentUser, nextNo, duplicateType, now);
    setEstimations((items) => [...items, duplicate]);
    setSelectedEstNo(nextNo);
    setDuplicateSource(null);
  };

  const deleteEstimation = (source) => {
    updateEstimation(source, "delete");
  };

  const reviseEstimation = (source) => {
    const now = new Date().toISOString();
    const nextNo = makeNextEstimationNo(estimations);
    const revision = createRevisionEstimation(source, currentUser, nextNo, now);
    setEstimations((items) => [...items, revision]);
    setSelectedEstNo(nextNo);
  };

  return (
    <div className={dark ? "app-shell dark" : "app-shell"}>
      <header className="top-bar">
        <div className="brand">
          <span className="brand-mark">
            <ShieldCheck size={20} />
          </span>
          <div>
            <h1>Estimated Cost Dashboard</h1>
            <p>Online Cost Estimation · Rev 2.4.7</p>
          </div>
        </div>
        <div className="top-actions">
          {myActions.length > 0 && (
            <button type="button" className="notice-button" onClick={() => setActiveTab("my-actions")}>
              <Bell size={15} />
              {myActions.length} รอพิจารณา
            </button>
          )}
          {myAcks.length > 0 && (
            <button type="button" className="ack-button" onClick={() => setActiveTab("my-acks")}>
              <Bell size={15} />
              {myAcks.length} รอ Ack
            </button>
          )}
          <button type="button" className="icon-button" onClick={() => setDark((value) => !value)} title="Theme">
            {dark ? <SunMedium size={16} /> : <Moon size={16} />}
          </button>
          <RoleSelector value={currentUserId} onChange={setCurrentUserId} />
        </div>
      </header>

      <main className="main-grid">
        <section className="context-strip">
          <span>
            กำลังดูในมุมมองของ <strong>{currentUser.name}</strong> ({roleLabels[currentUser.role]}
            {currentUser.department ? ` · ${currentUser.department}` : ""})
          </span>
          <span>
            มองเห็น <strong>{visible.length}</strong> จาก {estimations.filter((item) => !item.deleted || showDeleted).length} เอกสาร
          </span>
          <label className="toggle">
            <input type="checkbox" checked={showDeleted} onChange={(event) => setShowDeleted(event.target.checked)} />
            แสดง Deleted
          </label>
        </section>

        <nav className="tabs">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const count = tab.id === "my-actions" ? myActions.length : tab.id === "my-acks" ? myAcks.length : tab.id === "sla" ? slaAlerts.length : tab.id === "anomaly" ? anomalies.length : undefined;
            return (
              <button key={tab.id} type="button" className={activeTab === tab.id ? "active" : ""} onClick={() => setActiveTab(tab.id)}>
                <Icon size={15} />
                {tab.label}
                {count ? <span>{count}</span> : null}
              </button>
            );
          })}
        </nav>

        {activeTab === "rules" ? (
          <RulesView rulesByDepartment={rulesByDepartment} onRulesChange={setRulesByDepartment} slaConfig={slaConfig} onSlaChange={setSlaConfig} />
        ) : activeTab === "delegate" ? (
          <DelegateView currentUser={currentUser} />
        ) : (
          <>
            <section className="metrics-grid">
              <MetricCard label="เอกสารทั้งหมด" value={totals.count} subtitle={`มูลค่ารวม ${formatCurrency(totals.totalValue)}`} tone="neutral" onClick={() => setActiveTab("dashboard")} active={activeTab === "dashboard"} />
              <MetricCard label="รอพิจารณา" value={totals.pending} subtitle={formatCurrency(totals.pendingValue)} tone="amber" onClick={() => setActiveTab("my-actions")} active={activeTab === "my-actions"} />
              <MetricCard label="ต้องแก้ไข" value={totals.returnedRejected} subtitle="Returned + Rejected" tone="red" onClick={() => setFilters({ ...emptyFilters, status: "returned" })} />
              <MetricCard label="อนุมัติแล้ว" value={totals.approvedAcked} subtitle={formatCurrency(totals.approvedValue)} tone="teal" onClick={() => setFilters({ ...emptyFilters, status: "approved" })} />
            </section>

            {activeTab === "dashboard" && <FilterBar filters={filters} onChange={setFilters} matchCount={filtered.length} />}

            {activeTab === "anomaly" && (
              <section className="insight-band">
                <AlertTriangle size={18} />
                <div>
                  <strong>AI Anomaly Detection</strong>
                  <span>ใช้ z-score เทียบ Margin กับ baseline ของ Service Type เพื่อหาความผิดปกติ</span>
                </div>
              </section>
            )}

            <EstimationTable
              estimations={dashboardRows}
              user={currentUser}
              slaConfig={slaConfig}
              onSelect={(estimation) => setSelectedEstNo(estimation.estNo)}
              onDuplicate={(estimation) => setDuplicateSource(estimation)}
              onDelete={deleteEstimation}
            />
          </>
        )}
      </main>

      <DetailPanel estimation={selected} user={currentUser} slaConfig={slaConfig} onClose={() => setSelectedEstNo(null)} onAction={updateEstimation} />
      <DuplicateTypeDialog source={duplicateSource} user={currentUser} onClose={() => setDuplicateSource(null)} onSelect={(type) => duplicateSource && duplicateEstimation(duplicateSource, type)} />
    </div>
  );
}

function summarize(items) {
  return items.reduce(
    (summary, item) => {
      summary.count += 1;
      summary.totalValue += item.projectValue;
      if (item.status === "pending") {
        summary.pending += 1;
        summary.pendingValue += item.projectValue;
      }
      if (item.status === "returned" || item.status === "rejected") summary.returnedRejected += 1;
      if (item.status === "approved" || item.status === "acknowledged") {
        summary.approvedAcked += 1;
        summary.approvedValue += item.projectValue;
      }
      return summary;
    },
    { count: 0, totalValue: 0, pending: 0, pendingValue: 0, returnedRejected: 0, approvedAcked: 0, approvedValue: 0 },
  );
}

function makeNextEstimationNo(items) {
  const date = new Date();
  const prefix = `EST-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}-`;
  const maxRunning = items.reduce((max, item) => {
    if (!item.estNo.startsWith(prefix)) return max;
    const running = Number(item.estNo.slice(prefix.length));
    return Number.isFinite(running) ? Math.max(max, running) : max;
  }, 0);
  return `${prefix}${String(maxRunning + 1).padStart(3, "0")}`;
}

function DuplicateTypeDialog({ source, user, onClose, onSelect }) {
  if (!source) return null;
  const reviseAllowed = canRevise(user, source);

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="duplicate-modal" role="dialog" aria-modal="true" aria-labelledby="duplicate-title">
        <div className="duplicate-modal-header">
          <div>
            <h3 id="duplicate-title">เลือกวิธีสร้างเอกสารใหม่</h3>
            <p>
              อ้างอิงเอกสาร <strong>{source.estNo}</strong>
            </p>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="ปิดหน้าต่างสร้างเอกสารใหม่">
            <X size={16} />
          </button>
        </div>

        <div className="duplicate-options">
          <button type="button" className="duplicate-option" onClick={() => onSelect("new")}>
            <span className="duplicate-option-icon">
              <Copy size={17} />
            </span>
            <span>
              <strong>โครงการใหม่</strong>
              <small>สร้างเอกสารใหม่จากข้อมูลเดิม โดยไม่ผูก Secondary กับเอกสารต้นฉบับ</small>
            </span>
          </button>

          <button type="button" className="duplicate-option" onClick={() => onSelect("alternative")}>
            <span className="duplicate-option-icon">
              <Files size={17} />
            </span>
            <span>
              <strong>เอกสารทางเลือก</strong>
              <small>สร้างเอกสารตัวเลือก โดยอ้างอิง Secondary = {source.secondary || source.estNo}</small>
            </span>
          </button>

          {reviseAllowed && (
            <button type="button" className="duplicate-option" onClick={() => onSelect("revision")}>
              <span className="duplicate-option-icon">
                <FilePenLine size={17} />
              </span>
              <span>
                <strong>แก้ไขใหม่จากเอกสารอนุมัติแล้ว</strong>
                <small>สร้าง EST ใหม่เป็น Rev.{Number(source.revision ?? 1) + 1} และคงเอกสารเดิมไว้เป็น Approved</small>
              </span>
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

function RulesView({ rulesByDepartment, onRulesChange, slaConfig, onSlaChange }) {
  const departmentNames = Object.keys(rulesByDepartment);
  const [selectedDepartment, setSelectedDepartment] = useState(departmentNames[0]);
  const [editingDepartment, setEditingDepartment] = useState(null);
  const [draftRule, setDraftRule] = useState(null);

  const openRuleEditor = (department) => {
    setSelectedDepartment(department);
    setEditingDepartment(department);
    setDraftRule(cloneSingleRule(rulesByDepartment[department]));
  };

  const closeRuleEditor = () => {
    setEditingDepartment(null);
    setDraftRule(null);
  };

  const saveRuleEditor = () => {
    if (!editingDepartment || !draftRule) return;
    onRulesChange((current) => ({
      ...current,
      [editingDepartment]: cloneSingleRule(draftRule),
    }));
    setSelectedDepartment(editingDepartment);
    closeRuleEditor();
  };

  const updateDraftRule = (patcher) => {
    setDraftRule((current) => (current ? patcher(current) : current));
  };

  const updateThreshold = (group, index, key, value) => {
    updateDraftRule((rule) => ({
      ...rule,
      [group]: rule[group].map((item, itemIndex) => (itemIndex === index ? { ...item, [key]: key === "required" ? value : Number(value) } : item)),
    }));
  };

  const updatePayback = (key, value) => {
    updateDraftRule((rule) => ({
      ...rule,
      paybackRule: { ...rule.paybackRule, [key]: key === "required" ? value : Number(value) },
    }));
  };

  const updateSla = (level, key, value) => {
    onSlaChange((current) => ({
      ...current,
      [level]: { ...current[level], [key]: Number(value) },
    }));
  };

  return (
    <section className="rules-view">
      <div className="insight-band">
        <Settings2 size={18} />
        <div>
          <strong>Approval Routing Rules</strong>
          <span>ระบบคำนวณ chain จาก Margin, Project Value, Payback และ Other Costs</span>
        </div>
      </div>
      <section className="rules-matrix-wrap">
        <table className="rules-matrix">
          <thead>
            <tr>
              <th>Department</th>
              {matrixApprovalLevels.map((level) => (
                <th key={level}>{approvalLevelLabels[level]}</th>
              ))}
              <th>Value</th>
              <th>Payback</th>
              <th>Other Cost</th>
              <th>Setting</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(rulesByDepartment).map(([department, rule]) => {
              const isEditing = editingDepartment === department;
              return (
                <tr key={department} className={department === selectedDepartment ? "selected" : ""} onClick={() => setSelectedDepartment(department)}>
                  <th>{department}</th>
                  {matrixApprovalLevels.map((level) => (
                    <td key={`${department}-${level}`}>
                      <span className="matrix-condition">{formatMarginRuleForLevel(rule, level)}</span>
                    </td>
                  ))}
                  <td>{formatValueRules(rule)}</td>
                  <td>{rule.paybackRule.required} ≤ {rule.paybackRule.maxPayback}m</td>
                  <td>{rule.otherCostsRequired}</td>
                  <td>
                    <button
                      type="button"
                      className={isEditing ? "rule-settings-button editing" : "rule-settings-button"}
                      title={isEditing ? `บันทึก ${department}` : `แก้ไข ${department}`}
                      onClick={(event) => {
                        event.stopPropagation();
                        if (isEditing) {
                          saveRuleEditor();
                          return;
                        }
                        openRuleEditor(department);
                      }}
                    >
                      {isEditing ? (
                        "กำลังแก้ไข"
                      ) : (
                        <Settings2 size={15} />
                      )}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {editingDepartment && draftRule ? (
        <div className="modal-backdrop" role="presentation">
          <section className="rule-editor rule-modal" role="dialog" aria-modal="true" aria-labelledby="rule-editor-title">
            <div className="rule-editor-header">
              <div>
                <h3 id="rule-editor-title">แก้ไขเกณฑ์: {editingDepartment}</h3>
                <p>แก้ไขพารามิเตอร์ Approval Routing</p>
              </div>
              <div className="rule-modal-header-actions">
                <button type="button" className="rule-settings-button editing" onClick={saveRuleEditor}>
                  บันทึกข้อมูล
                </button>
                <button type="button" className="icon-button" onClick={closeRuleEditor} aria-label="ปิดหน้าต่างแก้ไขพารามิเตอร์">
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="rule-editor-grid">
              <ThresholdEditor title="Margin Thresholds" suffix="%" rows={draftRule.marginThresholds} onChange={(index, key, value) => updateThreshold("marginThresholds", index, key, value)} />
              <ThresholdEditor title="Project Value Thresholds" prefix="฿" rows={draftRule.valueThresholds} onChange={(index, key, value) => updateThreshold("valueThresholds", index, key, value)} />
              <section className="threshold-editor compact-editor">
                <h4>Payback / Other Costs</h4>
                <div className="threshold-row payback-row">
                  <label>
                    <span>Contract</span>
                    <input type="number" value={draftRule.paybackRule.contractMonths} onChange={(event) => updatePayback("contractMonths", event.target.value)} />
                  </label>
                  <label>
                    <span>Max Payback</span>
                    <input type="number" value={draftRule.paybackRule.maxPayback} onChange={(event) => updatePayback("maxPayback", event.target.value)} />
                  </label>
                  <label>
                    <span>Required</span>
                    <select value={draftRule.paybackRule.required} onChange={(event) => updatePayback("required", event.target.value)}>
                      {approvalLevelOptions.map((level) => (
                        <option key={level} value={level}>{level}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span>Other Costs</span>
                    <select
                      value={draftRule.otherCostsRequired}
                      onChange={(event) => updateDraftRule((rule) => ({ ...rule, otherCostsRequired: event.target.value }))}
                    >
                      {approvalLevelOptions.map((level) => (
                        <option key={level} value={level}>{level}</option>
                      ))}
                    </select>
                  </label>
                </div>
              </section>
            </div>

            <div className="modal-actions">
              <button type="button" className="ghost-button" onClick={closeRuleEditor}>
                ยกเลิก
              </button>
              <button type="button" className="primary-button editing-save-button" onClick={saveRuleEditor}>
                บันทึกข้อมูล
              </button>
            </div>
          </section>
        </div>
      ) : null}

      <div className="rules-grid compact">
        {Object.entries(slaConfig).map(([level, config]) => (
          <article key={level} className="rule-card">
            <div className="rule-card-header">
              <h3>{level}</h3>
              <Settings2 size={15} />
            </div>
            <div className="sla-edit-row">
              <label>
                <span>Warn</span>
                <input type="number" min="0" value={config.warnDays} onChange={(event) => updateSla(level, "warnDays", event.target.value)} />
              </label>
              <label>
                <span>Breach</span>
                <input type="number" min="0" value={config.breachDays} onChange={(event) => updateSla(level, "breachDays", event.target.value)} />
              </label>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function ThresholdEditor({ title, rows, prefix = "", suffix = "", onChange }) {
  return (
    <section className="threshold-editor">
      <h4>{title}</h4>
      {rows.map((row, index) => (
        <div className="threshold-row" key={`${title}-${index}`}>
          <label>
            <span>Min</span>
            <div className="affixed-input">
              {prefix && <em>{prefix}</em>}
              <input type="number" value={row.min} onChange={(event) => onChange(index, "min", event.target.value)} />
              {suffix && <em>{suffix}</em>}
            </div>
          </label>
          <label>
            <span>Max</span>
            <div className="affixed-input">
              {prefix && <em>{prefix}</em>}
              <input type="number" value={row.max} onChange={(event) => onChange(index, "max", event.target.value)} />
              {suffix && <em>{suffix}</em>}
            </div>
          </label>
          <label>
            <span>Required</span>
            <select value={row.required} onChange={(event) => onChange(index, "required", event.target.value)}>
              {approvalLevelOptions.map((level) => (
                <option key={level} value={level}>{level}</option>
              ))}
            </select>
          </label>
        </div>
      ))}
    </section>
  );
}

function cloneSingleRule(rule) {
  return {
    marginThresholds: rule.marginThresholds.map((item) => ({ ...item })),
    valueThresholds: rule.valueThresholds.map((item) => ({ ...item })),
    paybackRule: { ...rule.paybackRule },
    otherCostsRequired: rule.otherCostsRequired,
  };
}

function cloneRuleSet(source) {
  return Object.fromEntries(Object.entries(source).map(([department, rule]) => [department, cloneSingleRule(rule)]));
}

function cloneSlaConfig(source) {
  return Object.fromEntries(Object.entries(source).map(([level, config]) => [level, { ...config }]));
}

function formatMarginRuleForLevel(rule, level) {
  const item = rule.marginThresholds.find((threshold) => threshold.required === level);
  if (!item) return "-";
  if (item.min <= -999) return `${level} <${item.max}%`;
  if (item.max >= 999) return `${level} ≥${item.min}%`;
  return `${level} <${item.max}%`;
}

function formatValueRules(rule) {
  if (!rule.valueThresholds.length) return "-";
  return rule.valueThresholds.map((item) => `${item.required} ${item.max >= 999999999 ? `>${formatCurrency(item.min - 1)}` : `<${formatCurrency(item.max)}`}`).join(" · ");
}
