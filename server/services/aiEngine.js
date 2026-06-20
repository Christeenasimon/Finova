const { Transaction, Budget, SavingsGoal, EMI, Investment } = require('../models');

// Helper function to query Gemini API (optional integration if key is provided)
async function queryGemini(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  try {
    const { default: fetch } = await import('node-fetch'); // dynamically import fetch for node 18+ support if needed, or use native global fetch if running Node 18+. Node 22 has native global fetch!
    // Since we're using Node 22, let's use the native fetch directly!
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt }
            ]
          }
        ]
      })
    });
    const data = await response.json();
    if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts[0]) {
      return data.candidates[0].content.parts[0].text;
    }
    return null;
  } catch (error) {
    console.error('Error calling Gemini API:', error);
    return null;
  }
}

// Generate local rule-based insights
exports.generateInsights = async (userId) => {
  try {
    const transactions = await Transaction.find({ userId });
    const budgets = await Budget.find({ userId });
    const goals = await SavingsGoal.find({ userId });
    const emis = await EMI.find({ userId });
    const investments = await Investment.find({ userId });

    const expenses = transactions.filter(t => t.type === 'expense');
    const income = transactions.filter(t => t.type === 'income');

    // 1. Calculate Monthly Incomes and Expenses
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    const monthlyIncome = income
      .filter(t => new Date(t.date).getMonth() === currentMonth && new Date(t.date).getFullYear() === currentYear)
      .reduce((sum, t) => sum + t.amount, 0);

    const monthlyExpense = expenses
      .filter(t => new Date(t.date).getMonth() === currentMonth && new Date(t.date).getFullYear() === currentYear)
      .reduce((sum, t) => sum + t.amount, 0);

    // 2. Financial Health Score Calculation (out of 100)
    let score = 75; // Baseline
    const scoreBreakdown = [];

    // Deduct for high debt/EMI load
    const totalEmiObligation = emis.reduce((sum, e) => sum + e.monthlyEmi, 0);
    const emiToIncomeRatio = monthlyIncome > 0 ? (totalEmiObligation / monthlyIncome) : 0;
    if (emiToIncomeRatio > 0.4) {
      score -= 15;
      scoreBreakdown.push('High EMI debt-to-income ratio (>40%)');
    } else if (emiToIncomeRatio > 0.2) {
      score -= 5;
      scoreBreakdown.push('Moderate EMI debt-to-income ratio (20-40%)');
    } else if (monthlyIncome > 0) {
      score += 5;
      scoreBreakdown.push('Healthy debt limits maintained');
    }

    // Reward for active investing
    const totalInvestments = investments.reduce((sum, i) => sum + (i.currentPrice * i.quantity), 0);
    if (totalInvestments > monthlyExpense * 3) {
      score += 10;
      scoreBreakdown.push('Strong investment buffer (exceeds 3 months of expenses)');
    } else if (totalInvestments > 0) {
      score += 5;
      scoreBreakdown.push('Active investment portfolio established');
    }

    // Deduct for overspending budget
    const latestBudget = budgets.sort((a, b) => b.month.localeCompare(a.month))[0];
    if (latestBudget && latestBudget.totalLimit > 0) {
      const budgetUtilization = monthlyExpense / latestBudget.totalLimit;
      if (budgetUtilization > 1.0) {
        score -= 20;
        scoreBreakdown.push('Overspent current month\'s budget');
      } else if (budgetUtilization > 0.85) {
        score -= 10;
        scoreBreakdown.push('Warning: Used over 85% of monthly budget limit');
      } else {
        score += 5;
        scoreBreakdown.push('Spent within budget limits');
      }
    }

    // Savings rate reward
    const currentSavings = monthlyIncome - monthlyExpense;
    const savingsRate = monthlyIncome > 0 ? (currentSavings / monthlyIncome) : 0;
    if (savingsRate > 0.3) {
      score += 10;
      scoreBreakdown.push('Exceptional savings rate (>30%)');
    } else if (savingsRate > 0.1) {
      score += 5;
      scoreBreakdown.push('Healthy savings rate (10-30%)');
    } else if (savingsRate < 0) {
      score -= 15;
      scoreBreakdown.push('Negative savings: Spending exceeds monthly income');
    }

    // Cap the score
    score = Math.min(100, Math.max(10, score));

    // 3. Predict Next Month Expenses
    // Calculate simple moving average of previous expenses
    let predictedExpenses = 0;
    const expenseMonths = {};
    expenses.forEach(e => {
      const date = new Date(e.date);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      expenseMonths[key] = (expenseMonths[key] || 0) + e.amount;
    });

    const monthKeys = Object.keys(expenseMonths);
    if (monthKeys.length > 0) {
      const totalHistoricalExpense = monthKeys.reduce((sum, key) => sum + expenseMonths[key], 0);
      predictedExpenses = parseFloat((totalHistoricalExpense / monthKeys.length).toFixed(2));
    } else {
      predictedExpenses = latestBudget ? latestBudget.totalLimit * 0.9 : 25000;
    }

    // 4. Unusual Spending Detection (Anomalies)
    const anomalies = [];
    if (expenses.length > 5) {
      // Calculate category averages
      const categoryAverages = {};
      const categoryCounts = {};
      expenses.forEach(e => {
        categoryAverages[e.category] = (categoryAverages[e.category] || 0) + e.amount;
        categoryCounts[e.category] = (categoryCounts[e.category] || 0) + 1;
      });

      for (let cat in categoryAverages) {
        categoryAverages[cat] = categoryAverages[cat] / categoryCounts[cat];
      }

      // Check current month's expenses for values that are > 2.5x the average
      const currentMonthExpenses = expenses.filter(t => 
        new Date(t.date).getMonth() === currentMonth && new Date(t.date).getFullYear() === currentYear
      );

      currentMonthExpenses.forEach(e => {
        const avg = categoryAverages[e.category];
        if (avg && e.amount > avg * 2.5 && e.amount > 2000) {
          anomalies.push({
            date: e.date,
            category: e.category,
            amount: e.amount,
            average: parseFloat(avg.toFixed(2)),
            message: `Unusual transaction detected: Spent ${e.amount} on ${e.category} (Category average is ${avg.toFixed(0)})`
          });
        }
      });
    }

    // 5. Generate Personalized Saving Tips
    const tips = [];
    if (savingsRate < 0.1) {
      tips.push('Try to implement the 50/30/20 rule: 50% for needs, 30% for wants, and 20% for savings.');
    }
    if (emis.length > 3) {
      tips.push('Consider consolidating high-interest loans to lower your total monthly debt payments.');
    }
    if (investments.length === 0) {
      tips.push('Inflation decreases the value of idle cash. Start small with low-risk Mutual Funds or Fixed Deposits.');
    }
    if (latestBudget && latestBudget.totalLimit > 0) {
      // Look at top expense categories
      const categorySpent = {};
      expenses.forEach(e => {
        categorySpent[e.category] = (categorySpent[e.category] || 0) + e.amount;
      });
      const topCategory = Object.keys(categorySpent).sort((a, b) => categorySpent[b] - categorySpent[a])[0];
      if (topCategory && topCategory !== 'Bills') {
        tips.push(`Your highest discretionary expense is "${topCategory}". Restricting this by 10% next month can save you around ${(categorySpent[topCategory] * 0.1).toFixed(0)}.`);
      }
    }
    if (tips.length < 3) {
      tips.push('Review your active subscriptions. Canceling services you haven\'t used this month is an easy way to save.');
      tips.push('Create a dedicated high-yield emergency savings goal covering at least 3-6 months of essential living costs.');
    }

    // 6. Check for Gemini Integration
    let geminiResponse = null;
    if (process.env.GEMINI_API_KEY) {
      const prompt = `
        You are Finova AI, a world-class financial advisor. Analyze this user's monthly data:
        - Monthly Income: ${monthlyIncome}
        - Monthly Expense: ${monthlyExpense}
        - Total EMIs: ${totalEmiObligation}
        - Total Invested Assets: ${totalInvestments}
        - Financial Health Score: ${score}/100
        - Recent Category breakdown: ${JSON.stringify(expenseMonths)}
        - Detected Anomalies: ${JSON.stringify(anomalies.map(a => a.message))}
        
        Write a short, engaging 3-sentence summary of their current financial performance and recommend 1 specific action they can take today to build wealth. Keep it encouraging, modern, and highly professional.
      `;
      geminiResponse = await queryGemini(prompt);
    }

    const aiSummary = geminiResponse || `Finova AI suggests that your spending habits look stable. Your current score is ${score}/100. Keep your discretionary category budgets active and consider setting aside 15% of your next pay check directly into automated investments to maximize compound growth.`;

    return {
      healthScore: score,
      scoreBreakdown,
      predictedExpenses,
      anomalies,
      tips,
      aiSummary
    };

  } catch (error) {
    console.error('AI Engine Error:', error);
    throw error;
  }
};
