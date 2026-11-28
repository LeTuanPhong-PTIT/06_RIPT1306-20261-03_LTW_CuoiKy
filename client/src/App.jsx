import { useEffect, useState } from 'react';
import { apiClient } from './services/apiClient';

export default function App() {
  const [status, setStatus] = useState('Đang kiểm tra kết nối Backend...');

  useEffect(() => {
    apiClient
      .get('/health')
      .then(({ data }) => setStatus(data.message || 'Kết nối Backend thành công (OK)'))
      .catch(() =>
        setStatus('Chưa kết nối được Backend — hãy kiểm tra server/.env và chạy npm run dev ở thư mục server')
      );
  }, []);

  return (
    <div style={{ maxWidth: 640, margin: '80px auto', padding: '0 24px', fontFamily: 'system-ui, sans-serif' }}>
      <h1 style={{ fontSize: 22, marginBottom: 8 }}>OnlineExam — Starter Kit</h1>
      <p style={{ color: '#4b5563', marginBottom: 16 }}>
        Khung nền dự án đã sẵn sàng. Các thành viên hãy rẽ nhánh từ <code>develop</code> để bắt đầu phát triển phân hệ của mình.
      </p>
      <div
        style={{
          padding: '12px 14px',
          border: '1px solid #e5e7eb',
          borderRadius: 8,
          background: '#f9fafb',
          fontSize: 13.5,
        }}
      >
        <strong>Trạng thái API:</strong> {status}
      </div>
    </div>
  );
}
