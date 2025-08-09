import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'currencyFormat'
})
export class CurrencyFormatPipe implements PipeTransform {

  transform(value: number | string | null | undefined, currency: string = 'INR', display: string = 'symbol'): string {
    if (value === null || value === undefined || value === '') {
      return '';
    }

    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    
    if (isNaN(numValue)) {
      return '';
    }

    if (currency === 'INR') {
      // Format for Indian Rupees with lakh/crore notation
      return this.formatIndianCurrency(numValue, display);
    } else {
      // Use standard currency formatting
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency,
        currencyDisplay: display as 'symbol' | 'code' | 'name'
      }).format(numValue);
    }
  }

  private formatIndianCurrency(amount: number, display: string): string {
    const symbol = display === 'symbol' ? '₹' : 'INR';
    
    if (amount >= 10000000) { // 1 crore
      const crores = amount / 10000000;
      return `${symbol}${crores.toFixed(2)} Cr`;
    } else if (amount >= 100000) { // 1 lakh
      const lakhs = amount / 100000;
      return `${symbol}${lakhs.toFixed(2)} L`;
    } else if (amount >= 1000) { // 1 thousand
      const thousands = amount / 1000;
      return `${symbol}${thousands.toFixed(1)}K`;
    } else {
      return `${symbol}${amount.toLocaleString('en-IN')}`;
    }
  }
} 