export const approvalLevels = ["MANAGER", "MGMT", "CLEVEL", "CEO"];

export const departments = [
  "AM1",
  "AM2",
  "Inside Sales",
  "Audio Visual (A/V)",
  "Government",
  "Data & Security",
  "Communication",
  "Zoom",
  "Zound & Workplace",
];

export const defaultApprovalRule = {
  marginThresholds: [
    { min: 30, max: 1000, required: "MANAGER" },
    { min: 20, max: 30, required: "MGMT" },
    { min: 10, max: 20, required: "CLEVEL" },
    { min: -1000, max: 10, required: "CEO" },
  ],
  valueThresholds: [
    { min: 500001, max: 1000000, required: "CLEVEL" },
    { min: 1000001, max: 999999999, required: "CEO" },
  ],
  paybackRule: { contractMonths: 12, maxPayback: 10, required: "CLEVEL" },
  otherCostsRequired: "CEO",
};

export const zoomApprovalRule = {
  ...defaultApprovalRule,
  marginThresholds: [
    { min: 40, max: 1000, required: "MANAGER" },
    { min: 25, max: 40, required: "MGMT" },
    { min: 20, max: 25, required: "CLEVEL" },
    { min: -1000, max: 20, required: "CEO" },
  ],
};

export const approvalRulesByDepartment = {
  AM1: { ...defaultApprovalRule },
  AM2: { ...defaultApprovalRule },
  "Inside Sales": { ...defaultApprovalRule },
  "Audio Visual (A/V)": { ...defaultApprovalRule },
  Government: {
    ...defaultApprovalRule,
    valueThresholds: [{ min: 500001, max: 999999999, required: "CEO" }],
  },
  "Data & Security": { ...defaultApprovalRule },
  Communication: { ...defaultApprovalRule },
  Zoom: { ...zoomApprovalRule },
  "Zound & Workplace": { ...defaultApprovalRule },
};

export const defaultSlaConfig = {
  MANAGER: { warnDays: 2, breachDays: 3 },
  MGMT: { warnDays: 2, breachDays: 4 },
  CLEVEL: { warnDays: 3, breachDays: 5 },
  CEO: { warnDays: 3, breachDays: 7 },
};
