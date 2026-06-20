import React, { createContext, useContext, useState, useEffect } from 'react';

const CurrencyContext = createContext();

const SYMBOLS = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£'
};

// Conversions relative to base currency (INR)
const RATES = {
  INR: 1,
  USD: 0.012,    // 1 INR = 0.012 USD
  EUR: 0.011,    // 1 INR = 0.011 EUR
  GBP: 0.0094    // 1 INR = 0.0094 GBP
};

export const CurrencyProvider = ({ children }) => {
  const [currency, setCurrencyState] = useState(() => {
    return localStorage.getItem('finova_currency') || 'INR';
  });

  const setCurrency = (newCurr) => {
    setCurrencyState(newCurr);
    localStorage.setItem('finova_currency', newCurr);
  };

  // Convert an amount from base currency (INR) to currently selected currency
  const convertValue = (val) => {
    if (val === undefined || val === null || isNaN(val)) return 0;
    const rate = RATES[currency] || 1;
    return val * rate;
  };

  // Format an amount (converts it from base currency first)
  const formatValue = (val) => {
    const converted = convertValue(val);
    const symbol = SYMBOLS[currency] || '₹';
    
    // Formatting with commas
    const options = {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    };
    
    // INR uses Indian numbering system (e.g. Lakhs), others standard international
    const locale = currency === 'INR' ? 'en-IN' : 'en-US';
    
    try {
      return symbol + converted.toLocaleString(locale, options);
    } catch (e) {
      return symbol + converted.toFixed(2);
    }
  };

  // Raw formatter (only attaches symbol, no conversion)
  const formatRawValue = (val, customCurrency = currency) => {
    const symbol = SYMBOLS[customCurrency] || '₹';
    const locale = customCurrency === 'INR' ? 'en-IN' : 'en-US';
    return symbol + val.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, convertValue, formatValue, formatRawValue, symbol: SYMBOLS[currency] }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => useContext(CurrencyContext);
