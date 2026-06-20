const { Investment } = require('../models');

// @route   POST api/investments
// @desc    Add an investment asset
exports.addInvestment = async (req, res) => {
  const { assetType, assetName, buyPrice, quantity, currentPrice } = req.body;

  try {
    const investment = await Investment.create({
      userId: req.user.id,
      assetType,
      assetName,
      buyPrice: parseFloat(buyPrice),
      quantity: parseFloat(quantity),
      currentPrice: currentPrice ? parseFloat(currentPrice) : parseFloat(buyPrice)
    });

    res.json(investment);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @route   GET api/investments
// @desc    Get user's investments and portfolio summary
exports.getInvestments = async (req, res) => {
  try {
    const investments = await Investment.find({ userId: req.user.id });

    let totalInvested = 0;
    let totalCurrentValue = 0;
    
    // Aggregation maps
    const assetAllocation = {
      stocks: 0,
      mutual_funds: 0,
      crypto: 0,
      gold: 0,
      fd: 0
    };

    const formattedInvestments = investments.map(asset => {
      const investedAmount = asset.buyPrice * asset.quantity;
      const currentValue = asset.currentPrice * asset.quantity;
      const profitLoss = currentValue - investedAmount;
      const profitLossPercentage = investedAmount > 0 ? (profitLoss / investedAmount) * 100 : 0;

      totalInvested += investedAmount;
      totalCurrentValue += currentValue;
      
      if (assetAllocation[asset.assetType] !== undefined) {
        assetAllocation[asset.assetType] += currentValue;
      }

      return {
        ...asset,
        investedAmount,
        currentValue,
        profitLoss: parseFloat(profitLoss.toFixed(2)),
        profitLossPercentage: parseFloat(profitLossPercentage.toFixed(2))
      };
    });

    const netProfitLoss = totalCurrentValue - totalInvested;
    const netProfitLossPercentage = totalInvested > 0 ? (netProfitLoss / totalInvested) * 100 : 0;

    // Convert asset allocation into percentage ratios
    const allocationPercentage = {};
    for (let key in assetAllocation) {
      allocationPercentage[key] = totalCurrentValue > 0 
        ? parseFloat(((assetAllocation[key] / totalCurrentValue) * 100).toFixed(2))
        : 0;
    }

    res.json({
      investments: formattedInvestments,
      summary: {
        totalInvested: parseFloat(totalInvested.toFixed(2)),
        totalCurrentValue: parseFloat(totalCurrentValue.toFixed(2)),
        netProfitLoss: parseFloat(netProfitLoss.toFixed(2)),
        netProfitLossPercentage: parseFloat(netProfitLossPercentage.toFixed(2))
      },
      allocation: assetAllocation,
      allocationPercentage
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @route   PUT api/investments/:id
// @desc    Update investment price or asset holdings
exports.updateInvestment = async (req, res) => {
  const { assetName, buyPrice, quantity, currentPrice } = req.body;

  try {
    let asset = await Investment.findById(req.params.id);
    if (!asset) {
      return res.status(404).json({ msg: 'Asset not found' });
    }

    if (asset.userId.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized' });
    }

    const updatedFields = {};
    if (assetName) updatedFields.assetName = assetName;
    if (buyPrice !== undefined) updatedFields.buyPrice = parseFloat(buyPrice);
    if (quantity !== undefined) updatedFields.quantity = parseFloat(quantity);
    if (currentPrice !== undefined) updatedFields.currentPrice = parseFloat(currentPrice);

    asset = await Investment.findByIdAndUpdate(
      req.params.id,
      { $set: updatedFields },
      { new: true }
    );

    res.json(asset);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @route   DELETE api/investments/:id
// @desc    Delete investment
exports.deleteInvestment = async (req, res) => {
  try {
    const asset = await Investment.findById(req.params.id);
    if (!asset) {
      return res.status(404).json({ msg: 'Asset not found' });
    }

    if (asset.userId.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized' });
    }

    await Investment.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Asset removed from portfolio' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};
