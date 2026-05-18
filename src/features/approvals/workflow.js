export function isCurrentApprover(user, estimation) {
  if (!user || estimation.deleted || estimation.status !== "pending") return false;
  const currentStep = estimation.approvalChain[estimation.currentStepIndex];
  if (!currentStep) return false;
  return user.role === "admin" || currentStep.approverName === user.name;
}

export function canDelete(user, estimation) {
  if (!user || estimation.deleted || estimation.status === "approved" || estimation.status === "acknowledged") return false;
  return user.role === "admin" || user.id === estimation.saleId || user.id === estimation.presaleId;
}

export function canDuplicate(user, estimation) {
  if (!user || estimation.deleted) return false;
  return ["admin", "sale", "presale"].includes(user.role);
}

export function canRevise(user, estimation) {
  if (!user || estimation.deleted || !["approved", "acknowledged"].includes(estimation.status)) return false;
  return user.role === "admin" || user.id === estimation.saleId || user.id === estimation.presaleId;
}

export function canAcknowledge(user, estimation) {
  if (!user || estimation.deleted || estimation.status !== "approved" || estimation.acknowledged) return false;
  return user.role === "admin" || user.id === estimation.saleId || user.id === estimation.presaleId;
}

export function visibleEstimations(estimations, user, showDeleted = false) {
  const base = showDeleted ? estimations : estimations.filter((estimation) => !estimation.deleted);
  if (!user) return [];

  if (user.role === "admin" || user.role === "ceo") return base;

  if (["clevel", "management", "manager"].includes(user.role)) {
    if (user.department) {
      return base.filter(
        (estimation) =>
          estimation.department === user.department ||
          estimation.approvalChain.some((step) => step.approverName === user.name),
      );
    }
    return base.filter((estimation) => estimation.approvalChain.some((step) => step.approverName === user.name));
  }

  if (user.role === "sale") return base.filter((estimation) => estimation.saleId === user.id);
  if (user.role === "presale") return base.filter((estimation) => estimation.presaleId === user.id);

  return [];
}

export function applyApprovalAction(estimation, user, action, comment = "", now = new Date().toISOString()) {
  if (action === "acknowledge") {
    return {
      ...estimation,
      acknowledged: true,
      status: "acknowledged",
      history: [...estimation.history, makeHistory("acknowledge", user, now, comment)],
      updatedAt: now,
    };
  }

  if (action === "undelete") {
    return {
      ...estimation,
      deleted: false,
      history: [...estimation.history, makeHistory("undelete", user, now, comment)],
      updatedAt: now,
    };
  }

  if (action === "delete") {
    return {
      ...estimation,
      deleted: true,
      history: [...estimation.history, makeHistory("delete", user, now, comment)],
      updatedAt: now,
    };
  }

  const chain = estimation.approvalChain.map((step) => ({ ...step }));
  const currentIndex = estimation.currentStepIndex;
  const currentStep = chain[currentIndex];
  if (!currentStep) return estimation;

  if (action === "verify" || action === "approve") {
    const isFinalStep = currentIndex === chain.length - 1;
    const finalApproval = action === "approve" || isFinalStep;
    chain[currentIndex] = {
      ...currentStep,
      status: finalApproval ? "approved" : "verified",
      signedAt: now,
      comment,
      returnedFrom: undefined,
    };

    if (!finalApproval) {
      const nextIndex = currentIndex + 1;
      const nextStep = chain[nextIndex];
      if (nextStep?.status === "returned") {
        chain[nextIndex] = {
          ...nextStep,
          status: "pending",
          signedAt: undefined,
          comment: undefined,
          lastReturn: nextStep.returnInfo ?? nextStep.lastReturn,
          returnInfo: undefined,
        };
      }
    }

    return {
      ...estimation,
      approvalChain: chain,
      currentStepIndex: finalApproval ? currentIndex : currentIndex + 1,
      status: finalApproval ? "approved" : "pending",
      history: [...estimation.history, makeHistory(finalApproval ? "approve" : "verify", user, now, comment)],
      updatedAt: now,
    };
  }

  if (action === "return") {
    const previousIndex = currentIndex - 1;
    const previousStep = chain[previousIndex];
    const returnInfo = makeReturnInfo(currentStep, previousStep, user, now, comment);
    chain[currentIndex] = {
      ...currentStep,
      status: "returned",
      signedAt: now,
      comment,
      returnInfo,
    };

    if (previousIndex >= 0) {
      chain[previousIndex] = {
        ...previousStep,
        status: "pending",
        signedAt: undefined,
        comment: undefined,
        returnedFrom: returnInfo,
      };
    }

    return {
      ...estimation,
      approvalChain: chain,
      status: previousIndex >= 0 ? "pending" : "returned",
      currentStepIndex: previousIndex,
      history: [
        ...estimation.history,
        makeHistory("return", user, now, comment, {
          fromLevel: currentStep.level,
          fromApproverName: currentStep.approverName,
          toLevel: previousStep?.level,
          toApproverName: previousStep?.approverName,
        }),
      ],
      updatedAt: now,
    };
  }

  if (action === "reject") {
    chain[currentIndex] = {
      ...currentStep,
      status: "rejected",
      signedAt: now,
      comment,
    };

    return {
      ...estimation,
      approvalChain: chain,
      status: "rejected",
      history: [...estimation.history, makeHistory("reject", user, now, comment)],
      updatedAt: now,
    };
  }

  return estimation;
}

function makeHistory(type, user, at, comment, details = {}) {
  return {
    type,
    byName: user?.name ?? "Unknown",
    byRole: user?.role ?? "system",
    byLevel: user?.approvalLevel,
    at,
    comment: comment || undefined,
    ...details,
  };
}

function makeReturnInfo(fromStep, toStep, user, at, comment) {
  return {
    fromLevel: fromStep.level,
    fromApproverName: fromStep.approverName,
    toLevel: toStep?.level,
    toApproverName: toStep?.approverName,
    byName: user?.name ?? "Unknown",
    byRole: user?.role ?? "system",
    byLevel: user?.approvalLevel,
    at,
    comment: comment || undefined,
  };
}
