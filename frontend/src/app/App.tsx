import { Navigate, Route, Routes } from 'react-router-dom';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { OrderDetailPage } from '@/pages/OrderDetailPage';
import { OrderListPage } from '@/pages/OrderListPage';
import { WorkbenchPage } from '@/pages/WorkbenchPage';
import { AppLayout } from './AppLayout';

/**
 * Routing. Every route — including the unmatched one — renders inside
 * AppLayout, so the operator never loses the shell (PRD §4.3 forbids 404s and
 * blank pages).
 *
 * DEMO-CONTRACT §7: `/orders` → `/orders/:orderNo` is the only real path.
 * `/workbench` is the framed skeleton. Everything else in the sidebar is inert
 * by construction and therefore never reaches the router at all.
 */
export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/orders" replace />} />
        <Route path="workbench" element={<WorkbenchPage />} />
        <Route path="orders" element={<OrderListPage />} />
        <Route path="orders/:orderNo" element={<OrderDetailPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
