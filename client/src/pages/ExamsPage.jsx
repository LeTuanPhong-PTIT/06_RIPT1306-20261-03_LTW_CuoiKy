import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Globe, Lock, Plus } from 'lucide-react';
import { useDebounce } from '../hooks/useDebounce';
import { examService } from '../services/examService';
import { SearchInput } from '../components/ui/SearchInput';

export const ExamsPage = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const debounced = useDebounce(search, 200);
  const [exams, setExams] = useState([]);

  useEffect(() => {
    examService.listExams({ search: debounced, mode: 'manage' }).then(setExams);
  }, [debounced]);

  return (
    <div className="page-container">
      <div className="toolbar-row">
        <SearchInput value={search} onChange={setSearch} placeholder="Tìm đề thi" />
      </div>

      <div className="flat-table-wrap">
        <table className="flat-table">
          <thead>
            <tr>
              <th>Tên đề thi</th>
              <th>Môn học</th>
              <th>Mã đề</th>
              <th>Hiển thị</th>
              <th>Trạng thái</th>
              <th>Lượt nộp</th>
            </tr>
          </thead>
          <tbody className="tabular">
            {exams.map((exam) => (
              <tr key={exam.id} className="flat-table-clickable" onClick={() => navigate(`/exams/${exam.id}`)}>
                <td>
                  <strong>{exam.title}</strong>
                </td>
                <td className="muted">{exam.subjectName}</td>
                <td>{exam.code}</td>
                <td>
                  <span className="tag">
                    {exam.visibility === 'public' ? (
                      <>
                        <Globe size={13} strokeWidth={1.75} /> Công khai
                      </>
                    ) : (
                      <>
                        <Lock size={13} strokeWidth={1.75} /> Riêng tư
                      </>
                    )}
                  </span>
                </td>
                <td>
                  <span className={`tag ${exam.status === 'open' ? 'tag--success' : 'tag--danger'}`}>
                    {exam.status === 'open' ? 'Đang mở' : 'Đã đóng'}
                  </span>
                </td>
                <td>{exam.submissionCount || 0}</td>
              </tr>
            ))}
            <tr className="inline-add-row" onClick={() => navigate('/exams/new')}>
              <td colSpan={6}>
                <span className="row-gap" style={{ gap: 6 }}>
                  <Plus size={15} strokeWidth={2} />
                  Tạo đề thi mới
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
