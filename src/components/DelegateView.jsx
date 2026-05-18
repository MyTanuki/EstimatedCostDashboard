import { CalendarDays, CheckCircle2, Clock3, Plus, Trash2, UserCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { roleLabels, users } from "../data/users.js";
import { formatDateTime } from "../utils/format.js";

const approverRoles = new Set(["manager", "management", "clevel", "ceo"]);
const approvers = users.filter((user) => approverRoles.has(user.role));

function dateValue(offsetDays) {
  const date = new Date(Date.now() + offsetDays * 86400000);
  return date.toISOString().slice(0, 10);
}

const seedDelegations = [
  {
    id: "del-001",
    fromId: "mgmt01",
    toId: "mgmt02",
    reason: "ไปต่างประเทศ",
    startDate: dateValue(-1),
    endDate: dateValue(4),
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: "del-002",
    fromId: "clev01",
    toId: "ceo01",
    reason: "ลาพักร้อน",
    startDate: dateValue(2),
    endDate: dateValue(6),
    createdAt: new Date().toISOString(),
  },
];

export function DelegateView({ currentUser }) {
  const defaultFromId = approverRoles.has(currentUser.role) ? currentUser.id : approvers[0].id;
  const [delegations, setDelegations] = useState(seedDelegations);
  const [form, setForm] = useState({
    fromId: defaultFromId,
    toId: approvers.find((user) => user.id !== defaultFromId)?.id ?? approvers[0].id,
    reason: "ลาพักร้อน",
    startDate: dateValue(0),
    endDate: dateValue(7),
  });

  const toOptions = useMemo(() => approvers.filter((user) => user.id !== form.fromId), [form.fromId]);
  const activeCount = delegations.filter((delegation) => getDelegateStatus(delegation).status === "active").length;
  const pendingCount = delegations.filter((delegation) => getDelegateStatus(delegation).status === "pending").length;

  const update = (patch) => {
    setForm((value) => {
      const next = { ...value, ...patch };
      if (next.fromId === next.toId) {
        next.toId = approvers.find((user) => user.id !== next.fromId)?.id ?? "";
      }
      return next;
    });
  };

  const createDelegation = (event) => {
    event.preventDefault();
    if (!form.fromId || !form.toId || !form.startDate || !form.endDate) return;
    if (new Date(form.endDate) < new Date(form.startDate)) return;

    setDelegations((items) => [
      {
        ...form,
        id: `del-${Date.now()}`,
        createdAt: new Date().toISOString(),
      },
      ...items,
    ]);
  };

  return (
    <section className="delegate-view">
      <div className="insight-band delegate-band">
        <UserCheck size={18} />
        <div>
          <strong>Delegate Approver</strong>
          <span>มอบสิทธิ์การอนุมัติชั่วคราวกรณีลาพักร้อน ไปต่างประเทศ หรือไม่สะดวกพิจารณาเอกสาร</span>
        </div>
      </div>

      <section className="delegate-grid">
        <form className="delegate-form" onSubmit={createDelegation}>
          <div className="delegate-form-header">
            <div>
              <h3>สร้าง Delegate Approver</h3>
              <p>รายการนี้เป็น prototype state ในหน้าเว็บ ยังไม่เชื่อม backend</p>
            </div>
            <button type="submit" className="primary-button">
              <Plus size={16} />
              Create
            </button>
          </div>

          <div className="delegate-fields">
            <label>
              <span>จากผู้อนุมัติ</span>
              <select value={form.fromId} onChange={(event) => update({ fromId: event.target.value })}>
                {approvers.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name} · {roleLabels[user.role]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>มอบให้</span>
              <select value={form.toId} onChange={(event) => update({ toId: event.target.value })}>
                {toOptions.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name} · {roleLabels[user.role]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>เหตุผล</span>
              <select value={form.reason} onChange={(event) => update({ reason: event.target.value })}>
                <option value="ลาพักร้อน">ลาพักร้อน</option>
                <option value="ไปต่างประเทศ">ไปต่างประเทศ</option>
                <option value="ป่วย">ป่วย</option>
                <option value="ประชุมภายนอก">ประชุมภายนอก</option>
              </select>
            </label>
            <label>
              <span>วันที่เริ่ม</span>
              <input type="date" value={form.startDate} onChange={(event) => update({ startDate: event.target.value })} />
            </label>
            <label>
              <span>วันที่สิ้นสุด</span>
              <input type="date" value={form.endDate} onChange={(event) => update({ endDate: event.target.value })} />
            </label>
          </div>
        </form>

        <div className="delegate-summary">
          <SummaryCard icon={CheckCircle2} label="Active" value={activeCount} />
          <SummaryCard icon={Clock3} label="Pending" value={pendingCount} />
          <SummaryCard icon={CalendarDays} label="ทั้งหมด" value={delegations.length} />
        </div>
      </section>

      <section className="delegate-list">
        <div className="delegate-list-header">
          <h3>Delegate Schedule</h3>
          <span>{delegations.length} รายการ</span>
        </div>
        <div className="delegate-table">
          {delegations.map((delegation) => {
            const from = users.find((user) => user.id === delegation.fromId);
            const to = users.find((user) => user.id === delegation.toId);
            const state = getDelegateStatus(delegation);

            return (
              <article key={delegation.id} className="delegate-row">
                <div>
                  <strong>{from?.name}</strong>
                  <span>{roleLabels[from?.role] ?? "-"} → {to?.name}</span>
                </div>
                <div>
                  <strong>{delegation.reason}</strong>
                  <span>
                    {delegation.startDate} ถึง {delegation.endDate}
                  </span>
                </div>
                <div>
                  <span className={`delegate-status delegate-${state.status}`}>{state.label}</span>
                  <small>สร้างเมื่อ {formatDateTime(delegation.createdAt)}</small>
                </div>
                <button
                  type="button"
                  className="delegate-delete"
                  title="Delete"
                  onClick={() => setDelegations((items) => items.filter((item) => item.id !== delegation.id))}
                >
                  <Trash2 size={15} />
                </button>
              </article>
            );
          })}
        </div>
      </section>
    </section>
  );
}

function SummaryCard({ icon: Icon, label, value }) {
  return (
    <article className="delegate-summary-card">
      <Icon size={18} />
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function getDelegateStatus(delegation) {
  const today = new Date(dateValue(0));
  const start = new Date(delegation.startDate);
  const end = new Date(delegation.endDate);

  if (today < start) return { status: "pending", label: "Pending" };
  if (today > end) return { status: "expired", label: "Expired" };
  return { status: "active", label: "Active" };
}
