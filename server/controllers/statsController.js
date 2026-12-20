const mongoose = require("mongoose");
const Task = require("../models/Task");

// GET /api/stats/dashboard
const getDashboardStats = async (req, res, next) => {
  try {
    const userObjectId = new mongoose.Types.ObjectId(req.user.id);
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const [
      totalTasks,
      statusAggregation,
      priorityAggregation,
      subjectBreakdown,
      weeklyProgress
    ] = await Promise.all([
      Task.countDocuments({ userId: userObjectId }),

      // 1. Task counts by status
      Task.aggregate([
        { $match: { userId: userObjectId } },
        { $group: { _id: "$status", count: { $sum: 1 } } }
      ]),

      // 2. Task counts by priority
      Task.aggregate([
        { $match: { userId: userObjectId } },
        { $group: { _id: "$priority", count: { $sum: 1 } } }
      ]),

      // 3. Subject breakdown with subject name & color
      Task.aggregate([
        { $match: { userId: userObjectId } },
        {
          $group: {
            _id: "$subject",
            totalTasks: { $sum: 1 },
            completedTasks: {
              $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] }
            }
          }
        },
        {
          $lookup: {
            from: "subjects",
            localField: "_id",
            foreignField: "_id",
            as: "subjectInfo"
          }
        },
        {
          $unwind: {
            path: "$subjectInfo",
            preserveNullAndEmptyArrays: true
          }
        },
        {
          $project: {
            _id: 0,
            subjectId: "$_id",
            name: { $ifNull: ["$subjectInfo.name", "Unassigned"] },
            color: { $ifNull: ["$subjectInfo.color", "#9ca3af"] },
            totalTasks: 1,
            completedTasks: 1
          }
        },
        { $sort: { totalTasks: -1 } }
      ]),

      // 4. Weekly progress (last 7 days)
      Task.aggregate([
        {
          $match: {
            userId: userObjectId,
            createdAt: { $gte: sevenDaysAgo }
          }
        },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
            },
            created: { $sum: 1 },
            completed: {
              $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] }
            }
          }
        },
        { $sort: { _id: 1 } },
        {
          $project: {
            _id: 0,
            date: "$_id",
            created: 1,
            completed: 1
          }
        }
      ])
    ]);

    const byStatus = { pending: 0, "in-progress": 0, completed: 0 };
    statusAggregation.forEach((item) => {
      if (item._id) byStatus[item._id] = item.count;
    });

    const byPriority = { low: 0, medium: 0, high: 0 };
    priorityAggregation.forEach((item) => {
      if (item._id) byPriority[item._id] = item.count;
    });

    const completionRate =
      totalTasks > 0 ? Math.round((byStatus.completed / totalTasks) * 100) : 0;

    res.status(200).json({
      success: true,
      data: {
        totalTasks,
        completionRate,
        byStatus,
        byPriority,
        subjectBreakdown,
        weeklyProgress
      }
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getDashboardStats
};
