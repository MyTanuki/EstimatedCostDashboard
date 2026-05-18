import { defaultSlaConfig } from "../../data/approvalRules.js";

export function getSlaStatus(estimation, config = defaultSlaConfig, now = Date.now()) {
  if (estimation.status !== "pending" || estimation.currentStepIndex < 0) {
    return { state: "na", daysInStep: 0, thresholdLabel: "" };
  }

  const currentStep = estimation.approvalChain[estimation.currentStepIndex];
  if (!currentStep) return { state: "na", daysInStep: 0, thresholdLabel: "" };

  const lastRoutingEvent = estimation.history
    .filter((event) => ["submit", "verify", "return"].includes(event.type))
    .at(-1);
  const startTime = lastRoutingEvent ? new Date(lastRoutingEvent.at).getTime() : new Date(estimation.updatedAt).getTime();
  const daysInStep = Math.max(0, Math.floor((now - startTime) / 86400000));
  const threshold = config[currentStep.level];

  if (!threshold) return { state: "na", daysInStep, thresholdLabel: "" };

  const state = daysInStep >= threshold.breachDays ? "breach" : daysInStep >= threshold.warnDays ? "warn" : "ok";
  return {
    state,
    daysInStep,
    thresholdLabel: `เตือน ${threshold.warnDays} วัน · เลย ${threshold.breachDays} วัน`,
  };
}
