export const numberFormatter = new Intl.NumberFormat("nb-NO", { maximumFractionDigits: 0 });

export const formatCurrency = (amount: number): string => {
  return `${numberFormatter.format(Math.round(amount))} kr`;
}; 