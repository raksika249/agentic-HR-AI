import Notification from "../models/notificationModel.js";

export const getNotifications = async (req, res) => {
  try {

    const notifications = await Notification.find({
      receiver: req.user.id
    })
    .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: notifications
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: "Server error"
    });

  }
};