const { SavingsGoal } = require('../models');

// @route   POST api/savings
// @desc    Create a new savings goal
exports.createGoal = async (req, res) => {
  const { name, targetAmount, targetDate, category, currentAmount } = req.body;

  try {
    const tDate = new Date(targetDate);
    const monthsRemaining = Math.max(1, (tDate - new Date()) / (1000 * 60 * 60 * 24 * 30));
    
    // Auto-calculate suggested monthly savings to hit target
    const target = parseFloat(targetAmount);
    const current = currentAmount ? parseFloat(currentAmount) : 0;
    const needed = Math.max(0, target - current);
    const autoSaveSuggested = parseFloat((needed / monthsRemaining).toFixed(2));

    const goal = await SavingsGoal.create({
      userId: req.user.id,
      name,
      targetAmount: target,
      currentAmount: current,
      targetDate: tDate,
      category: category || '',
      autoSaveSuggested
    });

    res.json(goal);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @route   GET api/savings
// @desc    Get all savings goals
exports.getGoals = async (req, res) => {
  try {
    const goals = await SavingsGoal.find({ userId: req.user.id });

    // Calculate progression metrics for each goal
    const augmentedGoals = goals.map(goal => {
      const target = goal.targetAmount;
      const current = goal.currentAmount;
      const percentage = target > 0 ? (current / target) * 100 : 0;

      // Project completion details
      const tDate = new Date(goal.targetDate);
      const today = new Date();
      const daysRemaining = Math.ceil((tDate - today) / (1000 * 60 * 60 * 24));
      
      return {
        ...goal,
        percentage: parseFloat(percentage.toFixed(1)),
        daysRemaining: Math.max(0, daysRemaining),
        isCompleted: current >= target
      };
    });

    res.json(augmentedGoals);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @route   PUT api/savings/:id
// @desc    Update savings goal or make a contribution
exports.updateGoal = async (req, res) => {
  const { name, targetAmount, targetDate, category, currentAmount, contribution } = req.body;

  try {
    let goal = await SavingsGoal.findById(req.params.id);
    if (!goal) {
      return res.status(404).json({ msg: 'Goal not found' });
    }

    if (goal.userId.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized' });
    }

    let nextCurrent = goal.currentAmount;
    if (contribution) {
      nextCurrent += parseFloat(contribution);
    } else if (currentAmount !== undefined) {
      nextCurrent = parseFloat(currentAmount);
    }

    let nextTarget = targetAmount !== undefined ? parseFloat(targetAmount) : goal.targetAmount;
    let nextTargetDate = targetDate ? new Date(targetDate) : new Date(goal.targetDate);

    // Re-calculate suggested saving rate
    const monthsRemaining = Math.max(1, (nextTargetDate - new Date()) / (1000 * 60 * 60 * 24 * 30));
    const needed = Math.max(0, nextTarget - nextCurrent);
    const autoSaveSuggested = parseFloat((needed / monthsRemaining).toFixed(2));

    const updated = await SavingsGoal.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          name: name || goal.name,
          targetAmount: nextTarget,
          currentAmount: nextCurrent,
          targetDate: nextTargetDate,
          category: category !== undefined ? category : goal.category,
          autoSaveSuggested
        }
      },
      { new: true }
    );

    res.json(updated);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @route   DELETE api/savings/:id
// @desc    Delete a savings goal
exports.deleteGoal = async (req, res) => {
  try {
    const goal = await SavingsGoal.findById(req.params.id);
    if (!goal) {
      return res.status(404).json({ msg: 'Goal not found' });
    }

    if (goal.userId.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized' });
    }

    await SavingsGoal.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Savings goal removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};
