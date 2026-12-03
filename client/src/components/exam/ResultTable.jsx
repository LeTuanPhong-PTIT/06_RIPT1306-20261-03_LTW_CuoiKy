import { ArrowDown, ArrowUp, Download } from 'lucide-react';
import { Button } from '../ui/Button';
import { Pagination } from '../ui/Pagination';
import { EmptyState } from '../ui/EmptyState';

export const ResultTable = ({
  items,
  allItems,
  pagination,
  sortBy,
  order,
  onSortChange,
  onPageChange,
  examCode,
}) => {
  const exportCsv = () => {
    const header = 'Ho ten,Ma SV,Diem,So cau dung,Roi tab,Thoi gian nop';
    const rows = (allItems || items).map(
      (r) =>
        `"${r.studentName}","${r.studentCode}",${r.score},"${r.correctCount}/${r.totalQuestions}",${r.tabSwitchCount},"${new Date(r.submittedAt).toLocaleString('vi-VN')}"`
    );
    const blob = new Blob(['\uFEFF' + [header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bang-diem-${examCode || 'exam'}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!items.length) return <EmptyState message="Chưa có bài nộp nào cho đề thi này." />;

  const renderSortIcon = (field) => {
    if (sortBy !== field) return null;
    return order === 'desc' ? <ArrowDown size={13} strokeWidth={1.75} /> : <ArrowUp size={13} strokeWidth={1.75} />;
  };

  return (
    <div>
      <div className="row-between" style={{ marginBottom: 12 }}>
        <div className="row-gap">
          <Button size="sm" variant={sortBy === 'score' ? 'primary' : 'default'} onClick={() => onSortChange('score')}>
            <span>Điểm</span>
            {renderSortIcon('score')}
          </Button>
          <Button
            size="sm"
            variant={sortBy === 'submittedAt' ? 'primary' : 'default'}
            onClick={() => onSortChange('submittedAt')}
          >
            <span>Thời gian</span>
            {renderSortIcon('submittedAt')}
          </Button>
        </div>
        <Button size="sm" onClick={exportCsv}>
          <Download size={14} strokeWidth={1.75} />
          <span>Xuất CSV</span>
        </Button>
      </div>

      <div className="flat-table-wrap">
        <table className="flat-table">
          <thead>
            <tr>
              <th>Thí sinh</th>
              <th>Mã SV</th>
              <th>Điểm</th>
              <th>Đúng</th>
              <th>Rời tab</th>
              <th>Nộp lúc</th>
            </tr>
          </thead>
          <tbody className="tabular">
            {items.map((item) => (
              <tr key={item.id}>
                <td>
                  <strong>{item.studentName}</strong>
                </td>
                <td className="muted">{item.studentCode}</td>
                <td>
                  <strong>{item.score}</strong>
                </td>
                <td>
                  {item.correctCount}/{item.totalQuestions}
                </td>
                <td>
                  {item.tabSwitchCount > 0 ? (
                    <span className="tag tag--danger">{item.tabSwitchCount} lần</span>
                  ) : (
                    <span className="muted">0</span>
                  )}
                </td>
                <td className="muted">{new Date(item.submittedAt).toLocaleString('vi-VN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        total={pagination.total}
        onPageChange={onPageChange}
      />
    </div>
  );
};
