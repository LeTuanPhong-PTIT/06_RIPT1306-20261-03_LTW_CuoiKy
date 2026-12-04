import { Outlet } from 'react-router-dom';
import { TopBar } from './TopBar';

export const MainLayout = () => (
  <>
    <TopBar />
    <main>
      <Outlet />
    </main>
  </>
);