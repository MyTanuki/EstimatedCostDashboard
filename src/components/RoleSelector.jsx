import { UserRoundCog } from "lucide-react";
import { roleLabels, users } from "../data/users.js";

export function RoleSelector({ value, onChange }) {
  return (
    <label className="role-selector">
      <UserRoundCog size={16} />
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {users.map((user) => (
          <option key={user.id} value={user.id}>
            {user.name} · {roleLabels[user.role]}
          </option>
        ))}
      </select>
    </label>
  );
}
