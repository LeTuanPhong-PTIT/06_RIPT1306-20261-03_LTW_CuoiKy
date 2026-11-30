const SAFE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export const generateFixedExamCode = (prefix = 'EXM') => {
  const cleanPrefix = (prefix || 'EXM').replace(/[^A-Z0-9]/gi, '').toUpperCase().slice(0, 4) || 'EXM';
  let randomPart = '';
  for (let i = 0; i < 4; i += 1) {
    randomPart += SAFE_CHARS[Math.floor(Math.random() * SAFE_CHARS.length)];
  }
  return `${cleanPrefix}-${randomPart}`;
};

export const shuffleArray = (items) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

export const areAnswerSetsEqual = (selected = [], correct = []) => {
  const sortedA = [...new Set(selected)].sort((a, b) => a - b);
  const sortedB = [...new Set(correct)].sort((a, b) => a - b);
  if (sortedA.length !== sortedB.length) return false;
  return sortedA.every((value, idx) => value === sortedB[idx]);
};

export const buildShuffledQuestionSnapshot = (rawQuestions, { shuffleQuestions, shuffleOptions }) => {
  const orderedQuestions = shuffleQuestions ? shuffleArray(rawQuestions) : [...rawQuestions];

  return orderedQuestions.map((question) => {
    const indexedOptions = question.options.map((text, index) => ({
      text,
      isCorrect: question.correctAnswers.includes(index),
    }));

    const finalOptions = shuffleOptions ? shuffleArray(indexedOptions) : indexedOptions;
    const newCorrectAnswers = [];
    finalOptions.forEach((opt, newIdx) => {
      if (opt.isCorrect) newCorrectAnswers.push(newIdx);
    });

    return {
      questionId: String(question._id),
      content: question.content,
      type: question.type || 'single',
      options: finalOptions.map((opt) => opt.text),
      correctAnswers: newCorrectAnswers,
      selectedAnswers: [],
      isCorrect: false,
    };
  });
};
