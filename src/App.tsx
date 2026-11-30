import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import { ToastProvider } from './components/Toast';
import ListPage from './pages/ListPage';
import DetailPage from './pages/DetailPage';

const StatsPage = lazy(() => import('./pages/StatsPage'));

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <div className="min-h-screen bg-gray-50 flex flex-col">
          <Header />
          <main className="flex-1">
            <Suspense
              fallback={
                <div className="max-w-7xl mx-auto px-4 py-16 text-center text-gray-600">
                  Đang tải...
                </div>
              }
            >
              <Routes>
                <Route path="/" element={<ListPage />} />
                <Route path="/item/:id" element={<DetailPage />} />
                <Route path="/stats" element={<StatsPage />} />
              </Routes>
            </Suspense>
          </main>
          <footer className="bg-white border-t border-gray-100 py-8 mt-12">
            <div className="max-w-7xl mx-auto px-4 text-center">
              <p className="text-sm text-gray-600">
                © 2024 GoCar — Cho thuê xe uy tín | MSSV: 6651071028 — Nguyễn Nhật Huy
              </p>
            </div>
          </footer>
        </div>
      </ToastProvider>
    </BrowserRouter>
  );
}
