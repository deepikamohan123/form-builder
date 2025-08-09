import { ValidationRule } from '../types';

export const validateField = (value: any, rules: ValidationRule[]): string | null => {
  for (const rule of rules) {
    switch (rule.type) {
      case 'required':
        if (!value || value.toString().trim() === '') {
          return rule.message || 'This field is required';
        }
        break;
      
      case 'minLength':
        if (value && value.toString().length < (rule.value as number)) {
          return rule.message || `Minimum length is ${rule.value} characters`;
        }
        break;
      
      case 'maxLength':
        if (value && value.toString().length > (rule.value as number)) {
          return rule.message || `Maximum length is ${rule.value} characters`;
        }
        break;
      
      case 'email':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (value && !emailRegex.test(value.toString())) {
          return rule.message || 'Please enter a valid email address';
        }
        break;
      
      case 'password':
        const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/;
        if (value && !passwordRegex.test(value.toString())) {
          return rule.message || 'Password must be at least 8 characters with letters and numbers';
        }
        break;
    }
  }
  return null;
};

// Simple arithmetic evaluation without using Function constructor
const evaluateArithmetic = (expression: string): number => {
  try {
    // Remove all characters except numbers, operators, and parentheses
    const sanitized = expression.replace(/[^0-9+\-*/().]/g, '');
    
    // Basic arithmetic evaluation using a simple approach
    // This is a simplified version - in production, you'd want a proper expression parser
    const tokens = sanitized.match(/(\d+\.?\d*|\+|\-|\*|\/|\(|\))/g) || [];
    
    // Simple evaluation for basic operations
    let result = 0;
    let currentNumber = '';
    let currentOperator = '+';
    
    for (const token of tokens) {
      if (/\d/.test(token)) {
        currentNumber += token;
      } else if (token === '+' || token === '-') {
        if (currentNumber) {
          const num = parseFloat(currentNumber);
          if (currentOperator === '+') result += num;
          else if (currentOperator === '-') result -= num;
          currentNumber = '';
        }
        currentOperator = token;
      }
    }
    
    if (currentNumber) {
      const num = parseFloat(currentNumber);
      if (currentOperator === '+') result += num;
      else if (currentOperator === '-') result -= num;
    }
    
    return result;
  } catch (error) {
    console.error('Error evaluating arithmetic:', error);
    return 0;
  }
};

// Helper function to extract year from date string
const getYearFromDate = (dateString: string): number => {
  try {
    const date = new Date(dateString);
    return date.getFullYear();
  } catch (error) {
    console.error('Error parsing date:', error);
    return 0;
  }
};

export const calculateDerivedValue = (formula: string, parentValues: Record<string, any>): any => {
  try {
    let result = formula;
    
    // Replace field references with actual values
    Object.keys(parentValues).forEach(fieldLabel => {
      const value = parentValues[fieldLabel];
      
      // Handle date fields specially for age calculation
      if (typeof value === 'string' && value.includes('-')) {
        // This might be a date, try to extract year
        const year = getYearFromDate(value);
        result = result.replace(new RegExp(`\\$\\{${fieldLabel}\\}`, 'g'), year.toString());
      } else {
        result = result.replace(new RegExp(`\\$\\{${fieldLabel}\\}`, 'g'), value || 0);
      }
    });
    
    // Check if the result contains arithmetic operations
    if (result.includes('+') || result.includes('-') || result.includes('*') || result.includes('/')) {
      return evaluateArithmetic(result);
    }
    
    return result;
  } catch (error) {
    console.error('Error calculating derived value:', error);
    return '';
  }
}; 