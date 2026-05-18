export function createDuplicateEstimation(source, user, nextEstNo, duplicateType, now = new Date().toISOString()) {
  const isAlternative = duplicateType === "alternative";
  const secondary = isAlternative ? source.secondary || source.estNo : undefined;

  return {
    ...source,
    estNo: nextEstNo,
    revision: 1,
    parentEstNo: undefined,
    sourceType: isAlternative ? "alternative" : "duplicate",
    sourceEstNo: isAlternative ? secondary : source.estNo,
    secondary,
    status: "draft",
    deleted: false,
    currentStepIndex: -1,
    acknowledged: undefined,
    createdAt: now,
    updatedAt: now,
    approvalChain: resetApprovalChain(source.approvalChain),
    history: [
      {
        type: "duplicate",
        byName: user?.name ?? "Unknown",
        byRole: user?.role ?? "system",
        at: now,
        comment: isAlternative ? `Duplicate (เอกสารทางเลือก) จาก ${source.estNo} · Secondary = ${secondary}` : `Duplicate (โครงการใหม่) จาก ${source.estNo}`,
      },
    ],
  };
}

export function createRevisionEstimation(source, user, nextEstNo, now = new Date().toISOString()) {
  const nextRevision = Number(source.revision ?? 1) + 1;

  return {
    ...source,
    estNo: nextEstNo,
    revision: nextRevision,
    parentEstNo: source.parentEstNo ?? source.estNo,
    sourceType: "revision",
    sourceEstNo: source.estNo,
    status: "draft",
    deleted: false,
    currentStepIndex: -1,
    acknowledged: undefined,
    createdAt: now,
    updatedAt: now,
    approvalChain: resetApprovalChain(source.approvalChain),
    history: [
      {
        type: "revise",
        byName: user?.name ?? "Unknown",
        byRole: user?.role ?? "system",
        at: now,
        comment: `Revise from ${source.estNo} เป็น Rev. ${nextRevision}`,
      },
    ],
  };
}

function resetApprovalChain(approvalChain) {
  return approvalChain.map((step) => ({
    ...step,
    status: "pending",
    signedAt: undefined,
    comment: undefined,
    returnInfo: undefined,
    returnedFrom: undefined,
    lastReturn: undefined,
  }));
}
