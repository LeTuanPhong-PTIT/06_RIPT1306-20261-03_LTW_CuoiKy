import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Upload } from 'lucide-react';
import { useDebounce } from '../hooks/useDebounce';
import { bankService } from '../services/bankService';
import { SearchInput } from '../components/ui/SearchInput';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { Button } from '../components/ui/Button';
import { SubjectFolderCard } from '../components/bank/SubjectFolderCard';
import { InlineQuestionEditor } from '../components/bank/InlineQuestionEditor';

const DIFF_LABELS = { easy: 'Dễ', medium: 'Trung bình', hard: 'Khó' };

export const QuestionBankPage = () => {
  const { subjectId } = useParams();
  const navigate = useNavigate();

  const [subjects, setSubjects] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [difficulty, setDifficulty] = useState('all');
  const [search, setSearch] = useState('');
  const debounced = useDebounce(search, 200);
  const [editingId, setEditingId] = useState(null);
  const [importNote, setImportNote] = useState('');

  const activeSubject = subjects.find((s) => s.id === subjectId) || null;

  const loadSubjects = () => bankService.listSubjects().then(setSubjects);
  const loadQuestions = () => {
    if (!subjectId) return;
    bankService.listQuestions(subjectId, difficulty, debounced).then(setQuestions);
  };

  useEffect(() => {
    loadSubjects();
  }, []);

  useEffect(() => {
    setEditingId(null);
    loadQuestions();
  }, [subjectId, difficulty, debounced]);

  const handleSaveQuestion = async (payload) => {
    await bankService.saveQuestion(payload);
    setEditingId(null);
    loadQuestions();
    loadSubjects();
  };

  const handleDeleteQuestion = async (id) => {
    await bankService.deleteQuestion(id);
    setEditingId(null);
    loadQuestions();
    loadSubjects();
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !subjectId) return;
    try {
      const count = await bankService.importQuestionsFile(subjectId, file);
      setImportNote(`Đã nhập ${count} câu.`);
      setTimeout(() => setImportNote(''), 2500);
      loadQuestions();
      loadSubjects();
    } catch {
      setImportNote('Tệp không hợp lệ.');
      setTimeout(() => setImportNote(''), 2500);
    } finally {
      e.target.value = '';
    }
  };

  if (!subjectId) {
    return (
      <div className="page-container">
        <div className="card-grid">
          {subjects
            .filter((s) => s.isActive)
            .map((sub) => (
              <SubjectFolderCard key={sub.id} subject={sub} onOpen={(s) => navigate(`/bank/${s.id}`)} />
            ))}
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="row-between" style={{ marginBottom: 18 }}>
        <div className="back-crumb">
          <button type="button" className="back-crumb-btn" onClick={() => navigate('/bank')}>
            <ArrowLeft size={15} strokeWidth={1.75} />
            <span>Ngân hàng</span>
          </button>
          <span className="back-crumb-sep">/</span>
          <span className="back-crumb-title">{activeSubject?.name || ''}</span>
        </div>

        <div className="row-gap">
          {importNote && <span className="tag tag--success">{importNote}</span>}
          <label className="btn btn--sm" style={{ cursor: 'pointer' }}>
            <Upload size={14} strokeWidth={1.75} />
            <span>Nhập Excel / CSV</span>
            <input type="file" accept=".xlsx,.xls,.csv" onChange={handleImportFile} className="sr-only" />
          </label>
        </div>
      </div>

      <div className="toolbar-row">
        <SearchInput value={search} onChange={setSearch} placeholder="Tìm câu hỏi" />
        <SegmentedControl
          value={difficulty}
          onChange={setDifficulty}
          options={[
            { value: 'all', label: 'Tất cả' },
            { value: 'easy', label: 'Dễ' },
            { value: 'medium', label: 'Trung bình' },
            { value: 'hard', label: 'Khó' },
          ]}
        />
      </div>

      <div>
        {questions.map((q) =>
          editingId === q.id ? (
            <InlineQuestionEditor
              key={q.id}
              initialValue={q}
              subjectId={subjectId}
              onSave={handleSaveQuestion}
              onDelete={handleDeleteQuestion}
              onCancel={() => setEditingId(null)}
            />
          ) : (
            <div key={q.id} className="question-row" onClick={() => setEditingId(q.id)}>
              <span>{q.content}</span>
              <div className="row-gap" style={{ flexShrink: 0 }}>
                <span className="tag">{q.type === 'multiple' ? 'Nhiều đáp án' : '1 đáp án'}</span>
                <span className={`diff-pill ${q.difficulty !== 'medium' ? `diff-pill--${q.difficulty}` : ''}`}>
                  {DIFF_LABELS[q.difficulty]}
                </span>
              </div>
            </div>
          )
        )}

        {editingId === 'new' ? (
          <InlineQuestionEditor
            subjectId={subjectId}
            onSave={handleSaveQuestion}
            onCancel={() => setEditingId(null)}
          />
        ) : (
          <div style={{ padding: '14px 4px' }}>
            <Button variant="ghost" size="sm" style={{ color: 'var(--accent)' }} onClick={() => setEditingId('new')}>
              <Plus size={15} strokeWidth={2} />
              <span>Thêm câu hỏi mới</span>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
