const { User, Transaction, AdminLog } = require('../models');

// @route   GET api/admin/metrics
// @desc    Get system status and stats (Admin only or demo metrics)
exports.getMetrics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({});
    const totalTx = await Transaction.countDocuments({});
    const totalLogs = await AdminLog.countDocuments({});

    // Count feedback submissions
    const feedbackLogs = await AdminLog.find({ actionType: 'FEEDBACK_SUBMIT' });
    const avgFeedbackRating = feedbackLogs.length > 0 
      ? parseFloat((feedbackLogs.reduce((sum, log) => sum + (log.feedbackRating || 0), 0) / feedbackLogs.length).toFixed(1))
      : 5.0;

    // Compile active logs count by type
    const logs = await AdminLog.find({});
    const actionCounts = {};
    logs.forEach(l => {
      actionCounts[l.actionType] = (actionCounts[l.actionType] || 0) + 1;
    });

    res.json({
      metrics: {
        totalUsers,
        totalTransactions: totalTx,
        totalLogs,
        averageFeedbackRating: avgFeedbackRating,
        feedbackCount: feedbackLogs.length
      },
      actionsDistribution: actionCounts
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error loading admin metrics');
  }
};

// @route   GET api/admin/logs
// @desc    Get security and activity audit logs
exports.getLogs = async (req, res) => {
  try {
    const logs = await AdminLog.find({});
    logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    res.json(logs.slice(0, 100)); // Limit to latest 100 logs
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error loading audit logs');
  }
};

// @route   GET api/admin/users
// @desc    Get user list
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find({});
    // Strip passwords before returning
    const safeUsers = users.map(u => ({
      id: u._id,
      name: u.name,
      email: u.email,
      isVerified: u.isVerified,
      currency: u.currency,
      theme: u.theme,
      createdAt: u.createdAt
    }));
    res.json(safeUsers);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error loading user list');
  }
};

// @route   POST api/admin/feedback
// @desc    Submit system feedback
exports.submitFeedback = async (req, res) => {
  const { rating, comment } = req.body;

  try {
    let name = 'Guest';
    let userId = null;

    if (req.user) {
      userId = req.user.id;
      const user = await User.findById(userId);
      if (user) {
        name = user.name;
      }
    }

    const log = await AdminLog.create({
      userId,
      userName: name,
      actionType: 'FEEDBACK_SUBMIT',
      details: comment || 'No written text provided',
      feedbackRating: rating ? parseInt(rating) : 5
    });

    res.json({ msg: 'Feedback submitted successfully', log });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error submitting feedback');
  }
};
