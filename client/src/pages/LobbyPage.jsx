import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useAuth } from '../context/AuthContext';
import { useDebounce } from '../hooks/useDebounce';
import { examService } from '../services/examService';
import { startSession } from '../store/examSessionSlice';
import { SearchInput } from '../components/ui/SearchInput';
import { ExamCard } from '../components/exam/ExamCard';
import { EmptyState } from '../components/ui/EmptyState';
import { Button } from '../components/ui/Button';

export const LobbyPage = () => {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const activeSession = useSelector((state) => state.examSession.activeSession);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 200);
  const [exams, setExams] = useState([]);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([
      examService.listExams({ search: debouncedSearch, mode: 'lobby' }),
      examService.getMyHistory(user.id),
    ]).then(([examList, mySubs]) => {
      if (!active) return;
      setExams(examList);
      setHistory(mySubs);
    });
    return () => {
      active = false;
    };
  }, [debouncedSearch, user.id]);

  const handleEnterExam = async (exam) => {
    setError('');
    try {
      const attempt = await examService.startAttempt(exam.id, user);
      dispatch(startSession(attempt));
      navigate(`/room/${exam.id}`);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    }
  };

  return (
    <div className="page-container">
      {activeSession && (
        <div className="warning-banner row-between">
          <span>Đang làm dở: {activeSession.examTitle}</span>
          <Button size="sm" variant="accent" onClick={() => navigate(`/room/${activeSession.examId}`)}>
            Tiếp tục
          </Button>
        </div>
      )}

      <div className="toolbar-row">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Tìm kiếm hoặc nhập mã đề"
          label="Tìm đề thi hoặc nhập mã đề"
        />
      </div>

      {error && <div className="warning-banner">{error}</div>}

      {exams.length === 0 ? (
        <EmptyState message="Không có đề thi phù hợp." />
      ) : (
        <div className="card-grid">
          {exams.map((exam) => {
            const done = history.filter((h) => h.examId === exam.id).length;
            return <ExamCard key={exam.id} exam={exam} attemptsDone={done} onEnter={handleEnterExam} />;
          })}
        </div>
      )}
    </div>
  );
};
