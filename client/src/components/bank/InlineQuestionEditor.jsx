import { useState } from 'react';
import { Check, Trash2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { SegmentedControl } from '../ui/SegmentedControl';

const LETTERS = ['A', 'B', 'C', 'D'];

export const InlineQuestionEditor = ({ initialValue, subjectId, onSave, onCancel, onDelete }) => {
  const [content, setContent] = useState(initialValue?.content || '');
  const [type, setType] = useState(initialValue?.type || 'single');
  const [difficulty, setDifficulty] = useState(initialValue?.difficulty || 'medium');
  const [options, setOptions] = useState(initialValue?.options || ['', '', '', '']);
  const [correctAnswers, setCorrectAnswers] = useState(initialValue?.correctAnswers || [0]);
  const [error, setError] = useState('');

  const handleToggleCorrect = (idx) => {
    if (type === 'single') {
      setCorrectAnswers([idx]);
    } else {
      setCorrectAnswers((prev) =>
        prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx].sort((a, b) => a - b)
      );
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanedOptions = options.map((o) => o.trim());
    if (!content.trim()) return setError('Vui lòng nhập nội dung câu hỏi.');
    if (cleanedOptions.some((o) => !o)) return setError('Vui lòng nhập đủ 4 phương án A–D.');
    if (correctAnswers.length === 0) return setError('Chọn ít nhất 1 đáp án đúng.');

    onSave({
      ...(initialValue?.id ? { id: initialValue.id } : {}),
      subjectId,
      content: content.trim(),
      type,
      difficulty,
      options: cleanedOptions,
      correctAnswers,
    });
  };

  return (
    <form className="inline-editor-box form-stack" onSubmit={handleSubmit}>
      <div className="row-between">
        <SegmentedControl
          value={type}
          onChange={(val) => {
            setType(val);
            if (val === 'single' && correctAnswers.length > 1) setCorrectAnswers([correctAnswers[0]]);
          }}
          options={[
            { value: 'single', label: '1 đáp án' },
            { value: 'multiple', label: 'Nhiều đáp án' },
          ]}
        />
        <SegmentedControl
          value={difficulty}
          onChange={setDifficulty}
          options={[
            { value: 'easy', label: 'Dễ' },
            { value: 'medium', label: 'Trung bình' },
            { value: 'hard', label: 'Khó' },
          ]}
        />
      </div>

      <div className="form-field">
        <label className="form-label">Nội dung câu hỏi</label>
        <textarea
          className="form-textarea"
          rows={2}
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
      </div>

      <div className="form-grid-2">
        {options.map((opt, idx) => {
          const isCorrect = correctAnswers.includes(idx);
          return (
            <div key={idx} className="editor-opt-row">
              <button
                type="button"
                className={`editor-opt-toggle ${isCorrect ? 'editor-opt-toggle--active' : ''}`}
                onClick={() => handleToggleCorrect(idx)}
                title="Đáp án đúng"
              >
                {isCorrect ? <Check size={14} strokeWidth={2.3} /> : LETTERS[idx]}
              </button>
              <input
                className="form-input"
                aria-label={`Đáp án ${LETTERS[idx]}`}
                value={opt}
                onChange={(e) => setOptions((prev) => prev.map((v, i) => (i === idx ? e.target.value : v)))}
              />
            </div>
          );
        })}
      </div>

      {error && <div className="form-error">{error}</div>}

      <div className="row-between">
        <div>
          {initialValue?.id && (
            <Button variant="danger" size="sm" onClick={() => onDelete(initialValue.id)}>
              <Trash2 size={14} strokeWidth={1.75} />
              <span>Xóa câu hỏi</span>
            </Button>
          )}
        </div>
        <div className="row-gap">
          <Button size="sm" onClick={onCancel}>
            Hủy
          </Button>
          <Button type="submit" size="sm" variant="primary">
            Lưu câu hỏi
          </Button>
        </div>
      </div>
    </form>
  );
};
