import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AlertTriangle, ArrowLeft, ArrowRight, Clock, Flag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { examService } from '../services/examService';
import {
  clearSession,
  incrementTabSwitch,
  selectAnswer,
  setCurrentIndex,
  toggleFlag,
} from '../store/examSessionSlice';
import { useExamTimer } from '../hooks/useExamTimer';
import { useTabVisibility } from '../hooks/useTabVisibility';
import { QuestionNavigator } from '../components/exam/QuestionNavigator';
import { QuestionView } from '../components/exam/QuestionView';
import { Button } from '../components/ui/Button';

export const ExamRoomPage = () => {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const session = useSelector((state) => state.examSession.activeSession);

  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const isTaking = Boolean(session);
  const currentIdx = session?.currentIndex || 0;

  const goToIndex = useCallback(
    (nextIdx) => {
      if (!session) return;
      const clamped = Math.max(0, Math.min(session.questions.length - 1, nextIdx));
      dispatch(setCurrentIndex(clamped));
    },
    [session, dispatch]
  );

  const handleSubmit = useCallback(async () => {
    if (!session || submitting) return;
    setSubmitting(true);
    try {
      const graded = await examService.submitAttempt({
        submissionId: session.submissionId,
        examId: session.examId,
        examTitle: session.examTitle,
        examCode: session.examCode,
        questions: session.questions,
        answers: session.answers,
        tabSwitchCount: session.tabSwitchCount,
        currentUser: user,
      });
      dispatch(clearSession());
      navigate(`/history/${graded.id}`, { replace: true });
    } finally {
      setSubmitting(false);
      setConfirmSubmit(false);
    }
  }, [session, submitting, user, dispatch, navigate]);

  const { secondsLeft, formatted } = useExamTimer(
    session?.startedAt,
    session?.durationMinutes,
    handleSubmit,
    isTaking
  );

  const handleLeaveTab = useCallback(() => {
    dispatch(incrementTabSwitch());
  }, [dispatch]);

  useTabVisibility(handleLeaveTab, isTaking);

  useEffect(() => {
    if (!isTaking || !session) return undefined;
    const currentQuestion = session.questions[currentIdx];
    if (!currentQuestion) return undefined;

    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') goToIndex(currentIdx + 1);
      else if (e.key === 'ArrowLeft') goToIndex(currentIdx - 1);
      else if (e.key.toLowerCase() === 'f') dispatch(toggleFlag(currentQuestion.questionId));
      else {
        const keyMap = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3 };
        const optIdx = keyMap[e.key.toLowerCase()];
        if (optIdx !== undefined && optIdx < currentQuestion.options.length) {
          dispatch(
            selectAnswer({
              questionId: currentQuestion.questionId,
              optionIndex: optIdx,
              questionType: currentQuestion.type,
            })
          );
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isTaking, session, currentIdx, dispatch, goToIndex]);

  if (!session) {
    return (
      <div className="page-container page-container--narrow">
        <p className="muted">Không có phiên làm bài nào đang diễn ra.</p>
        <Button onClick={() => navigate('/lobby')}>Về Sảnh thi</Button>
      </div>
    );
  }

  const currentQuestion = session.questions[currentIdx];
  const answeredCount = Object.values(session.answers).filter((a) => a.length > 0).length;
  const isFlagged = session.flaggedIds.includes(currentQuestion.questionId);

  return (
    <div>
      <header className="exam-room-header">
        <div className="row-gap">
          <strong>{session.examTitle}</strong>
          <span className="muted tabular" style={{ fontSize: 13 }}>
            {answeredCount}/{session.questions.length} câu
          </span>
        </div>

        <div className="row-gap" style={{ gap: 12 }}>
          <span
            className="row-gap tabular"
            style={{
              gap: 6,
              fontWeight: 600,
              fontSize: 15,
              color: secondsLeft <= 60 ? 'var(--danger)' : 'var(--text-primary)',
            }}
          >
            <Clock size={15} strokeWidth={1.75} />
            {formatted}
          </span>

          {!confirmSubmit ? (
            <Button variant="primary" size="sm" onClick={() => setConfirmSubmit(true)}>
              Nộp bài
            </Button>
          ) : (
            <div className="row-gap">
              <Button size="sm" onClick={() => setConfirmSubmit(false)}>
                Hủy
              </Button>
              <Button size="sm" variant="accent" disabled={submitting} onClick={handleSubmit}>
                {submitting ? 'Đang nộp...' : 'Xác nhận nộp'}
              </Button>
            </div>
          )}
        </div>
      </header>

      <main className="page-container page-container--narrow">
        {session.tabSwitchCount > 0 && (
          <div className="warning-banner row-gap">
            <AlertTriangle size={15} strokeWidth={1.75} />
            <span>Đã rời khỏi màn hình thi {session.tabSwitchCount} lần.</span>
          </div>
        )}

        <QuestionNavigator
          questions={session.questions}
          currentIndex={currentIdx}
          answers={session.answers}
          flaggedIds={session.flaggedIds}
          onSelect={goToIndex}
        />

        <QuestionView
          question={currentQuestion}
          index={currentIdx}
          total={session.questions.length}
          selectedAnswers={session.answers[currentQuestion.questionId] || []}
          onChoose={(optIdx) =>
            dispatch(
              selectAnswer({
                questionId: currentQuestion.questionId,
                optionIndex: optIdx,
                questionType: currentQuestion.type,
              })
            )
          }
        />

        <div className="row-between">
          <Button
            size="sm"
            variant={isFlagged ? 'danger' : 'ghost'}
            onClick={() => dispatch(toggleFlag(currentQuestion.questionId))}
          >
            <Flag size={14} strokeWidth={1.75} />
            <span>{isFlagged ? 'Bỏ đánh dấu' : 'Đánh dấu xem lại'}</span>
          </Button>
          <div className="row-gap">
            <Button size="sm" disabled={currentIdx === 0} onClick={() => goToIndex(currentIdx - 1)}>
              <ArrowLeft size={14} strokeWidth={1.75} />
              <span>Câu trước</span>
            </Button>
            <Button
              size="sm"
              disabled={currentIdx === session.questions.length - 1}
              onClick={() => goToIndex(currentIdx + 1)}
            >
              <span>Câu tiếp</span>
              <ArrowRight size={14} strokeWidth={1.75} />
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
};
