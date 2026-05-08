import { evaluate } from 'mathjs';

export const evaluateFormula = (input, gridData) => {
  // If it doesn't start with '=', it's just a value/text
  if (!input || !input.startsWith('=')) return input;

  try {
    let formula = input.slice(1); // Remove the '='

    // Regex to find cell references like A1, B10, J5
    const cellRefRegex = /[A-J][1-9][0]?/g;

    // Replace A1 with its actual value from gridData
    const replacedFormula = formula.replace(cellRefRegex, (match) => {
      const val = gridData[match] || 0;
      // If the referenced cell is also a formula, we need its evaluated result
      // For now, we'll assume it's a number to keep it simple
      return isNaN(val) ? 0 : val;
    });

    return evaluate(replacedFormula);
  } catch (error) {
    return "#ERROR";
  }
};