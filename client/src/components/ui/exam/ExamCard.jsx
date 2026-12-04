import { ArrowRight, Clock, Lock } from 'lucide-react';

export const ExamCard = ({ exam, attemptsDone = 0, onEnter }) => {
  const reachedLimit = exam.maxAttempts > 0 && attemptsDone >= exam.maxAttempts;
  const now = Date.now();
  const notOpenYet = exam.scheduleMode === 'scheduled' && exam.openAt && now < new Date(exam.openAt).getTime();
  const expired = exam.scheduleMode === 'scheduled' && exam.closeAt && now > new Date(exam.closeAt).getTime();
  const disabled = reachedLimit || notOpenYet || expired;

  let statusNote = '';
  if (reachedLimit) statusNote = `Đã hết lượt (${attemptsDone}/${exam.maxAttempts})`;
  else if (notOpenYet) statusNote = 'Chưa đến giờ mở';
  else if (expired) statusNote = 'Đã quá hạn';

  return (
    <article
      className={`exam-card ${disabled ? 'exam-card--disabled' : ''}`}
      onClick={() => !disabled && onEnter(exam)}
      role="button"
      tabIndex={disabled ? -1 : 0}
      onKeyDown={(e) => {
        if (!disabled && (e.key === 'Enter' || e.key === ' ')) onEnter(exam);
      }}
    >
      <div className="exam-card-top">
        <span>{exam.subjectName}</span>
        <span className="tabular">{exam.code}</span>
      </div>

      <h3 className="exam-card-title">{exam.title}</h3>

      <div className="exam-card-meta tabular">
        <span>{exam.questionCount} câu</span>
        <span>·</span>
        <span className="row-gap" style={{ gap: 4 }}>
          <Clock size={13} strokeWidth={1.75} />
          {exam.durationMinutes} phút
        </span>
        {exam.maxAttempts > 0 && (
          <>
            <span>·</span>
            <span>Tối đa {exam.maxAttempts} lần</span>
          </>
        )}
      </div>

      <div className="exam-card-footer">
        {statusNote ? (
          <span className="tag tag--danger">{statusNote}</span>
        ) : (
          <>
            <span className="tag">
              {exam.visibility === 'private' ? (
                <>
                  <Lock size={12} strokeWidth={1.75} />
                  Riêng tư
                </>
              ) : (
                'Công khai'
              )}
            </span>
            <span className="tag tag--accent">
              Làm bài <ArrowRight size={13} strokeWidth={1.75} />
            </span>
          </>
        )}
      </div>
    </article>
  );
};
