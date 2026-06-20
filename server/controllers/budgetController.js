const { Budget, Transaction } = require('../models');

// Helper to get current month YYYY-MM
function getCurrentMonthString() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

// @route   POST api/budgets
// @desc    Set or update a budget for a month
exports.setBudget = async (req, res) => {
  const { month, totalLimit, categoryBudgets } = req.body;
  const targetMonth = month || getCurrentMonthString();

  try {
    let budget = await Budget.findOne({ userId: req.user.id, month: targetMonth });

    if (budget) {
      // Update existing budget
      budget = await Budget.findByIdAndUpdate(
        budget._id,
        {
          $set: {
            totalLimit: parseFloat(totalLimit),
            categoryBudgets: categoryBudgets || {}
          }
        },
        { new: true }
      );
    } else {
      // Create new budget
      budget = await Budget.create({
        userId: req.user.id,
        month: targetMonth,
        totalLimit: parseFloat(totalLimit),
        categoryBudgets: categoryBudgets || {}
      });
    }

    res.json(budget);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @route   GET api/budgets/current
// @desc    Get current month's budget with utilization metrics
exports.getCurrentBudget = async (req, res) => {
  const targetMonth = req.query.month || getCurrentMonthString();

  try {
    let budget = await Budget.findOne({ userId: req.user.id, month: targetMonth });

    // Fallback: If no budget is defined, let's return a default mock budget so the UI doesn't break
    if (!budget) {
      budget = {
        userId: req.user.id,
        month: targetMonth,
        totalLimit: 50000,
        categoryBudgets: {
          Food: 10000,
          Shopping: 8000,
          Bills: 15000,
          Entertainment: 5000,
          Travel: 5000,
          Transport: 3000
        },
        notificationsSent: []
      };
    }

    // Convert map to plain object for manipulation (if it is a Map object from Mongoose)
    let categoryBudgetsObj = {};
    if (budget.categoryBudgets && typeof budget.categoryBudgets.forEach === 'function') {
      budget.categoryBudgets.forEach((val, key) => {
        categoryBudgetsObj[key] = val;
      });
    } else {
      categoryBudgetsObj = budget.categoryBudgets || {};
    }

    // Get all transactions for this month to calculate utilization
    // Format range: from 1st of month to end of month
    const [year, month] = targetMonth.split('-');
    const startDate = new Date(year, parseInt(month) - 1, 1);
    const endDate = new Date(year, parseInt(month), 0, 23, 59, 59, 999);

    const allTransactions = await Transaction.find({ userId: req.user.id });
    const monthlyExpenses = allTransactions.filter(t => 
      t.type === 'expense' && 
      new Date(t.date) >= startDate && 
      new Date(t.date) <= endDate
    );

    // Sum actual expenses
    let totalSpent = 0;
    const categorySpent = {};

    monthlyExpenses.forEach(t => {
      totalSpent += t.amount;
      categorySpent[t.category] = (categorySpent[t.category] || 0) + t.amount;
    });

    // Compile analytics list for category usage
    const categoryDetails = [];
    const alerts = [];

    // Loop through defined category budgets
    for (let category in categoryBudgetsObj) {
      const limit = categoryBudgetsObj[category];
      const spent = categorySpent[category] || 0;
      const percentage = limit > 0 ? (spent / limit) * 100 : 0;

      categoryDetails.push({
        category,
        limit,
        spent,
        remaining: Math.max(0, limit - spent),
        percentage: parseFloat(percentage.toFixed(1))
      });

      // Budget alerts
      if (percentage >= 100) {
        alerts.push({
          type: 'danger',
          message: `Alert: Category "${category}" has exceeded its limit! (${percentage.toFixed(0)}% used)`
        });
      } else if (percentage >= 80) {
        alerts.push({
          type: 'warning',
          message: `Warning: Category "${category}" is at ${percentage.toFixed(0)}% of its limit.`
        });
      }
    }

    // Add general total budget check
    const totalPercentage = budget.totalLimit > 0 ? (totalSpent / budget.totalLimit) * 100 : 0;
    if (totalPercentage >= 100) {
      alerts.push({
        type: 'danger',
        message: `Alert: Total monthly budget limit reached! (${totalPercentage.toFixed(0)}% spent)`
      });
    } else if (totalPercentage >= 80) {
      alerts.push({
        type: 'warning',
        message: `Warning: Total monthly budget usage is at ${totalPercentage.toFixed(0)}%.`
      });
    }

    res.json({
      budget: {
        _id: budget._id,
        month: budget.month,
        totalLimit: budget.totalLimit,
        categoryBudgets: categoryBudgetsObj
      },
      totalSpent,
      totalRemaining: Math.max(0, budget.totalLimit - totalSpent),
      totalPercentage: parseFloat(totalPercentage.toFixed(1)),
      categoryDetails,
      alerts
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};
