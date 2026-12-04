import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { MainLayout } from './components/layout/MainLayout';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { AuthPage } from './pages/AuthPage';
import { LobbyPage } from './pages/LobbyPage';
import { HistoryPage } from './pages/HistoryPage';
import { ExamRoomPage } from './pages/ExamRoomPage';
import { ExamsPage } from './pages/ExamsPage';
import { ExamDetailPage } from './pages/ExamDetailPage';
import { QuestionBankPage } from './pages/QuestionBankPage';
import { AdminUsersPage } from './pages/AdminUsersPage';
import { AdminSubjectsPage } from './pages/AdminSubjectsPage';
import { NotFoundPage } from './pages/NotFoundPage';

const HomeRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/auth" replace />;
  if (user.role === 'admin') return <Navigate to="/admin/users" replace />;
  if (user.role === 'teacher') return <Navigate to="/exams" replace />;
  return <Navigate to="/lobby" replace />;
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/auth" element={<AuthPage />} />

        {/* Focus Mode — Chỉ dành cho Thí sinh */}
        <Route
          path="/room/:examId"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <ExamRoomPage />
            </ProtectedRoute>
          }
        />

        {/* Nested Routes có TopBar */}
        <Route
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route
            path="/lobby"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <LobbyPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/history"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <HistoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/history/:submissionId"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <HistoryPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/exams"
            element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <ExamsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/exams/:examId"
            element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <ExamDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/bank"
            element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <QuestionBankPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/bank/:subjectId"
            element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <QuestionBankPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminUsersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/subjects"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminSubjectsPage />
              </ProtectedRoute>
            }
          />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
