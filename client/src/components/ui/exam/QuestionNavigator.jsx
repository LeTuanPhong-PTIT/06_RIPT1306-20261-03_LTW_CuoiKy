export const QuestionNavigator = ({ questions, currentIndex, answers, flaggedIds, onSelect }) => (
  <div className="question-nav-strip" role="navigation" aria-label="Danh sách câu hỏi">
    {questions.map((q, idx) => {
      const isAnswered = (answers[q.questionId] || []).length > 0;
      const isCurrent = idx === currentIndex;
      const isFlagged = flaggedIds.includes(q.questionId);
      const classes = ['q-nav-btn', 'tabular'];
      if (isAnswered) classes.push('q-nav-btn--answered');
      if (isCurrent) classes.push('q-nav-btn--current');

      return (
        <button
          key={q.questionId}
          type="button"
          className={classes.join(' ')}
          onClick={() => onSelect(idx)}
        >
          {idx + 1}
          {isFlagged && <span className="q-nav-flag" aria-label="Đánh dấu xem lại" />}
        </button>
      );
    })}
  </div>
);
