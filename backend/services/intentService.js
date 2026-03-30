export const isPolicyQuestion = (message) => {

  const policyKeywords = [
    "policy",
    "leave",
    "holiday",
    "salary rule",
    "attendance rule",
    "dress code",
    "work from home",
    "probation",
    "reimbursement",
    "wfh",
    "travel policy",
    "resignation",
    "notice period",
    "benefits",
    "insurance"
  ];

  const msg = message.toLowerCase();

  return policyKeywords.some(k => msg.includes(k));
};