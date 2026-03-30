import Attendance from "../models/Attendance.js";
import { logAction } from "../services/governanceAgent.js";

export const clockIn = async (req, res) => {
  try {

    const today = new Date().toISOString().split("T")[0];

    const existing = await Attendance.findOne({
      employeeId: req.user.id,
      date: today
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Already clocked in today"
      });
    }

    const record = await Attendance.create({
      employeeId: req.user.id,
      date: today,
      clockIn: new Date()
    });

    await logAction({
  action: "CLOCK_IN",
  performedBy: req.user.id,
  targetEmployee: req.user.id,
  metadata: {
    date: today,
    time: record.clockIn
  }
});

    res.status(200).json({
      success: true,
      message: "Clock-In successful",
      data: record
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: "Server error"
    });

  }
};

export const clockOut = async (req, res) => {
  try {

    const today = new Date().toISOString().split("T")[0];

    const record = await Attendance.findOne({
      employeeId: req.user.id,
      date: today
    });

    if (!record) {
      return res.status(400).json({
        success: false,
        message: "Clock-In not found"
      });
    }

    if (record.clockOut) {
      return res.status(400).json({
        success: false,
        message: "Already clocked out"
      });
    }

    const clockOutTime = new Date();

    const hours =
      (clockOutTime - record.clockIn) / (1000 * 60 * 60);

    let status = "ABSENT";

    if (hours >= 8) status = "PRESENT";
    else if (hours >= 4) status = "HALF_DAY";

    record.clockOut = clockOutTime;
    record.workingHours = hours.toFixed(2);
    record.status = status;

    await record.save();

    await logAction({
  action: "CLOCK_OUT",
  performedBy: req.user.id,
  targetEmployee: req.user.id,
  metadata: {
    workingHours: record.workingHours,
    status: record.status
  }
});

    res.status(200).json({
      success: true,
      message: "Clock-Out successful",
      data: record
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: "Server error"
    });

  }
};

export const getAttendanceSummary = async (req, res) => {
  try {

    const records = await Attendance.find({
      employeeId: req.user.id
    });

    const present = records.filter(r => r.status === "PRESENT").length;
    const absent = records.filter(r => r.status === "ABSENT").length;
    const half = records.filter(r => r.status === "HALF_DAY").length;

    const today = new Date().toISOString().split("T")[0];

    const todayRecord = records.find(r => r.date === today);

    res.status(200).json({
      success: true,
      data: {
        presentDays: present,
        absentDays: absent,
        halfDays: half,
        todayStatus: todayRecord?.status || "NOT_MARKED"
      }
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: "Server error"
    });

  }
};