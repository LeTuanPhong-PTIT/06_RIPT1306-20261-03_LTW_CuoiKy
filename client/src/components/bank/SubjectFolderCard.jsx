import { Folder } from 'lucide-react';

export const SubjectFolderCard = ({ subject, onOpen }) => (
  <article
    className="exam-card"
    onClick={() => onOpen(subject)}
    role="button"
    tabIndex={0}
    onKeyDown={(e) => {
      if (e.key === 'Enter' || e.key === ' ') onOpen(subject);
    }}
  >
    <div className="exam-card-top">
      <span className="row-gap" style={{ gap: 6 }}>
        <Folder size={15} strokeWidth={1.75} color="var(--accent)" />
        <span className="tabular">{subject.code}</span>
      </span>
      <span>{subject.teacherName}</span>
    </div>
    <h3 className="exam-card-title">{subject.name}</h3>
    <div className="exam-card-meta tabular">
      <span>{subject.questionCount} câu hỏi</span>
      <span>·</span>
      <span>{subject.examCount} đề thi</span>
    </div>
  </article>
);
