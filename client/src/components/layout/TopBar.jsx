import { NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Moon, Sun } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { FontPicker } from '../ui/FontPicker';
import { Button } from '../ui/Button';

const NAV_BY_ROLE = {
  student: [
    { to: '/lobby', label: 'Sảnh thi' },
    { to: '/history', label: 'Lịch sử' },
  ],
  teacher: [
    { to: '/exams', label: 'Đề thi' },
    { to: '/bank', label: 'Ngân hàng' },
  ],
  admin: [
    { to: '/admin/users', label: 'Tài khoản' },
    { to: '/admin/subjects', label: 'Môn học' },
  ],
};

const ROLE_LABELS = { student: 'Thí sinh', teacher: 'Giảng viên', admin: 'Admin' };

export const TopBar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  if (!user) return null;
  const links = NAV_BY_ROLE[user.role] || [];

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <span className="topbar-brand">
          <span className="topbar-brand-dot" aria-hidden="true" />
          OnlineExam
        </span>
        <nav className="topbar-nav" aria-label="Điều hướng chính">
          {links.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `topbar-link ${isActive ? 'topbar-link--active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="topbar-right">
        <FontPicker />
        <Button
          size="sm"
          variant="ghost"
          className="btn--icon"
          onClick={toggleTheme}
          title={theme === 'light' ? 'Chuyển sang nền tối' : 'Chuyển sang nền sáng'}
          aria-label="Đổi giao diện Sáng/Tối"
        >
          {theme === 'light' ? <Moon size={15} strokeWidth={1.75} /> : <Sun size={15} strokeWidth={1.75} />}
        </Button>

        <span className="topbar-user">
          <span>{user.fullName}</span>
          <span className="topbar-role-sep">·</span>
          <span className="muted">{ROLE_LABELS[user.role]}</span>
        </span>

        <Button size="sm" variant="ghost" onClick={handleLogout}>
          <LogOut size={14} strokeWidth={1.75} />
          <span>Đăng xuất</span>
        </Button>
      </div>
    </header>
  );
};
