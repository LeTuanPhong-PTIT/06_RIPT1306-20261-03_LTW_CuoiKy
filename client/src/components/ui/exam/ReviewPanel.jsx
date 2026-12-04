import { Check, Lock, X } from 'lucide-react';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export const ReviewPanel = ({ submission }) => {
  const canShowAnswers = submission.showAnswers !== false;

  return (
    <div className="form-stack">
      <div className="kpi-strip tabular">
        <div className="kpi-cell">
          <div className="kpi-label">Điểm số</div>
          <div className="kpi-value">{submission.score}</div>
        </div>
        <div className="kpi-cell">
          <div className="kpi-label">Số câu đúng</div>
          <div className="kpi-value">
            {submission.correctCount}/{submission.totalQuestions}
          </div>
        </div>
        <div className="kpi-cell">
          <div className="kpi-label">Rời tab</div>
          <div className="kpi-value">{submission.tabSwitchCount || 0}</div>
        </div>
        <div className="kpi-cell">
          <div className="kpi-label">Mã đề</div>
          <div className="kpi-value" style={{ fontSize: 16 }}>
            {submission.examCode}
          </div>
        </div>
      </div>

      {!canShowAnswers ? (
        <div className="empty-state">
          <span className="row-gap" style={{ justifyContent: 'center' }}>
            <Lock size={15} strokeWidth={1.75} />
            <span>Đề thi này không mở xem đáp án.</span>
          </span>
        </div>
      ) : (
        (submission.questions || []).map((q, idx) => (
          <div
            key={`${q.questionId}-${idx}`}
            style={{ paddingBottom: 18, borderBottom: '1px solid var(--border-color)' }}
          >
            <div className="row-between" style={{ marginBottom: 8 }}>
              <strong>
                Câu {idx + 1}. {q.content}
              </strong>
              <span className={`tag ${q.isCorrect ? 'tag--success' : 'tag--danger'}`}>
                {q.isCorrect ? (
                  <>
                    <Check size={13} strokeWidth={2.2} /> Đúng
                  </>
                ) : (
                  <>
                    <X size={13} strokeWidth={2.2} /> Sai
                  </>
                )}
              </span>
            </div>

            <div className="option-list" style={{ margin: '10px 0 0' }}>
              {q.options.map((opt, optIdx) => {
                const isCorrectOpt = (q.correctAnswers || []).includes(optIdx);
                const isSelectedOpt = (q.selectedAnswers || []).includes(optIdx);
                let cls = 'option-item option-item--static';
                if (isCorrectOpt) cls += ' option-item--correct';
                else if (isSelectedOpt) cls += ' option-item--wrong';

                return (
                  <div key={optIdx} className={cls}>
                    <span className={`opt-badge ${q.type === 'multiple' ? 'opt-badge--square' : ''}`}>
                      {LETTERS[optIdx]}
                    </span>
                    <span style={{ flex: 1 }}>{opt}</span>
                  </div>
                );
              })}
            </div>
          </div>
        ))
      )}
    </div>
  );
};
