import { Fragment, useEffect, useState } from 'react';
import { Lock, Plus, Trash2, Unlock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDebounce } from '../hooks/useDebounce';
import { userService } from '../services/userService';
import { SearchInput } from '../components/ui/SearchInput';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { Button } from '../components/ui/Button';

const ROLE_LABELS = { student: 'Thí sinh', teacher: 'Giảng viên', admin: 'Admin' };
const EMPTY_USER = { fullName: '', email: '', password: '', studentCode: '', role: 'student' };

export const AdminUsersPage = () => {
  const { user: currentUser } = useAuth();
  const [search, setSearch] = useState('');
  const debounced = useDebounce(search, 200);
  const [roleFilter, setRoleFilter] = useState('all');
  const [users, setUsers] = useState([]);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  const loadUsers = () => userService.listUsers({ search: debounced, role: roleFilter }).then(setUsers);

  useEffect(() => {
    loadUsers();
  }, [debounced, roleFilter]);

  const handleToggleLock = async (target) => {
    setError('');
    try {
      await userService.updateUser(target.id, { isActive: !target.isActive }, currentUser.id);
      loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    }
  };

  const handleDelete = async (id) => {
    setError('');
    try {
      await userService.deleteUser(id, currentUser.id);
      if (editing?.id === id) setEditing(null);
      loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    if (!editing.fullName.trim()) return setError('Vui lòng nhập họ và tên.');
    if (!editing.id && !editing.email.trim()) return setError('Vui lòng nhập email.');
    if (!editing.id && editing.password && editing.password.length < 6) return setError('Mật khẩu phải có ít nhất 6 ký tự.');

    if (editing.id) {
      await userService.updateUser(
        editing.id,
        { fullName: editing.fullName.trim(), studentCode: editing.studentCode.trim(), role: editing.role },
        currentUser.id
      );
    } else {
      await userService.createUser(editing);
    }
    setEditing(null);
    loadUsers();
  };

  const renderInlineForm = () => (
    <tr className="inline-editor-row">
      <td colSpan={6}>
        <form className="inline-editor-box form-stack" onSubmit={handleSave}>
          <div className="form-grid-2">
            {!editing.id && (
              <div className="form-field">
                <label className="form-label">Mật khẩu</label>
                <input
                  type="password"
                  className="form-input"
                  value={editing.password || ''}
                  onChange={(e) => setEditing((p) => ({ ...p, password: e.target.value }))}
                />
              </div>
            )}
            <div className="form-field">
              <label className="form-label">Họ và tên</label>
              <input
                className="form-input"
                value={editing.fullName}
                onChange={(e) => setEditing((p) => ({ ...p, fullName: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Email</label>
              <input
                className="form-input"
                disabled={Boolean(editing.id)}
                value={editing.email}
                onChange={(e) => setEditing((p) => ({ ...p, email: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Mã SV / GV</label>
              <input
                className="form-input"
                value={editing.studentCode}
                onChange={(e) => setEditing((p) => ({ ...p, studentCode: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Vai trò</label>
              <select
                className="form-select"
                value={editing.role}
                onChange={(e) => setEditing((p) => ({ ...p, role: e.target.value }))}
              >
                <option value="student">Thí sinh</option>
                <option value="teacher">Giảng viên</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
          <div className="row-gap">
            <Button type="submit" size="sm" variant="primary">
              {editing.id ? 'Lưu thay đổi' : 'Tạo tài khoản'}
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
        <SearchInput value={search} onChange={setSearch} placeholder="Tìm tài khoản" />
        <SegmentedControl
          value={roleFilter}
          onChange={setRoleFilter}
          options={[
            { value: 'all', label: 'Tất cả' },
            { value: 'student', label: 'Thí sinh' },
            { value: 'teacher', label: 'Giảng viên' },
            { value: 'admin', label: 'Admin' },
          ]}
        />
      </div>

      {error && <div className="warning-banner">{error}</div>}

      <div className="flat-table-wrap">
        <table className="flat-table">
          <thead>
            <tr>
              <th>Họ và tên</th>
              <th>Email</th>
              <th>Mã</th>
              <th>Vai trò</th>
              <th>Trạng thái</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {users.map((item) => (
              <Fragment key={item.id}>
                {editing?.id === item.id ? (
                  renderInlineForm()
                ) : (
                  <tr className="flat-table-clickable" onClick={() => setEditing({ ...item })}>
                    <td>
                      <strong>{item.fullName}</strong>
                    </td>
                    <td className="muted">{item.email}</td>
                    <td className="tabular muted">{item.studentCode}</td>
                    <td>{ROLE_LABELS[item.role]}</td>
                    <td>
                      <span className={`tag ${item.isActive ? 'tag--success' : 'tag--danger'}`}>
                        {item.isActive ? 'Hoạt động' : 'Đã khóa'}
                      </span>
                    </td>
                    <td
                      style={{ textAlign: 'right', whiteSpace: 'nowrap' }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button size="sm" variant="ghost" onClick={() => handleToggleLock(item)}>
                        {item.isActive ? <Lock size={13} strokeWidth={1.75} /> : <Unlock size={13} strokeWidth={1.75} />}
                        <span>{item.isActive ? 'Khóa' : 'Mở khóa'}</span>
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => handleDelete(item.id)}>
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
              <tr className="inline-add-row" onClick={() => setEditing({ ...EMPTY_USER })}>
                <td colSpan={6}>
                  <span className="row-gap" style={{ gap: 6 }}>
                    <Plus size={15} strokeWidth={2} />
                    Thêm tài khoản mới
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