import { Fragment, useEffect, useState } from 'react';
import { Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { bankService } from '../services/bankService';
import { userService } from '../services/userService';
import { SearchInput } from '../components/ui/SearchInput';
import { Button } from '../components/ui/Button';

const EMPTY_SUB = { name: '', code: '', examPrefix: '', teacherId: '' };

export const AdminSubjectsPage = () => {
  const [search, setSearch] = useState('');
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  const loadAll = async () => {
    const [subList, teacherList] = await Promise.all([
      bankService.listSubjects(),
      userService.listUsers({ role: 'teacher' }),
    ]);
    setSubjects(subList);
    setTeachers(teacherList);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const filtered = subjects.filter((s) =>
    `${s.name} ${s.code} ${s.examPrefix}`.toLowerCase().includes(search.trim().toLowerCase())
  );

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    if (!editing.name.trim() || !editing.code.trim() || !editing.examPrefix.trim()) {
      return setError('Vui lòng nhập tên môn, mã học phần và tiền tố mã đề.');
    }
    if (editing.id) await bankService.updateSubject(editing.id, editing);
    else await bankService.createSubject(editing);
    setEditing(null);
    loadAll();
  };

  const handleToggleActive = async (sub) => {
    await bankService.updateSubject(sub.id, { isActive: !sub.isActive });
    loadAll();
  };

  const handleDelete = async (id) => {
    setError('');
    try {
      await bankService.deleteSubject(id);
      if (editing?.id === id) setEditing(null);
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    }
  };

  const renderInlineForm = () => (
    <tr className="inline-editor-row">
      <td colSpan={7}>
        <form className="inline-editor-box form-stack" onSubmit={handleSave}>
          <div className="form-grid-2">
            <div className="form-field">
              <label className="form-label">Tên môn học</label>
              <input
                className="form-input"
                value={editing.name}
                onChange={(e) => setEditing((p) => ({ ...p, name: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Mã học phần</label>
              <input
                className="form-input"
                value={editing.code}
                onChange={(e) => setEditing((p) => ({ ...p, code: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Tiền tố mã đề</label>
              <input
                className="form-input"
                value={editing.examPrefix}
                onChange={(e) => setEditing((p) => ({ ...p, examPrefix: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Giảng viên phụ trách</label>
              <select
                className="form-select"
                value={editing.teacherId || ''}
                onChange={(e) => setEditing((p) => ({ ...p, teacherId: e.target.value }))}
              >
                <option value="">Chưa phân công</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.fullName}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="row-gap">
            <Button type="submit" size="sm" variant="primary">
              {editing.id ? 'Lưu thay đổi' : 'Thêm môn học'}
            </Button>
            <Button size="sm" onClick={() => setEditing(null)}>
              Hủy
            </Button>
          </div>
        </form>
      </td>
    </tr>
  );

  return (
    <div className="page-container">
      <div className="toolbar-row">
        <SearchInput value={search} onChange={setSearch} placeholder="Tìm môn học" />
      </div>

      {error && <div className="warning-banner">{error}</div>}

      <div className="flat-table-wrap">
        <table className="flat-table">
          <thead>
            <tr>
              <th>Môn học</th>
              <th>Mã HP</th>
              <th>Tiền tố</th>
              <th>Giảng viên phụ trách</th>
              <th>Dữ liệu</th>
              <th>Trạng thái</th>
              <th />
            </tr>
          </thead>
          <tbody className="tabular">
            {filtered.map((sub) => (
              <Fragment key={sub.id}>
                {editing?.id === sub.id ? (
                  renderInlineForm()
                ) : (
                  <tr className="flat-table-clickable" onClick={() => setEditing({ ...sub })}>
                    <td>
                      <strong>{sub.name}</strong>
                    </td>
                    <td className="muted">{sub.code}</td>
                    <td>{sub.examPrefix}</td>
                    <td>{sub.teacherName}</td>
                    <td className="muted">
                      {sub.questionCount} câu · {sub.examCount} đề
                    </td>
                    <td>
                      <span className={`tag ${sub.isActive ? 'tag--success' : 'tag--danger'}`}>
                        {sub.isActive ? 'Đang dùng' : 'Tạm ẩn'}
                      </span>
                    </td>
                    <td
                      style={{ textAlign: 'right', whiteSpace: 'nowrap' }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button size="sm" variant="ghost" onClick={() => handleToggleActive(sub)}>
                        {sub.isActive ? <EyeOff size={13} strokeWidth={1.75} /> : <Eye size={13} strokeWidth={1.75} />}
                        <span>{sub.isActive ? 'Tạm ẩn' : 'Hiện lại'}</span>
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => handleDelete(sub.id)}>
                        <Trash2 size={13} strokeWidth={1.75} />
                        <span>Xóa</span>
                      </Button>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}

            {editing && !editing.id ? (
              renderInlineForm()
            ) : (
              <tr className="inline-add-row" onClick={() => setEditing({ ...EMPTY_SUB })}>
                <td colSpan={7}>
                  <span className="row-gap" style={{ gap: 6 }}>
                    <Plus size={15} strokeWidth={2} />
                    Thêm môn học mới
                  </span>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
