
import { Problem, Difficulty, GameMode } from './types';

const getRandomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

// Genera un multiplicador válido según las reglas: 1 cifra por (máximo 2 cifras <= 30)
const getValidMultiplication = () => {
  const a = getRandomInt(2, 9);
  const b = getRandomInt(2, 30);
  return { a, b, res: a * b };
};

const generateArithmetic = (difficulty: Difficulty): Problem => {
  let question = '';
  let answer = 0;

  if (difficulty === 'easy') {
    const a = getRandomInt(2, 20);
    const b = getRandomInt(2, 20);
    const op = Math.random() > 0.5 ? '+' : '-';
    question = `${a} ${op} ${b}`;
    answer = op === '+' ? a + b : a - b;
  } else if (difficulty === 'medium') {
    const { a, b, res } = getValidMultiplication();
    const c = getRandomInt(2, 20);
    const op = Math.random() > 0.5 ? '+' : '-';
    
    if (op === '+') {
      question = `${a} * ${b} + ${c}`;
      answer = res + c;
    } else {
      question = `${res} + ${c} - ${a} * ${b}`; // Variación para no dar negativo siempre
      answer = c;
    }
  } else {
    // Hard: 40% chance of power, strictly controlled multiplication
    const usePower = Math.random() < 0.4;
    const { a, b, res } = getValidMultiplication();
    
    if (usePower) {
      const exp = Math.random() > 0.5 ? 2 : 3;
      const pwr = Math.pow(2, exp);
      const c = getRandomInt(5, 20);
      const scenario = getRandomInt(1, 2);
      
      if (scenario === 1) {
        question = `2^${exp} + ${a} * ${b}`;
        answer = pwr + res;
      } else {
        question = `${a} * ${b} - 2^${exp}`;
        answer = res - pwr;
      }
    } else {
      // Combinada compleja sin potencia pero con paréntesis
      const c = getRandomInt(2, 10);
      question = `(${b} + ${c}) * ${getRandomInt(2, 5)}`;
      answer = (b + c) * (question.split('* ')[1] as any);
      // Re-check for integer and simplicity
      answer = (b + c) * parseInt(question.split('* ')[1]);
    }
  }

  return { question, answer };
};

const generateEquation = (difficulty: Difficulty): Problem => {
  if (difficulty === 'easy') {
    // x + b = c o ax = c
    if (Math.random() > 0.5) {
      const x = getRandomInt(1, 20);
      const b = getRandomInt(1, 20);
      return { question: `x + ${b} = ${x + b}`, answer: x };
    } else {
      const x = getRandomInt(1, 12);
      const a = getRandomInt(2, 9);
      return { question: `${a}x = ${a * x}`, answer: x };
    }
  } else if (difficulty === 'medium') {
    // ax + b = c
    const x = getRandomInt(-10, 15);
    const a = getRandomInt(2, 6);
    const b = getRandomInt(-15, 15);
    const c = a * x + b;
    const bDisp = b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`;
    return { question: `${a}x ${bDisp} = ${c}`, answer: x };
  } else {
    // ax + b = cx + d
    // (a-c)x = d-b
    let a, c, x;
    do {
      a = getRandomInt(4, 9);
      c = getRandomInt(1, 3);
    } while (a === c);
    
    x = getRandomInt(-5, 10);
    const b = getRandomInt(-10, 10);
    const d = (a - c) * x + b;
    
    const bDisp = b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`;
    const dDisp = d >= 0 ? `+ ${d}` : `- ${Math.abs(d)}`;
    
    // Simplificar visualmente si es 0
    const left = `${a}x ${b === 0 ? '' : bDisp}`;
    const right = `${c}x ${d === 0 ? '' : dDisp}`;
    
    return { question: `${left} = ${right}`, answer: x };
  }
};

export const generateProblem = (mode: GameMode, difficulty: Difficulty): Problem => {
  return mode === 'arithmetic' ? generateArithmetic(difficulty) : generateEquation(difficulty);
};
