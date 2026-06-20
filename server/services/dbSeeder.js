const bcrypt = require('bcryptjs');
const { User, Transaction, Budget, SavingsGoal, Investment, Subscription, EMI, AdminLog } = require('../models');

// Helper to get current month YYYY-MM
function getCurrentMonthString() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

exports.seedDatabase = async () => {
  try {
    const userCount = await User.countDocuments({});
    if (userCount > 0) {
      // Database already has users, skip seeding
      return;
    }

    console.log('FINOVA SEEDER: Empty database detected. Seeding developer sample files...');

    // 1. Create a Default Developer User
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    const testUser = await User.create({
      name: 'Finova Dev Tester',
      email: 'test@finova.com',
      password: hashedPassword,
      isVerified: true,
      currency: 'INR',
      theme: 'dark',
      language: 'en'
    });

    console.log(`- Created default account: ${testUser.email} / password123`);

    // 2. Create Audit logs
    await AdminLog.create({
      userId: testUser._id,
      userName: testUser.name,
      actionType: 'AUTH_REGISTER',
      details: 'Developer test account initialized on database seeding'
    });

    await AdminLog.create({
      userId: testUser._id,
      userName: testUser.name,
      actionType: 'AUTH_VERIFY',
      details: 'Email auto-verified for testing sandbox'
    });

    // 3. Create Budgets for Current Month
    const currentMonth = getCurrentMonthString();
    await Budget.create({
      userId: testUser._id,
      month: currentMonth,
      totalLimit: 60000,
      categoryBudgets: {
        Food: 12000,
        Shopping: 10000,
        Bills: 15000,
        Entertainment: 6000,
        Travel: 10000,
        Transport: 5000,
        Others: 5000
      }
    });
    console.log(`- Seeded monthly budget caps for: ${currentMonth}`);

    // 4. Create Transaction Ledger
    const today = new Date();
    
    // Inflow transactions
    await Transaction.create({
      userId: testUser._id,
      type: 'income',
      amount: 85000,
      category: 'Salary',
      date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 15),
      notes: 'Monthly corporate salary payout',
      isVoiceEntered: false
    });

    await Transaction.create({
      userId: testUser._id,
      type: 'income',
      amount: 15000,
      category: 'Freelance',
      date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 5),
      notes: 'Fintech mobile App UI design contract',
      isVoiceEntered: true
    });

    // Outflow transactions
    const expenseSamples = [
      { amount: 850, category: 'Food', notes: 'Dominos Pizza weekend party', daysAgo: 12 },
      { amount: 3400, category: 'Food', notes: 'Weekly grocery store shopping', daysAgo: 9 },
      { amount: 5600, category: 'Shopping', notes: 'Zara winter jacket sale', daysAgo: 8 },
      { amount: 4500, category: 'Bills', notes: 'Apartment electricity bill recharge', daysAgo: 7 },
      { amount: 499, category: 'Entertainment', notes: 'Netflix premium subscription billing', daysAgo: 4, recurring: true },
      { amount: 620, category: 'Transport', notes: 'Uber cab ride to business meeting', daysAgo: 3, isVoiceEntered: true },
      { amount: 7500, category: 'Travel', notes: 'IndiGo flight tickets to Goa vacation', daysAgo: 2 },
      { amount: 10000, category: 'Investment', notes: 'Aditya Birla Mutual Fund SIP contribution', daysAgo: 1 },
      { amount: 2500, category: 'Healthcare', notes: 'Executive medical body checkup', daysAgo: 1 }
    ];

    for (let sample of expenseSamples) {
      await Transaction.create({
        userId: testUser._id,
        type: 'expense',
        amount: sample.amount,
        category: sample.category,
        date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - sample.daysAgo),
        notes: sample.notes,
        recurring: sample.recurring || false,
        recurringInterval: sample.recurring ? 'monthly' : null,
        isVoiceEntered: sample.isVoiceEntered || false
      });
    }
    console.log('- Seeded 11 ledger transactions');

    // 5. Create Savings Goals
    const targetDate1 = new Date(today.getFullYear() + 1, today.getMonth(), today.getDate());
    const targetDate2 = new Date(today.getFullYear(), today.getMonth() + 6, today.getDate());

    await SavingsGoal.create({
      userId: testUser._id,
      name: 'Emergency Savings Fund',
      targetAmount: 100000,
      currentAmount: 45000,
      targetDate: targetDate1,
      category: 'Emergency',
      autoSaveSuggested: 4583.33
    });

    await SavingsGoal.create({
      userId: testUser._id,
      name: 'Tokyo Vacation Trip',
      targetAmount: 250000,
      currentAmount: 15000,
      targetDate: targetDate2,
      category: 'Vacation',
      autoSaveSuggested: 39166.67
    });
    console.log('- Seeded 2 savings targets');

    // 6. Create Investments
    const investmentsList = [
      { assetType: 'stocks', assetName: 'Reliance Industries (RELIANCE)', buyPrice: 2400, currentPrice: 2850, qty: 10 },
      { assetType: 'mutual_funds', assetName: 'HDFC Index Fund Nifty 50', buyPrice: 15000, currentPrice: 17200, qty: 1 },
      { assetType: 'crypto', assetName: 'Bitcoin (BTC)', buyPrice: 450000, currentPrice: 520000, qty: 0.05 },
      { assetType: 'gold', assetName: 'Sovereign Gold Bond (SGB)', buyPrice: 6000, currentPrice: 7200, qty: 5 }
    ];

    for (let inv of investmentsList) {
      await Investment.create({
        userId: testUser._id,
        assetType: inv.assetType,
        assetName: inv.assetName,
        buyPrice: inv.buyPrice,
        currentPrice: inv.currentPrice,
        quantity: inv.qty
      });
    }
    console.log('- Seeded 4 investment assets');

    // 7. Create Subscriptions
    const subDate1 = new Date(today.getTime() + 4 * 24 * 60 * 60 * 1000);
    const subDate2 = new Date(today.getTime() + 5 * 24 * 60 * 60 * 1000);
    const subDate3 = new Date(today.getTime() + 15 * 24 * 60 * 60 * 1000);

    await Subscription.create({
      userId: testUser._id,
      name: 'Netflix Premium 4K',
      amount: 499,
      billingCycle: 'monthly',
      nextPaymentDate: subDate1,
      category: 'Entertainment'
    });

    await Subscription.create({
      userId: testUser._id,
      name: 'Spotify Premium Family',
      amount: 179,
      billingCycle: 'monthly',
      nextPaymentDate: subDate2,
      category: 'Entertainment'
    });

    await Subscription.create({
      userId: testUser._id,
      name: 'Gold\'s Gym Membership',
      amount: 2500,
      billingCycle: 'monthly',
      nextPaymentDate: subDate3,
      category: 'Health'
    });
    console.log('- Seeded 3 subscriptions');

    // 8. Create EMIs
    const emiDate1 = new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000);
    const emiDate2 = new Date(today.getTime() + 6 * 24 * 60 * 60 * 1000);

    await EMI.create({
      userId: testUser._id,
      loanType: 'vehicle',
      loanName: 'HDFC Car Loan',
      totalAmount: 500000,
      remainingAmount: 325000,
      interestRate: 8.75,
      monthlyEmi: 12500,
      nextEmiDate: emiDate1
    });

    await EMI.create({
      userId: testUser._id,
      loanType: 'education',
      loanName: 'SBI Student Loan',
      totalAmount: 800000,
      remainingAmount: 620000,
      interestRate: 8.25,
      monthlyEmi: 15000,
      nextEmiDate: emiDate2
    });
    console.log('- Seeded 2 EMI loan records');
    console.log('==================================================================');
    console.log('FINOVA SEEDER: Completed database seeding! Feel free to log in.');
    console.log('==================================================================\n');

  } catch (error) {
    console.error('Error seeding database:', error);
  }
};
