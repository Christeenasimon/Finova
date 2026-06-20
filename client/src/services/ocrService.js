import { createWorker } from 'tesseract.js';

// Keyword category matcher
const KEYWORDS = {
  Food: ['restaurant', 'pizza', 'cafe', 'dominos', 'starbucks', 'food', 'grill', 'bites', 'kitchen', 'supermarket', 'mart', 'groceries', 'baker', 'sweet', 'dine'],
  Shopping: ['apparel', 'clothing', 'shoes', 'hm', 'zara', 'nike', 'amazon', 'retail', 'outlet', 'mall', 'store', 'fashion'],
  Bills: ['utility', 'electric', 'telecom', 'water', 'energy', 'jio', 'airtel', 'broadband', 'invoice', 'due', 'tax'],
  Entertainment: ['movie', 'cinema', 'theatre', 'netflix', 'game', 'club', 'pub', 'lounge', 'ticket'],
  Transport: ['uber', 'ola', 'cab', 'taxi', 'fuel', 'petrol', 'diesel', 'metro', 'station'],
  Travel: ['hotel', 'stay', 'resort', 'flight', 'airline', 'booking', 'trip', 'travels']
};

function parseOCRText(text) {
  const normalizedText = text.toLowerCase();
  
  // 1. Try to find the Total Amount
  // Look for decimals like XX.XX or X,XXX.XX
  const priceRegex = /\b\d+(?:,\d{3})*(?:\.\d{2})\b/g;
  const matches = normalizedText.match(priceRegex);
  
  let totalAmount = 0;
  
  if (matches && matches.length > 0) {
    // Convert to float values
    const prices = matches.map(m => parseFloat(m.replace(/,/g, '')));
    // Heuristic: The largest price is usually the Grand Total
    totalAmount = Math.max(...prices);
  } else {
    // Fallback: look for any number after keyword "total" or "net"
    const totalLines = normalizedText.split('\n').filter(line => line.includes('total') || line.includes('amount') || line.includes('net'));
    for (let line of totalLines) {
      const numbers = line.match(/\b\d+(?:\.\d+)?\b/);
      if (numbers) {
        totalAmount = parseFloat(numbers[0]);
        break;
      }
    }
  }

  // 2. Try to detect Category
  let category = 'Others';
  let bestMatch = '';
  
  for (let cat in KEYWORDS) {
    for (let word of KEYWORDS[cat]) {
      if (normalizedText.includes(word)) {
        category = cat;
        bestMatch = word;
        break;
      }
    }
    if (category !== 'Others') break;
  }

  // 3. Propose notes
  let merchant = 'Receipt Scan';
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  if (lines.length > 0) {
    // Often the first line represents the merchant/business name
    merchant = lines[0].substring(0, 30);
  }

  return {
    amount: totalAmount > 0 ? totalAmount : 0,
    category,
    notes: `${merchant} (OCR Scanned)`
  };
}

export const scanReceipt = async (file, onProgress) => {
  try {
    const worker = await createWorker({
      logger: m => {
        if (m.status === 'recognizing text' && onProgress) {
          onProgress(Math.round(m.progress * 100));
        }
      }
    });

    // Initialize and load english model
    await worker.loadLanguage('eng');
    await worker.initialize('eng');
    
    const { data: { text } } = await worker.recognize(file);
    await worker.terminate();

    return parseOCRText(text);
  } catch (error) {
    console.error('OCR Scanning Error:', error);
    throw error;
  }
};
