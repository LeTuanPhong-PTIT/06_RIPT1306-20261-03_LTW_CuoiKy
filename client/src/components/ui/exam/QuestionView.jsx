import { Check } from 'lucide-react';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export const QuestionView = ({ question, index, total, selectedAnswers = [], onChoose }) => {
  const isMultiple = question.type === 'multiple';

  return (
    <section>
      <div className="row-between" style={{ marginBottom: 10 }}>
        <span className="tag tabular">
          Câu {index + 1} / {total}
        </span>
        <span className="tag">{isMultiple ? 'Chọn nhiều đáp án' : 'Chọn 1 đáp án'}</span>
      </div>

      <h2 style={{ fontSize: 17, fontWeight: 600, margin: '4px 0 0', lineHeight: 1.5 }}>
        {question.content}
      </h2>

      <div className="option-list" role={isMultiple ? 'group' : 'radiogroup'}>
        {question.options.map((text, optIdx) => {
          const isSelected = selectedAnswers.includes(optIdx);
          return (
            <button
              key={`${question.questionId}-${optIdx}`}
              type="button"
              role={isMultiple ? 'checkbox' : 'radio'}
              aria-checked={isSelected}
              className={`option-item ${isSelected ? 'option-item--selected' : ''}`}
              onClick={() => onChoose(optIdx)}
            >
              <span className={`opt-badge ${isMultiple ? 'opt-badge--square' : ''}`}>
                {isMultiple && isSelected ? <Check size={13} strokeWidth={2.5} /> : LETTERS[optIdx]}
              </span>
              <span style={{ flex: 1 }}>{text}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
