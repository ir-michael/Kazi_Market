import React, { createContext, useContext, useState } from 'react';

const CurrencyContext = createContext(null);

const RATES = { USD: 1, CDF: 2800, EUR: 0.92 };
const SYMBOLS = { USD: '$', CDF: 'FC', EUR: '€' };

export function CurrencyProvider({ children }) {
  const [currency, setCurrency] = useState(
    () => localStorage.getItem('kazi_currency') || 'USD'
  );

  const changeCurrency = (c) => {
    setCurrency(c);
    localStorage.setItem('kazi_currency', c);
  };

  const format = (amountUSD, originalCurrency = 'USD') => {
    const inUSD = originalCurrency === 'USD' ? amountUSD
      : originalCurrency === 'CDF' ? amountUSD / RATES.CDF
      : originalCurrency === 'EUR' ? amountUSD / RATES.EUR
      : amountUSD;
    const converted = inUSD * RATES[currency];
    return `${SYMBOLS[currency]} ${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(converted)}`;
  };

  return (
    <CurrencyContext.Provider value={{ currency, changeCurrency, format, symbols: SYMBOLS, rates: RATES }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export const useCurrency = () => useContext(CurrencyContext);
