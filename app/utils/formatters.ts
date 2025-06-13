export const numberFormatter = new Intl.NumberFormat("nb-NO");

export const formatCurrency = (amount: number): string => {
  return `${numberFormatter.format(amount)} kr`;
}; 