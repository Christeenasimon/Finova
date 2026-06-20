const { Transaction } = require('../models');

// @route   POST api/transactions
// @desc    Create a new transaction (income or expense)
exports.createTransaction = async (req, res) => {
  const { type, amount, category, date, notes, recurring, recurringInterval, isVoiceEntered } = req.body;

  try {
    // If a file is uploaded, store its path (or simulate path)
    let receiptUrl = '';
    if (req.file) {
      receiptUrl = `/uploads/${req.file.filename}`;
    } else if (req.body.receiptUrl) {
      receiptUrl = req.body.receiptUrl;
    }

    const transaction = await Transaction.create({
      userId: req.user.id,
      type,
      amount: parseFloat(amount),
      category,
      date: date ? new Date(date) : new Date(),
      notes: notes || '',
      recurring: recurring === 'true' || recurring === true,
      recurringInterval: recurringInterval || null,
      receiptUrl,
      isVoiceEntered: isVoiceEntered === 'true' || isVoiceEntered === true
    });

    res.json(transaction);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @route   GET api/transactions
// @desc    Get all transactions for the user (with filters & search)
exports.getTransactions = async (req, res) => {
  const { type, category, search, sortBy, startDate, endDate } = req.query;

  try {
    // Build query object
    let query = { userId: req.user.id };

    if (type) {
      query.type = type;
    }
    if (category) {
      query.category = category;
    }

    // Run query
    let transactions = await Transaction.find(query);

    // Apply manual search filters (useful for JSON fallback and regex fallback)
    if (search) {
      const term = search.toLowerCase();
      transactions = transactions.filter(t => 
        (t.notes && t.notes.toLowerCase().includes(term)) ||
        (t.category && t.category.toLowerCase().includes(term)) ||
        (t.amount && t.amount.toString().includes(term))
      );
    }

    // Apply date range filters
    if (startDate) {
      const sDate = new Date(startDate);
      transactions = transactions.filter(t => new Date(t.date) >= sDate);
    }
    if (endDate) {
      const eDate = new Date(endDate);
      // Set end of day
      eDate.setHours(23, 59, 59, 999);
      transactions = transactions.filter(t => new Date(t.date) <= eDate);
    }

    // Apply sorting
    if (sortBy === 'highest') {
      transactions.sort((a, b) => b.amount - a.amount);
    } else if (sortBy === 'lowest') {
      transactions.sort((a, b) => a.amount - b.amount);
    } else if (sortBy === 'oldest') {
      transactions.sort((a, b) => new Date(a.date) - new Date(b.date));
    } else {
      // Default: 'latest' (newest first)
      transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    res.json(transactions);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @route   PUT api/transactions/:id
// @desc    Update a transaction
exports.updateTransaction = async (req, res) => {
  const { amount, category, date, notes, recurring, recurringInterval } = req.body;

  try {
    let transaction = await Transaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({ msg: 'Transaction not found' });
    }

    // Check ownership
    if (transaction.userId.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized' });
    }

    let receiptUrl = transaction.receiptUrl;
    if (req.file) {
      receiptUrl = `/uploads/${req.file.filename}`;
    }

    const updatedFields = {
      amount: amount !== undefined ? parseFloat(amount) : transaction.amount,
      category: category || transaction.category,
      date: date ? new Date(date) : transaction.date,
      notes: notes !== undefined ? notes : transaction.notes,
      recurring: recurring !== undefined ? (recurring === 'true' || recurring === true) : transaction.recurring,
      recurringInterval: recurringInterval !== undefined ? recurringInterval : transaction.recurringInterval,
      receiptUrl
    };

    transaction = await Transaction.findByIdAndUpdate(
      req.params.id,
      { $set: updatedFields },
      { new: true }
    );

    res.json(transaction);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @route   DELETE api/transactions/:id
// @desc    Delete a transaction
exports.deleteTransaction = async (req, res) => {
  try {
    let transaction = await Transaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({ msg: 'Transaction not found' });
    }

    // Check ownership
    if (transaction.userId.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized' });
    }

    await Transaction.findByIdAndDelete(req.params.id);

    res.json({ msg: 'Transaction removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};
