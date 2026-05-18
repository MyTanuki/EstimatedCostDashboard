import { Search, SlidersHorizontal } from "lucide-react";
import { departments } from "../data/approvalRules.js";
import { users } from "../data/users.js";
import { emptyFilters } from "../features/filters/filterEstimations.js";

export function FilterBar({ filters, onChange, matchCount }) {
  const sales = users.filter((user) => user.role === "sale");
  const update = (patch) => onChange({ ...filters, ...patch });

  return (
    <section className="filter-bar">
      <div className="filter-title">
        <SlidersHorizontal size={16} />
        <span>Global Filter</span>
        <strong>{matchCount}</strong>
      </div>
      <div className="filter-grid">
        <label className="search-input">
          <Search size={15} />
          <input value={filters.search} onChange={(event) => update({ search: event.target.value })} placeholder="ค้นหา EST No / ลูกค้า / โครงการ / Sale" />
        </label>
        <select value={filters.status} onChange={(event) => update({ status: event.target.value })}>
          <option value="all">ทุกสถานะ</option>
          <option value="draft">Draft</option>
          <option value="pending">Pending</option>
          <option value="returned">Returned</option>
          <option value="rejected">Rejected</option>
          <option value="approved">Approved</option>
          <option value="acknowledged">Acknowledged</option>
        </select>
        <select value={filters.department} onChange={(event) => update({ department: event.target.value })}>
          <option value="all">ทุกแผนก</option>
          {departments.map((department) => (
            <option key={department} value={department}>
              {department}
            </option>
          ))}
        </select>
        <select value={filters.saleId} onChange={(event) => update({ saleId: event.target.value })}>
          <option value="all">Sale ทุกคน</option>
          {sales.map((sale) => (
            <option key={sale.id} value={sale.id}>
              {sale.name}
            </option>
          ))}
        </select>
        <input type="number" value={filters.minValue} onChange={(event) => update({ minValue: event.target.value })} placeholder="มูลค่าต่ำสุด (บาท)" />
        <input type="number" value={filters.maxValue} onChange={(event) => update({ maxValue: event.target.value })} placeholder="มูลค่าสูงสุด (บาท)" />
        <select value={filters.marginRange} onChange={(event) => update({ marginRange: event.target.value })}>
          <option value="all">ทุกช่วง Margin</option>
          <option value="high">Margin ≥ 20%</option>
          <option value="mid">Margin 10-19.9%</option>
          <option value="low">Margin &lt; 10%</option>
        </select>
      </div>
    </section>
  );
}
