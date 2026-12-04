import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';

export const NotFoundPage = () => {
  const navigate = useNavigate();
  return (
    <div className="page-container page-container--narrow" style={{ textAlign: 'center', paddingTop: 80 }}>
      <h1 className="tabular" style={{ fontSize: 48, margin: 0 }}>404</h1>
      <p className="muted" style={{ margin: '10px 0 24px' }}>
        Trang bạn tìm kiếm không tồn tại hoặc đã bị di chuyển.
      </p>
      <Button variant="primary" onClick={() => navigate('/')}>
        Quay về trang chính
      </Button>
    </div>
  );
};