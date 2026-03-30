import AuditLog from "../models/AuditLog.js";

export const logAction = async ({
  action,
  performedBy,
  role,
  targetEmployee,
  details,
  metadata
}) => {

  try {

    await AuditLog.create({
      action,
      performedBy,
      role,
      targetEmployee,
      details,
      metadata
    });

  } catch (err) {

    console.log("Audit Log Failed", err);

  }

};