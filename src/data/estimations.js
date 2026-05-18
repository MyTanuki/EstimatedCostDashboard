const daysAgo = (days) => new Date(Date.now() - days * 86400000).toISOString();

const approverByLevel = {
  MANAGER: "Kritpas Vorathananon",
  MGMT: "Pasu Markboonsog",
  CLEVEL: "Parinya Sahabhatsombut",
  CEO: "Vasavas Nonsopa",
};

const mahidolReturnAt = daysAgo(2);
const mahidolReturnComment = "Margin ต่ำเกินไป รบกวนตรวจสอบต้นทุน Leyard ใหม่";
const mahidolReturnInfo = {
  fromLevel: "MGMT",
  fromApproverName: "Pasu Markboonsog",
  toLevel: "MANAGER",
  toApproverName: "Kritpas Vorathananon",
  byName: "Pasu Markboonsog",
  byRole: "management",
  byLevel: "MGMT",
  at: mahidolReturnAt,
  comment: mahidolReturnComment,
};

export function makeApprovalChain(levels, currentIndex, currentComment, status = "pending") {
  return levels.map((level, index) => {
    let stepStatus = "pending";
    let signedAt;
    let comment;

    if (index < currentIndex) {
      if (status === "returned" && index === currentIndex - 1) {
        stepStatus = "pending";
      } else if ((status === "approved" || status === "acknowledged") && index === levels.length - 1) {
        stepStatus = "approved";
        signedAt = daysAgo(levels.length - index);
        comment = "อนุมัติ";
      } else {
        stepStatus = "verified";
        signedAt = daysAgo(levels.length - index);
        comment = index === 0 ? "ตรวจสอบ Cost ถูกต้อง อนุมัติให้ส่งต่อ" : "รายละเอียดสอดคล้องกับ Solution Design";
      }
    }

    if (index === currentIndex) {
      if (status === "returned") {
        stepStatus = "returned";
        signedAt = daysAgo(1);
      } else if (status === "rejected") {
        stepStatus = "rejected";
        signedAt = daysAgo(1);
      } else if (status === "approved" || status === "acknowledged") {
        stepStatus = "approved";
        signedAt = daysAgo(1);
      } else {
        stepStatus = "pending";
      }
      comment = currentComment;
    }

    return {
      level,
      approverName: approverByLevel[level],
      status: stepStatus,
      signedAt,
      comment,
    };
  });
}

export const initialEstimations = [
  {
    estNo: "EST-202601-149",
    revision: 1,
    customer: "บริษัท ทดสอบ จำกัด",
    project: "ระบบสื่อสารความเร็วสูง",
    department: "AM1",
    saleName: "Chananthicha Wongsan (คุณแอ๊ว)",
    saleId: "sale01",
    presaleName: "Noppadol Sanmaneechai",
    presaleId: "pre01",
    serviceType: "SI Connectivity (AM)",
    projectValue: 32400,
    margin: 12.99,
    paybackMonths: 1,
    contractMonths: 12,
    hasOtherCosts: false,
    status: "pending",
    deleted: false,
    currentStepIndex: 1,
    approvalChain: makeApprovalChain(["MANAGER", "MGMT", "CLEVEL"], 1, "รบกวนพิจารณา Margin ที่ 12.99%", "pending"),
    history: [
      { type: "draft", byName: "Noppadol Sanmaneechai", byRole: "presale", at: daysAgo(5) },
      { type: "submit", byName: "Chananthicha Wongsan (คุณแอ๊ว)", byRole: "sale", at: daysAgo(4), comment: "ขออนุมัติ" },
      { type: "verify", byName: "Kritpas Vorathananon", byRole: "manager", byLevel: "MANAGER", at: daysAgo(3), comment: "ตรวจสอบถูกต้อง" },
    ],
    createdAt: daysAgo(5),
    updatedAt: daysAgo(3),
  },
  {
    estNo: "EST-202601-150",
    revision: 2,
    parentEstNo: "EST-202601-150",
    customer: "ธนาคารกรุงไทย",
    project: "Smart Meeting Room 5 ห้อง (Maxhub V6)",
    department: "Audio Visual (A/V)",
    saleName: "Chutidet Jakrungrog (คุณต่อ)",
    saleId: "sale03",
    presaleName: "Komen Srithaneschai",
    presaleId: "pre02",
    serviceType: "Audio Visual (A/V)",
    projectValue: 2850000,
    margin: 18.5,
    paybackMonths: 3,
    contractMonths: 36,
    hasOtherCosts: true,
    status: "pending",
    deleted: false,
    currentStepIndex: 2,
    approvalChain: makeApprovalChain(["MANAGER", "MGMT", "CLEVEL", "CEO"], 2, undefined, "pending"),
    history: [
      { type: "draft", byName: "Komen Srithaneschai", byRole: "presale", at: daysAgo(10) },
      { type: "submit", byName: "Chutidet Jakrungrog (คุณต่อ)", byRole: "sale", at: daysAgo(9), comment: "Rev 2: ปรับ Margin ขึ้น" },
      { type: "verify", byName: "Kritpas Vorathananon", byRole: "manager", byLevel: "MANAGER", at: daysAgo(8) },
      { type: "verify", byName: "Pasu Markboonsog", byRole: "management", byLevel: "MGMT", at: daysAgo(5) },
    ],
    createdAt: daysAgo(10),
    updatedAt: daysAgo(5),
  },
  {
    estNo: "EST-202601-151",
    revision: 1,
    customer: "มหาวิทยาลัยมหิดล",
    project: "LED Display 4x6m (Leyard)",
    department: "Audio Visual (A/V)",
    saleName: "Chutidet Jakrungrog (คุณต่อ)",
    saleId: "sale03",
    presaleName: "Komen Srithaneschai",
    presaleId: "pre02",
    serviceType: "SI Audio Visual",
    projectValue: 1250000,
    margin: 8.2,
    paybackMonths: 5,
    contractMonths: 24,
    hasOtherCosts: false,
    status: "pending",
    deleted: false,
    currentStepIndex: 0,
    approvalChain: [
      { level: "MANAGER", approverName: "Kritpas Vorathananon", status: "pending", returnedFrom: mahidolReturnInfo },
      {
        level: "MGMT",
        approverName: "Pasu Markboonsog",
        status: "returned",
        signedAt: mahidolReturnAt,
        comment: mahidolReturnComment,
        returnInfo: mahidolReturnInfo,
      },
      { level: "CLEVEL", approverName: "Parinya Sahabhatsombut", status: "pending" },
      { level: "CEO", approverName: "Vasavas Nonsopa", status: "pending" },
    ],
    history: [
      { type: "draft", byName: "Komen Srithaneschai", byRole: "presale", at: daysAgo(7) },
      { type: "submit", byName: "Chutidet Jakrungrog (คุณต่อ)", byRole: "sale", at: daysAgo(6) },
      { type: "verify", byName: "Kritpas Vorathananon", byRole: "manager", byLevel: "MANAGER", at: daysAgo(5), comment: "ตรวจสอบ Cost ถูกต้อง ส่งต่อ" },
      { type: "return", byName: "Pasu Markboonsog", byRole: "management", byLevel: "MGMT", at: mahidolReturnAt, comment: mahidolReturnComment, fromLevel: "MGMT", fromApproverName: "Pasu Markboonsog", toLevel: "MANAGER", toApproverName: "Kritpas Vorathananon" },
    ],
    createdAt: daysAgo(7),
    updatedAt: daysAgo(2),
  },
  {
    estNo: "EST-202601-152",
    revision: 1,
    customer: "กรมสรรพากร",
    project: "Firewall + Cybersecurity Suite",
    department: "Government",
    saleName: "Parit Nakpun (คุณโป้ย)",
    saleId: "sale02",
    presaleName: "Woraphat Laohaudomphan",
    presaleId: "pre03",
    serviceType: "Data & Security · Cyber Security",
    projectValue: 4200000,
    margin: 9.5,
    paybackMonths: 8,
    contractMonths: 36,
    hasOtherCosts: true,
    status: "pending",
    deleted: false,
    currentStepIndex: 3,
    approvalChain: makeApprovalChain(["MANAGER", "MGMT", "CLEVEL", "CEO"], 3, "รอ CEO อนุมัติขั้นสุดท้าย", "pending"),
    history: [
      { type: "draft", byName: "Woraphat Laohaudomphan", byRole: "presale", at: daysAgo(15) },
      { type: "submit", byName: "Parit Nakpun (คุณโป้ย)", byRole: "sale", at: daysAgo(14), comment: "งานราชการ มูลค่าสูง" },
      { type: "verify", byName: "Jirad Kachanunyanawut", byRole: "manager", byLevel: "MANAGER", at: daysAgo(12) },
      { type: "verify", byName: "Pasu Markboonsog", byRole: "management", byLevel: "MGMT", at: daysAgo(9) },
      { type: "verify", byName: "Parinya Sahabhatsombut", byRole: "clevel", byLevel: "CLEVEL", at: daysAgo(4) },
    ],
    createdAt: daysAgo(15),
    updatedAt: daysAgo(4),
  },
  {
    estNo: "EST-202601-153",
    revision: 1,
    customer: "SCG Cement",
    project: "Zoom Phone PBX (200 users)",
    department: "Communication",
    saleName: "Chananthicha Wongsan (คุณแอ๊ว)",
    saleId: "sale01",
    presaleName: "Woraphat Laohaudomphan",
    presaleId: "pre03",
    serviceType: "Communication · Zoom Phone",
    projectValue: 750000,
    margin: 32.5,
    paybackMonths: 2,
    contractMonths: 24,
    hasOtherCosts: false,
    status: "approved",
    deleted: false,
    currentStepIndex: 2,
    approvalChain: makeApprovalChain(["MANAGER", "MGMT", "CLEVEL"], 2, undefined, "approved"),
    history: [
      { type: "draft", byName: "Woraphat Laohaudomphan", byRole: "presale", at: daysAgo(20) },
      { type: "submit", byName: "Chananthicha Wongsan (คุณแอ๊ว)", byRole: "sale", at: daysAgo(19) },
      { type: "verify", byName: "Kritpas Vorathananon", byRole: "manager", byLevel: "MANAGER", at: daysAgo(17) },
      { type: "verify", byName: "Pasu Markboonsog", byRole: "management", byLevel: "MGMT", at: daysAgo(14) },
      { type: "approve", byName: "Parinya Sahabhatsombut", byRole: "clevel", byLevel: "CLEVEL", at: daysAgo(10), comment: "อนุมัติ" },
    ],
    createdAt: daysAgo(20),
    updatedAt: daysAgo(10),
    acknowledged: false,
  },
  {
    estNo: "EST-202601-154",
    revision: 1,
    customer: "การไฟฟ้านครหลวง",
    project: "CCTV Surveillance 120 ตัว",
    department: "Government",
    saleName: "Parit Nakpun (คุณโป้ย)",
    saleId: "sale02",
    presaleName: "Woraphat Laohaudomphan",
    presaleId: "pre03",
    serviceType: "SI Government",
    projectValue: 6500000,
    margin: 6.2,
    paybackMonths: 11,
    contractMonths: 12,
    hasOtherCosts: true,
    status: "rejected",
    deleted: false,
    currentStepIndex: 3,
    approvalChain: makeApprovalChain(["MANAGER", "MGMT", "CLEVEL", "CEO"], 3, "Margin ต่ำเกินไป", "rejected"),
    history: [
      { type: "draft", byName: "Woraphat Laohaudomphan", byRole: "presale", at: daysAgo(25) },
      { type: "submit", byName: "Parit Nakpun (คุณโป้ย)", byRole: "sale", at: daysAgo(24) },
      { type: "verify", byName: "Jirad Kachanunyanawut", byRole: "manager", byLevel: "MANAGER", at: daysAgo(23) },
      { type: "verify", byName: "Pasu Markboonsog", byRole: "management", byLevel: "MGMT", at: daysAgo(22) },
      { type: "verify", byName: "Parinya Sahabhatsombut", byRole: "clevel", byLevel: "CLEVEL", at: daysAgo(18) },
      { type: "reject", byName: "Vasavas Nonsopa", byRole: "ceo", byLevel: "CEO", at: daysAgo(15), comment: "Margin ต่ำเกินไป" },
    ],
    createdAt: daysAgo(25),
    updatedAt: daysAgo(15),
  },
  {
    estNo: "EST-202602-001",
    revision: 1,
    customer: "CP All",
    project: "Public Address ในร้าน 7-11 (50 สาขา)",
    department: "Zound & Workplace",
    saleName: "Poowathep Ratsamee (คุณต๊อบ)",
    saleId: "sale04",
    presaleName: "Komen Srithaneschai",
    presaleId: "pre02",
    serviceType: "Zound & Workplace",
    projectValue: 1800000,
    margin: 22,
    paybackMonths: 4,
    contractMonths: 24,
    hasOtherCosts: false,
    status: "draft",
    deleted: false,
    currentStepIndex: -1,
    approvalChain: makeApprovalChain(["MANAGER", "MGMT", "CEO"], -1, undefined, "draft"),
    history: [{ type: "draft", byName: "Komen Srithaneschai", byRole: "presale", at: daysAgo(1), comment: "ร่างเอกสาร" }],
    createdAt: daysAgo(1),
    updatedAt: daysAgo(1),
  },
  {
    estNo: "EST-202602-002",
    revision: 1,
    customer: "AIS",
    project: "Aver Conferencing Camera (12 ห้อง)",
    department: "Communication",
    saleName: "Chananthicha Wongsan (คุณแอ๊ว)",
    saleId: "sale01",
    presaleName: "Woraphat Laohaudomphan",
    presaleId: "pre03",
    serviceType: "Communication · UC",
    projectValue: 480000,
    margin: 35,
    paybackMonths: 1,
    contractMonths: 12,
    hasOtherCosts: false,
    status: "pending",
    deleted: false,
    currentStepIndex: 0,
    approvalChain: makeApprovalChain(["MANAGER"], 0, undefined, "pending"),
    history: [
      { type: "draft", byName: "Woraphat Laohaudomphan", byRole: "presale", at: daysAgo(2) },
      { type: "submit", byName: "Chananthicha Wongsan (คุณแอ๊ว)", byRole: "sale", at: daysAgo(1) },
    ],
    createdAt: daysAgo(2),
    updatedAt: daysAgo(1),
  },
  {
    estNo: "EST-202601-148",
    revision: 1,
    customer: "บริษัท ทดลอง จำกัด",
    project: "ทดสอบระบบ (ยกเลิก)",
    department: "AM1",
    saleName: "Chananthicha Wongsan (คุณแอ๊ว)",
    saleId: "sale01",
    presaleName: "Noppadol Sanmaneechai",
    presaleId: "pre01",
    serviceType: "SI Connectivity (AM)",
    projectValue: 50000,
    margin: 15,
    paybackMonths: 2,
    contractMonths: 12,
    hasOtherCosts: false,
    status: "draft",
    deleted: true,
    currentStepIndex: -1,
    approvalChain: makeApprovalChain(["MANAGER"], -1, undefined, "draft"),
    history: [
      { type: "draft", byName: "Noppadol Sanmaneechai", byRole: "presale", at: daysAgo(30) },
      { type: "delete", byName: "Chananthicha Wongsan (คุณแอ๊ว)", byRole: "sale", at: daysAgo(28), comment: "ลูกค้ายกเลิกโครงการ" },
    ],
    createdAt: daysAgo(30),
    updatedAt: daysAgo(28),
  },
];
