import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { examService } from '../services/examService';
import { EmptyState } from '../components/ui/EmptyState';
import { ReviewPanel } from '../components/exam/ReviewPanel';

export const HistoryPage = () => {
  const { user } = useAuth();
  const { submissionId } = useParams();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    examService.getMyHistory(user.id).then((list) => {
      if (!active) return;
      setItems(list);
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, [user.id]);

  if (submissionId) {
    const selected = items.find((item) => item.id === submissionId);
    if (!loaded) return <div className="page-container page-container--narrow" />;
    if (!selected) {
      return (
        <div className="page-container page-container--narrow">
          <div className="back-crumb" style={{ marginBottom: 20 }}>
            <button type="button" className="back-crumb-btn" onClick={() => navigate('/history')}>
              <ArrowLeft size={15} strokeWidth={1.75} />
              <span>Lịch sử</span>
            </button>
          </div>
          <EmptyState message="Không tìm thấy bài làm này." />
        </div>
      );
    }

    return (
      <div className="page-container page-container--narrow">
        <div className="row-between" style={{ marginBottom: 24 }}>
          <div className="back-crumb">
            <button type="button" className="back-crumb-btn" onClick={() => navigate('/history')}>
              <ArrowLeft size={15} strokeWidth={1.75} />
              <span>Lịch sử</span>
            </button>
            <span className="back-crumb-sep">/</span>
            <span className="back-crumb-title">{selected.examTitle}</span>
          </div>
        </div>
        <ReviewPanel submission={selected} />
      </div>
    );
  }

  return (
    <div className="page-container">
      {items.length === 0 ? (
        <EmptyState message="Chưa có bài thi nào đã nộp." />
      ) : (
        <div className="flat-table-wrap">
          <table className="flat-table">
            <thead>
              <tr>
                <th>Đề thi</th>
                <th>Mã đề</th>
                <th>Điểm</th>
                <th>Đúng</th>
                <th>Nộp lúc</th>
                <th />
              </tr>
            </thead>
            <tbody className="tabular">
              {items.map((item) => (
                <tr key={item.id} className="flat-table-clickable" onClick={() => navigate(`/history/${item.id}`)}>
                  <td>
                    <strong>{item.examTitle}</strong>
                  </td>
                  <td className="muted">{item.examCode}</td>
                  <td>
                    <strong>{item.score}</strong>
                  </td>
                  <td>
                    {item.correctCount}/{item.totalQuestions}
                  </td>
                  <td className="muted">{new Date(item.submittedAt).toLocaleString('vi-VN')}</td>
                  <td style={{ textAlign: 'right' }}>
                    <span className="tag tag--accent">
                      Xem lại <ArrowRight size={13} strokeWidth={1.75} />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
