const { Subscription, EMI } = require('../models');

// === SUBSCRIPTION CONTROLLERS ===

// @route   POST api/subscriptions
// @desc    Add a subscription
exports.createSubscription = async (req, res) => {
  const { name, amount, billingCycle, nextPaymentDate, category } = req.body;

  try {
    const sub = await Subscription.create({
      userId: req.user.id,
      name,
      amount: parseFloat(amount),
      billingCycle: billingCycle || 'monthly',
      nextPaymentDate: new Date(nextPaymentDate),
      category: category || 'Entertainment'
    });

    res.json(sub);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @route   GET api/subscriptions
// @desc    Get all subscriptions
exports.getSubscriptions = async (req, res) => {
  try {
    const subs = await Subscription.find({ userId: req.user.id });
    res.json(subs);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @route   PUT api/subscriptions/:id
// @desc    Update subscription details
exports.updateSubscription = async (req, res) => {
  const { name, amount, billingCycle, nextPaymentDate, category } = req.body;

  try {
    let sub = await Subscription.findById(req.params.id);
    if (!sub) {
      return res.status(404).json({ msg: 'Subscription not found' });
    }

    if (sub.userId.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized' });
    }

    const updatedFields = {};
    if (name) updatedFields.name = name;
    if (amount !== undefined) updatedFields.amount = parseFloat(amount);
    if (billingCycle) updatedFields.billingCycle = billingCycle;
    if (nextPaymentDate) updatedFields.nextPaymentDate = new Date(nextPaymentDate);
    if (category) updatedFields.category = category;

    sub = await Subscription.findByIdAndUpdate(
      req.params.id,
      { $set: updatedFields },
      { new: true }
    );

    res.json(sub);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @route   DELETE api/subscriptions/:id
// @desc    Remove subscription
exports.deleteSubscription = async (req, res) => {
  try {
    const sub = await Subscription.findById(req.params.id);
    if (!sub) {
      return res.status(404).json({ msg: 'Subscription not found' });
    }

    if (sub.userId.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized' });
    }

    await Subscription.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Subscription removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};


// === EMI CONTROLLERS ===

// @route   POST api/emis
// @desc    Add an EMI tracker
exports.createEmi = async (req, res) => {
  const { loanType, loanName, totalAmount, remainingAmount, interestRate, monthlyEmi, nextEmiDate } = req.body;

  try {
    const emi = await EMI.create({
      userId: req.user.id,
      loanType,
      loanName,
      totalAmount: parseFloat(totalAmount),
      remainingAmount: parseFloat(remainingAmount),
      interestRate: parseFloat(interestRate),
      monthlyEmi: parseFloat(monthlyEmi),
      nextEmiDate: new Date(nextEmiDate)
    });

    res.json(emi);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @route   GET api/emis
// @desc    Get all EMIs
exports.getEmis = async (req, res) => {
  try {
    const emis = await EMI.find({ userId: req.user.id });
    res.json(emis);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @route   PUT api/emis/:id
// @desc    Update EMI details (e.g. paying an installment reduces remaining amount)
exports.updateEmi = async (req, res) => {
  const { loanName, remainingAmount, monthlyEmi, nextEmiDate, payInstallment } = req.body;

  try {
    let emi = await EMI.findById(req.params.id);
    if (!emi) {
      return res.status(404).json({ msg: 'EMI not found' });
    }

    if (emi.userId.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized' });
    }

    const updatedFields = {};
    if (loanName) updatedFields.loanName = loanName;
    if (monthlyEmi !== undefined) updatedFields.monthlyEmi = parseFloat(monthlyEmi);
    
    if (payInstallment) {
      // Pay an installment, deduct remaining amount and update next due date by 1 month
      updatedFields.remainingAmount = Math.max(0, emi.remainingAmount - emi.monthlyEmi);
      const nextDate = new Date(emi.nextEmiDate);
      nextDate.setMonth(nextDate.getMonth() + 1);
      updatedFields.nextEmiDate = nextDate;
    } else {
      if (remainingAmount !== undefined) updatedFields.remainingAmount = parseFloat(remainingAmount);
      if (nextEmiDate) updatedFields.nextEmiDate = new Date(nextEmiDate);
    }

    emi = await EMI.findByIdAndUpdate(
      req.params.id,
      { $set: updatedFields },
      { new: true }
    );

    res.json(emi);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @route   DELETE api/emis/:id
// @desc    Remove EMI
exports.deleteEmi = async (req, res) => {
  try {
    const emi = await EMI.findById(req.params.id);
    if (!emi) {
      return res.status(404).json({ msg: 'EMI not found' });
    }

    if (emi.userId.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized' });
    }

    await EMI.findByIdAndDelete(req.params.id);
    res.json({ msg: 'EMI tracker removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};


// === SHARED REMINDERS CONTROLLER ===

// @route   GET api/reminders
// @desc    Get all upcoming bill and subscription reminders
exports.getReminders = async (req, res) => {
  try {
    const subs = await Subscription.find({ userId: req.user.id });
    const emis = await EMI.find({ userId: req.user.id });
    const today = new Date();
    const reminders = [];

    // Process subscription billing alerts (within 7 days)
    subs.forEach(s => {
      const nextPay = new Date(s.nextPaymentDate);
      const diffTime = nextPay - today;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays >= 0 && diffDays <= 7) {
        reminders.push({
          id: `sub-${s._id}`,
          type: 'subscription',
          title: `Upcoming billing for ${s.name}`,
          amount: s.amount,
          dueDate: s.nextPaymentDate,
          daysLeft: diffDays,
          message: `Your ${s.name} subscription of ${s.amount} is due in ${diffDays} days.`
        });
      }
    });

    // Process loan installment alerts (within 7 days)
    emis.forEach(e => {
      const nextPay = new Date(e.nextEmiDate);
      const diffTime = nextPay - today;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays >= 0 && diffDays <= 7) {
        reminders.push({
          id: `emi-${e._id}`,
          type: 'emi',
          title: `EMI Installment for ${e.loanName}`,
          amount: e.monthlyEmi,
          dueDate: e.nextEmiDate,
          daysLeft: diffDays,
          message: `EMI installment of ${e.monthlyEmi} for your ${e.loanName} is due in ${diffDays} days.`
        });
      }
    });

    // Sort by urgency (fewer days left first)
    reminders.sort((a, b) => a.daysLeft - b.daysLeft);

    res.json(reminders);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};
