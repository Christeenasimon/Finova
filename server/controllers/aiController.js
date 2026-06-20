const aiEngine = require('../services/aiEngine');

// @route   GET api/ai/insights
// @desc    Generate real-time AI spending habits and savings insights
exports.getInsights = async (req, res) => {
  try {
    const insights = await aiEngine.generateInsights(req.user.id);
    res.json(insights);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error generating AI insights');
  }
};
