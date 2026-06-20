// Map spoken words to digits
const WORD_NUMBERS = {
  'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
  'hundred': 100, 'thousand': 1000, 'lakh': 100000, 'zero': 0
};

// Map speech categories
const CATEGORIES = {
  food: 'Food', pizza: 'Food', burger: 'Food', grocery: 'Food', dinner: 'Food', lunch: 'Food', cafe: 'Food',
  shop: 'Shopping', clothes: 'Shopping', amazon: 'Shopping', mall: 'Shopping',
  bill: 'Bills', electricity: 'Bills', water: 'Bills', rent: 'Bills', phone: 'Bills', gas: 'Bills',
  movie: 'Entertainment', game: 'Entertainment', netflix: 'Entertainment', party: 'Entertainment', show: 'Entertainment',
  school: 'Education', book: 'Education', course: 'Education', fee: 'Education',
  doctor: 'Healthcare', clinic: 'Healthcare', medicine: 'Healthcare', hospital: 'Healthcare', gym: 'Healthcare',
  cab: 'Transport', taxi: 'Transport', bus: 'Transport', metro: 'Transport', auto: 'Transport', uber: 'Transport',
  flight: 'Travel', hotel: 'Travel', trip: 'Travel', vacation: 'Travel',
  invest: 'Investment', stock: 'Investment', mutual: 'Investment', crypto: 'Investment', gold: 'Investment'
};

const INCOME_CATEGORIES = {
  salary: 'Salary', job: 'Salary', pay: 'Salary',
  freelance: 'Freelance', contract: 'Freelance', client: 'Freelance',
  scholarship: 'Scholarship',
  gift: 'Gifts', present: 'Gifts',
  dividend: 'Investments', return: 'Investments', interest: 'Investments',
  business: 'Business', shopify: 'Business', profit: 'Business'
};

// Convert spoken sentence containing number words into a float
function parseSpokenAmount(text) {
  // Find numbers in text: either digits or word digits
  const tokens = text.toLowerCase().split(/\s+/);
  let total = 0;
  let tempSum = 0;

  // Direct digits match first
  const digitMatches = text.match(/\b\d+(?:\.\d+)?\b/);
  if (digitMatches) {
    return parseFloat(digitMatches[0]);
  }

  // Word-based number parsing
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (WORD_NUMBERS[token] !== undefined) {
      const val = WORD_NUMBERS[token];
      if (val === 100 || val === 1000 || val === 100000) {
        if (tempSum === 0) tempSum = 1;
        tempSum *= val;
        total += tempSum;
        tempSum = 0;
      } else {
        tempSum += val;
      }
    }
  }
  total += tempSum;
  return total > 0 ? total : null;
}

export const parseVoiceCommand = (transcript) => {
  const text = transcript.toLowerCase();
  const result = {
    type: 'expense',
    amount: 0,
    category: 'Others',
    notes: 'Voice input: ' + transcript
  };

  // 1. Parse Transaction Type
  if (text.includes('income') || text.includes('salary') || text.includes('earn') || text.includes('received')) {
    result.type = 'income';
  } else {
    result.type = 'expense';
  }

  // 2. Parse Amount
  const amount = parseSpokenAmount(text);
  if (amount) {
    result.amount = amount;
  }

  // 3. Parse Category
  let foundCategory = null;
  const activeCategoryMap = result.type === 'income' ? INCOME_CATEGORIES : CATEGORIES;
  
  for (let keyword in activeCategoryMap) {
    if (text.includes(keyword)) {
      foundCategory = activeCategoryMap[keyword];
      break;
    }
  }

  if (foundCategory) {
    result.category = foundCategory;
  } else {
    result.category = result.type === 'income' ? 'Salary' : 'Others';
  }

  return result;
};
