import test from "node:test";
import assert from "node:assert/strict";
import { createRevisionEstimation } from "./estimationCopies.js";
import { applyApprovalAction, canRevise, isCurrentApprover } from "./workflow.js";
import { users } from "../../data/users.js";

test("management return sends document back to manager as pending", () => {
  const manager = users.find((user) => user.id === "mgr01");
  const management = users.find((user) => user.id === "mgmt01");
  const estimation = {
    estNo: "EST-TEST",
    status: "pending",
    deleted: false,
    currentStepIndex: 1,
    approvalChain: [
      { level: "MANAGER", approverName: manager.name, status: "verified", signedAt: "2026-01-01T00:00:00.000Z" },
      { level: "MGMT", approverName: management.name, status: "pending" },
      { level: "CLEVEL", approverName: "Parinya Sahabhatsombut", status: "pending" },
    ],
    history: [],
  };

  const updated = applyApprovalAction(estimation, management, "return", "ตรวจสอบต้นทุนใหม่", "2026-05-17T00:00:00.000Z");

  assert.equal(updated.status, "pending");
  assert.equal(updated.currentStepIndex, 0);
  assert.equal(updated.approvalChain[0].status, "pending");
  assert.equal(updated.approvalChain[0].returnedFrom.fromLevel, "MGMT");
  assert.equal(updated.approvalChain[0].returnedFrom.comment, "ตรวจสอบต้นทุนใหม่");
  assert.equal(updated.approvalChain[1].status, "returned");
  assert.equal(updated.approvalChain[1].returnInfo.toLevel, "MANAGER");
  assert.equal(updated.history[0].fromLevel, "MGMT");
  assert.equal(updated.history[0].toLevel, "MANAGER");
  assert.equal(isCurrentApprover(manager, updated), true);
});

test("resubmitting after return clears stale returned step and moves approval forward", () => {
  const manager = users.find((user) => user.id === "mgr01");
  const management = users.find((user) => user.id === "mgmt01");
  const returned = {
    estNo: "EST-RETURNED",
    status: "pending",
    deleted: false,
    currentStepIndex: 0,
    approvalChain: [
      {
        level: "MANAGER",
        approverName: manager.name,
        status: "pending",
        returnedFrom: {
          fromLevel: "MGMT",
          fromApproverName: management.name,
          toLevel: "MANAGER",
          toApproverName: manager.name,
          byName: management.name,
          byRole: management.role,
          byLevel: management.approvalLevel,
          at: "2026-05-17T00:00:00.000Z",
          comment: "ตรวจสอบต้นทุนใหม่",
        },
      },
      {
        level: "MGMT",
        approverName: management.name,
        status: "returned",
        signedAt: "2026-05-17T00:00:00.000Z",
        comment: "ตรวจสอบต้นทุนใหม่",
        returnInfo: {
          fromLevel: "MGMT",
          fromApproverName: management.name,
          toLevel: "MANAGER",
          toApproverName: manager.name,
          byName: management.name,
          byRole: management.role,
          byLevel: management.approvalLevel,
          at: "2026-05-17T00:00:00.000Z",
          comment: "ตรวจสอบต้นทุนใหม่",
        },
      },
      { level: "CLEVEL", approverName: "Parinya Sahabhatsombut", status: "pending" },
    ],
    history: [],
  };

  const updated = applyApprovalAction(returned, manager, "verify", "แก้ไขต้นทุนแล้ว", "2026-05-18T00:00:00.000Z");

  assert.equal(updated.status, "pending");
  assert.equal(updated.currentStepIndex, 1);
  assert.equal(updated.approvalChain[0].status, "verified");
  assert.equal(updated.approvalChain[0].returnedFrom, undefined);
  assert.equal(updated.approvalChain[1].status, "pending");
  assert.equal(updated.approvalChain[1].comment, undefined);
  assert.equal(updated.approvalChain[1].signedAt, undefined);
  assert.equal(updated.approvalChain[1].lastReturn.comment, "ตรวจสอบต้นทุนใหม่");
  assert.equal(isCurrentApprover(management, updated), true);
});

test("return from first approver stays returned because there is no previous step", () => {
  const manager = users.find((user) => user.id === "mgr01");
  const estimation = {
    estNo: "EST-FIRST",
    status: "pending",
    deleted: false,
    currentStepIndex: 0,
    approvalChain: [{ level: "MANAGER", approverName: manager.name, status: "pending" }],
    history: [],
  };

  const updated = applyApprovalAction(estimation, manager, "return", "ข้อมูลไม่ครบ", "2026-05-17T00:00:00.000Z");

  assert.equal(updated.status, "returned");
  assert.equal(updated.currentStepIndex, -1);
});

test("ceo reject marks document rejected and removes pending action", () => {
  const ceo = users.find((user) => user.id === "ceo01");
  const estimation = {
    estNo: "EST-CEO-REJECT",
    status: "pending",
    deleted: false,
    currentStepIndex: 3,
    approvalChain: [
      { level: "MANAGER", approverName: "Kritpas Vorathananon", status: "verified", signedAt: "2026-05-14T00:00:00.000Z" },
      { level: "MGMT", approverName: "Pasu Markboonsog", status: "verified", signedAt: "2026-05-15T00:00:00.000Z" },
      { level: "CLEVEL", approverName: "Parinya Sahabhatsombut", status: "verified", signedAt: "2026-05-16T00:00:00.000Z" },
      { level: "CEO", approverName: ceo.name, status: "pending" },
    ],
    history: [],
  };

  const updated = applyApprovalAction(estimation, ceo, "reject", "Margin ต่ำเกินไป", "2026-05-18T00:00:00.000Z");

  assert.equal(updated.status, "rejected");
  assert.equal(updated.approvalChain[3].status, "rejected");
  assert.equal(updated.approvalChain[3].comment, "Margin ต่ำเกินไป");
  assert.equal(isCurrentApprover(ceo, updated), false);
});

test("revise approved document creates a new draft revision without changing the approved source", () => {
  const sale = users.find((user) => user.id === "sale01");
  const estimation = {
    estNo: "EST-APPROVED",
    revision: 2,
    status: "approved",
    deleted: false,
    currentStepIndex: 2,
    saleId: sale.id,
    presaleId: "pre01",
    approvalChain: [
      { level: "MANAGER", approverName: "Kritpas Vorathananon", status: "verified", signedAt: "2026-05-14T00:00:00.000Z", comment: "ok" },
      { level: "MGMT", approverName: "Pasu Markboonsog", status: "verified", signedAt: "2026-05-15T00:00:00.000Z", comment: "ok" },
      { level: "CLEVEL", approverName: "Parinya Sahabhatsombut", status: "approved", signedAt: "2026-05-16T00:00:00.000Z", comment: "อนุมัติ" },
    ],
    history: [],
    acknowledged: false,
  };

  assert.equal(canRevise(sale, estimation), true);

  const revised = createRevisionEstimation(estimation, sale, "EST-202605-001", "2026-05-18T00:00:00.000Z");

  assert.equal(estimation.estNo, "EST-APPROVED");
  assert.equal(estimation.status, "approved");
  assert.equal(estimation.revision, 2);
  assert.equal(estimation.approvalChain[2].status, "approved");

  assert.equal(revised.estNo, "EST-202605-001");
  assert.equal(revised.revision, 3);
  assert.equal(revised.parentEstNo, "EST-APPROVED");
  assert.equal(revised.sourceType, "revision");
  assert.equal(revised.sourceEstNo, "EST-APPROVED");
  assert.equal(revised.status, "draft");
  assert.equal(revised.currentStepIndex, -1);
  assert.equal(revised.acknowledged, undefined);
  assert.deepEqual(
    revised.approvalChain.map((step) => step.status),
    ["pending", "pending", "pending"],
  );
  assert.equal(revised.approvalChain[2].signedAt, undefined);
  assert.equal(revised.approvalChain[2].comment, undefined);
  assert.equal(revised.history[0].type, "revise");
  assert.match(revised.history[0].comment, /Rev\. 3/);
});
