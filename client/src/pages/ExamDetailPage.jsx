import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Check, Clock, Copy, Globe, Lock, Trash2, Upload } from 'lucide-react';
import { examService } from '../services/examService';
import { bankService } from '../services/bankService';
import { parseQuestionFile } from '../utils/questionFileParser';
import { Button } from '../components/ui/Button';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { ToggleSwitch } from '../components/ui/ToggleSwitch';
import { ScoreHistogram } from '../components/exam/ScoreHistogram';
import { ResultTable } from '../components/exam/ResultTable';

const EMPTY_FORM = {
  title: '',
  subjectId: '',
  durationMinutes: 15,
  maxAttempts: 0,
  visibility: 'public',
  status: 'open',
  scheduleMode: 'always',
  openAt: '',
  closeAt: '',
  shuffleQuestions: true,
  shuffleOptions: true,
  showAnswers: true,
  sourceMode: 'random',
  randomConfig: { easy: 2, medium: 2, hard: 1 },
  questionIds: [],
  fileQuestions: [],
};

export const ExamDetailPage = () => {
  const { examId } = useParams();
  const isNew = examId === 'new';
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = !isNew && searchParams.get('tab') === 'results' ? 'results' : 'settings';

  const [subjects, setSubjects] = useState([]);
  const [subjectQuestions, setSubjectQuestions] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [examCode, setExamCode] = useState('');
  const [submissionCount, setSubmissionCount] = useState(0);
  const [copied, setCopied] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [error, setError] = useState('');

  const [analytics, setAnalytics] = useState(null);
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('score');
  const [order, setOrder] = useState('desc');

  const switchTab = (nextTab) => {
    if (nextTab === 'results') setSearchParams({ tab: 'results' }, { replace: true });
    else setSearchParams({}, { replace: true });
  };

  useEffect(() => {
    bankService.listSubjects().then((list) => {
      setSubjects(list);
      if (isNew && list.length > 0) {
        setForm((prev) => ({ ...prev, subjectId: prev.subjectId || list[0].id }));
      }
    });
  }, [isNew]);

  useEffect(() => {
    if (isNew) return;
    examService.getExamById(examId).then((exam) => {
      if (!exam) return navigate('/exams');
      setExamCode(exam.code);
      setSubmissionCount(exam.submissionCount || 0);
      setForm({ ...EMPTY_FORM, ...exam });
    });
  }, [examId, isNew, navigate]);

  useEffect(() => {
    if (!form.subjectId) return;
    bankService.listQuestions(form.subjectId).then(setSubjectQuestions);
  }, [form.subjectId]);

  useEffect(() => {
    if (isNew || tab !== 'results') return;
    examService.getAnalytics(examId, { page, limit: 5, sortBy, order }).then(setAnalytics);
  }, [isNew, tab, examId, page, sortBy, order]);

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(examCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = await parseQuestionFile(file);
      setForm((prev) => ({ ...prev, fileQuestions: parsed }));
      setError('');
    } catch {
      setError('Không thể đọc tệp câu hỏi.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSavedNotice('');
    if (!form.title.trim()) return setError('Vui lòng nhập tên đề thi.');
    if (!form.subjectId) return setError('Vui lòng chọn môn học.');

    if (form.sourceMode === 'manual' && form.questionIds.length === 0) {
      return setError('Vui lòng chọn ít nhất 1 câu hỏi.');
    }
    if (form.sourceMode === 'file' && form.fileQuestions.length === 0) {
      return setError('Vui lòng tải tệp câu hỏi (Excel hoặc CSV).');
    }
    if (form.sourceMode === 'random') {
      const { easy = 0, medium = 0, hard = 0 } = form.randomConfig || {};
      if (easy + medium + hard <= 0) {
        return setError('Tổng số câu bốc ngẫu nhiên phải lớn hơn 0.');
      }
      const availEasy = subjectQuestions.filter((q) => q.difficulty === 'easy').length;
      const availMed = subjectQuestions.filter((q) => q.difficulty === 'medium').length;
      const availHard = subjectQuestions.filter((q) => q.difficulty === 'hard').length;
      if (easy > availEasy || medium > availMed || hard > availHard) {
        return setError(`Ngân hàng hiện có ${availEasy} Dễ, ${availMed} Trung bình, ${availHard} Khó.`);
      }
    }

    if (isNew) {
      const created = await examService.createExam(form);
      navigate(`/exams/${created.id}`, { replace: true });
    } else {
      await examService.updateExam(examId, form);
      setSavedNotice('Đã lưu.');
      setTimeout(() => setSavedNotice(''), 2000);
    }
  };

  const handleDelete = async () => {
    await examService.deleteExam(examId);
    navigate('/exams');
  };

  const handleSortChange = (field) => {
    if (sortBy === field) setOrder((o) => (o === 'desc' ? 'asc' : 'desc'));
    else {
      setSortBy(field);
      setOrder('desc');
    }
    setPage(1);
  };

  return (
    <div className="page-container page-container--narrow">
      <div className="row-between" style={{ marginBottom: 18 }}>
        <div className="back-crumb">
          <button type="button" className="back-crumb-btn" onClick={() => navigate('/exams')}>
            <ArrowLeft size={15} strokeWidth={1.75} />
            <span>Đề thi</span>
          </button>
          <span className="back-crumb-sep">/</span>
          <span className="back-crumb-title">{isNew ? 'Tạo đề mới' : form.title}</span>
        </div>

        {!isNew && examCode && (
          <Button size="sm" onClick={handleCopyCode} className="tabular">
            <span>{examCode}</span>
            {copied ? <Check size={14} strokeWidth={2} color="var(--success)" /> : <Copy size={14} strokeWidth={1.75} />}
          </Button>
        )}
      </div>

      {!isNew && (
        <div className="subtabs">
          <button
            type="button"
            className={`subtab ${tab === 'settings' ? 'subtab--active' : ''}`}
            onClick={() => switchTab('settings')}
          >
            Cài đặt
          </button>
          <button
            type="button"
            className={`subtab ${tab === 'results' ? 'subtab--active' : ''}`}
            onClick={() => switchTab('results')}
          >
            Kết quả ({submissionCount})
          </button>
        </div>
      )}

      {tab === 'settings' ? (
        <form className="form-stack" onSubmit={handleSave}>
          <div className="form-field">
            <label className="form-label" htmlFor="examTitle">Tên đề thi</label>
            <input
              id="examTitle"
              className="form-input"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            />
          </div>

          <div className="form-grid-3">
            <div className="form-field">
              <label className="form-label" htmlFor="examSubject">Môn học</label>
              <select
                id="examSubject"
                className="form-select"
                value={form.subjectId}
                onChange={(e) => setForm((p) => ({ ...p, subjectId: e.target.value, questionIds: [] }))}
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="examDuration">Thời gian (phút)</label>
              <input
                id="examDuration"
                type="number"
                min={1}
                className="form-input tabular"
                value={form.durationMinutes}
                onChange={(e) => setForm((p) => ({ ...p, durationMinutes: Number(e.target.value) || 1 }))}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="examMaxAttempts">Số lần làm tối đa</label>
              <input
                id="examMaxAttempts"
                type="number"
                min={0}
                className="form-input tabular"
                value={form.maxAttempts}
                onChange={(e) => setForm((p) => ({ ...p, maxAttempts: Number(e.target.value) || 0 }))}
              />
            </div>
          </div>

          <hr className="divider" />

          <div className="form-field">
            <span className="form-label">Hiển thị</span>
            <div className="choice-grid-2">
              <button
                type="button"
                className={`choice-btn ${form.visibility === 'public' ? 'choice-btn--active' : ''}`}
                onClick={() => setForm((p) => ({ ...p, visibility: 'public' }))}
              >
                <Globe size={15} strokeWidth={1.75} />
                <span>Công khai</span>
              </button>
              <button
                type="button"
                className={`choice-btn ${form.visibility === 'private' ? 'choice-btn--active' : ''}`}
                onClick={() => setForm((p) => ({ ...p, visibility: 'private' }))}
              >
                <Lock size={15} strokeWidth={1.75} />
                <span>Riêng tư</span>
              </button>
            </div>
          </div>

          <div className="form-field">
            <span className="form-label">Lịch mở đề</span>
            <div className="choice-grid-2">
              <button
                type="button"
                className={`choice-btn ${form.scheduleMode === 'always' ? 'choice-btn--active' : ''}`}
                onClick={() => setForm((p) => ({ ...p, scheduleMode: 'always' }))}
              >
                <Clock size={15} strokeWidth={1.75} />
                <span>Luôn mở</span>
              </button>
              <button
                type="button"
                className={`choice-btn ${form.scheduleMode === 'scheduled' ? 'choice-btn--active' : ''}`}
                onClick={() => setForm((p) => ({ ...p, scheduleMode: 'scheduled' }))}
              >
                <Calendar size={15} strokeWidth={1.75} />
                <span>Hẹn giờ</span>
              </button>
            </div>
          </div>

          {form.scheduleMode === 'scheduled' && (
            <div className="form-grid-2">
              <div className="form-field">
                <label className="form-label">Từ</label>
                <input
                  type="datetime-local"
                  className="form-input tabular"
                  value={form.openAt}
                  onChange={(e) => setForm((p) => ({ ...p, openAt: e.target.value }))}
                />
              </div>
              <div className="form-field">
                <label className="form-label">Đến</label>
                <input
                  type="datetime-local"
                  className="form-input tabular"
                  value={form.closeAt}
                  onChange={(e) => setForm((p) => ({ ...p, closeAt: e.target.value }))}
                />
              </div>
            </div>
          )}

          <hr className="divider" />

          <div className="row-between">
            <span className="form-label">Nguồn câu hỏi</span>
            <SegmentedControl
              value={form.sourceMode}
              onChange={(v) => setForm((p) => ({ ...p, sourceMode: v }))}
              options={[
                { value: 'random', label: 'Bốc ngẫu nhiên' },
                { value: 'manual', label: 'Chọn thủ công' },
                { value: 'file', label: 'Tải tệp đề' },
              ]}
            />
          </div>

          {form.sourceMode === 'random' && (
            <div className="form-grid-3">
              {['easy', 'medium', 'hard'].map((level) => (
                <div className="form-field" key={level}>
                  <label className="form-label">
                    {level === 'easy' ? 'Dễ' : level === 'medium' ? 'Trung bình' : 'Khó'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    className="form-input tabular"
                    value={form.randomConfig[level]}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        randomConfig: { ...p.randomConfig, [level]: Number(e.target.value) || 0 },
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          )}

          {form.sourceMode === 'manual' && (
            <div className="form-stack" style={{ gap: 8, maxHeight: 280, overflowY: 'auto' }}>
              {subjectQuestions.map((q) => {
                const checked = form.questionIds.includes(q.id);
                return (
                  <button
                    key={q.id}
                    type="button"
                    className={`option-item ${checked ? 'option-item--selected' : ''}`}
                    style={{ padding: '10px 12px' }}
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        questionIds: checked
                          ? p.questionIds.filter((id) => id !== q.id)
                          : [...p.questionIds, q.id],
                      }))
                    }
                  >
                    <span className="opt-badge opt-badge--square">
                      {checked ? <Check size={13} strokeWidth={2.5} /> : ''}
                    </span>
                    <span style={{ flex: 1 }}>{q.content}</span>
                  </button>
                );
              })}
            </div>
          )}

          {form.sourceMode === 'file' && (
            <div className="file-upload-row">
              <span className="tag tabular">
                {form.fileQuestions.length > 0 ? `${form.fileQuestions.length} câu hỏi` : 'Chưa có tệp'}
              </span>
              <label className="btn btn--sm" style={{ cursor: 'pointer' }}>
                <Upload size={14} strokeWidth={1.75} />
                <span>Tải Excel / CSV</span>
                <input type="file" accept=".xlsx,.xls,.csv" onChange={handleFileUpload} className="sr-only" />
              </label>
            </div>
          )}

          <hr className="divider" />

          <ToggleSwitch
            label="Đảo thứ tự câu hỏi"
            checked={form.shuffleQuestions}
            onChange={(v) => setForm((p) => ({ ...p, shuffleQuestions: v }))}
          />
          <ToggleSwitch
            label="Đảo thứ tự đáp án A–D"
            checked={form.shuffleOptions}
            onChange={(v) => setForm((p) => ({ ...p, shuffleOptions: v }))}
          />
          <ToggleSwitch
            label="Cho phép xem đáp án"
            checked={form.showAnswers !== false}
            onChange={(v) => setForm((p) => ({ ...p, showAnswers: v }))}
          />

          {error && <div className="form-error">{error}</div>}
          {savedNotice && <span className="tag tag--success">{savedNotice}</span>}

          <div className="row-between" style={{ marginTop: 8 }}>
            <div className="row-gap">
              {!isNew && (
                <>
                  <Button
                    size="sm"
                    onClick={() =>
                      setForm((p) => ({ ...p, status: p.status === 'open' ? 'closed' : 'open' }))
                    }
                  >
                    {form.status === 'open' ? 'Đóng đề' : 'Mở lại đề'}
                  </Button>
                  <Button size="sm" variant="danger" onClick={handleDelete}>
                    <Trash2 size={14} strokeWidth={1.75} />
                    <span>Xóa đề</span>
                  </Button>
                </>
              )}
            </div>
            <Button type="submit" variant="primary">
              {isNew ? 'Tạo đề thi' : 'Lưu thay đổi'}
            </Button>
          </div>
        </form>
      ) : (
        analytics && (
          <div>
            <div className="kpi-strip tabular">
              <div className="kpi-cell">
                <div className="kpi-label">Điểm trung bình</div>
                <div className="kpi-value">{analytics.summary.avgScore}</div>
              </div>
              <div className="kpi-cell">
                <div className="kpi-label">Lượt nộp</div>
                <div className="kpi-value">{analytics.summary.totalSubmissions}</div>
              </div>
              <div className="kpi-cell">
                <div className="kpi-label">Cao nhất</div>
                <div className="kpi-value">{analytics.summary.maxScore}</div>
              </div>
              <div className="kpi-cell">
                <div className="kpi-label">Tỷ lệ đạt (≥5)</div>
                <div className="kpi-value">{analytics.summary.passRate}%</div>
              </div>
            </div>

            <ScoreHistogram distribution={analytics.distribution} />

            <ResultTable
              items={analytics.items}
              allItems={analytics.allItems}
              pagination={analytics.pagination}
              sortBy={sortBy}
              order={order}
              onSortChange={handleSortChange}
              onPageChange={setPage}
              examCode={examCode}
            />
          </div>
        )
      )}
    </div>
  );
};
