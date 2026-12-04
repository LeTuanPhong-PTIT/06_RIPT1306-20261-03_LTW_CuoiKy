import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';

export const AuthPage = () => {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [fullName, setFullName] = useState('');
  const [studentCode, setStudentCode] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectByRole = (role) => {
    if (role === 'admin') navigate('/admin/users');
    else if (role === 'teacher') navigate('/exams');
    else navigate('/lobby');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.includes('@')) return setError('Email không hợp lệ.');
    if (password.length < 6) return setError('Mật khẩu phải có ít nhất 6 ký tự.');
    if (mode === 'register' && !fullName.trim()) return setError('Vui lòng nhập họ và tên.');

    try {
      setSubmitting(true);
      const user =
        mode === 'login'
          ? await login(email, password)
          : await register({ fullName, email, password, studentCode });
      redirectByRole(user.role);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Đã có lỗi xảy ra.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-split">
      <aside className="auth-left">
        <div>
          <span className="topbar-brand">
            <span className="topbar-brand-dot" aria-hidden="true" />
            OnlineExam
          </span>
          <h2 className="auth-hero-title">Hệ thống thi trắc nghiệm trực tuyến.</h2>
        </div>
        <span className="tag">OnlineExam Platform</span>
      </aside>

      <main className="auth-right">
        <div className="auth-card">
          <h1 style={{ fontSize: 22, letterSpacing: '-0.02em', margin: '0 0 22px' }}>
            {mode === 'login' ? 'Đăng nhập' : 'Đăng ký'}
          </h1>

          <form className="form-stack" onSubmit={handleSubmit} noValidate>
            {mode === 'register' && (
              <>
                <div className="form-field">
                  <label className="form-label" htmlFor="fullName">Họ và tên</label>
                  <input
                    id="fullName"
                    className="form-input"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="studentCode">Mã sinh viên</label>
                  <input
                    id="studentCode"
                    className="form-input"
                    value={studentCode}
                    onChange={(e) => setStudentCode(e.target.value)}
                  />
                </div>
              </>
            )}

            <div className="form-field">
              <label className="form-label" htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="password">Mật khẩu</label>
              <input
                id="password"
                type="password"
                className="form-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {error && <div className="form-error">{error}</div>}

            <Button type="submit" variant="primary" disabled={submitting} style={{ height: 38 }}>
              {submitting ? 'Đang xử lý...' : mode === 'login' ? 'Đăng nhập' : 'Đăng ký'}
            </Button>
          </form>

          <div style={{ marginTop: 18 }}>
            <Button
              variant="ghost"
              size="sm"
              style={{ paddingLeft: 0 }}
              onClick={() => {
                setError('');
                setMode((prev) => (prev === 'login' ? 'register' : 'login'));
              }}
            >
              {mode === 'login' ? 'Đăng ký tài khoản mới' : 'Quay lại đăng nhập'}
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
};