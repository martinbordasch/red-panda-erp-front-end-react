import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppHeader } from './components/AppHeader';
import { AuthHistoryPage } from './pages/AuthHistoryPage';
import { HomePage } from './pages/HomePage';
import { KeyDetailPage } from './pages/KeyDetailPage';
import { KeyFormPage } from './pages/KeyFormPage';
import { NotFoundPage } from './pages/NotFoundPage';

export function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <a href="#main-content" className="skip-link">
          Ir para o conteúdo principal
        </a>

        <AppHeader />

        <main id="main-content" className="app-main">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/chaves/nova" element={<KeyFormPage />} />
            <Route path="/chaves/:id" element={<KeyDetailPage />} />
            <Route path="/chaves/:id/editar" element={<KeyFormPage />} />
            <Route path="/autenticacoes" element={<AuthHistoryPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>

        <footer className="app-footer">
          <div className="app-footer-inner">
            <span>Red Panda ERP: Portal Único SISCOMEX</span>
            <span>Dados simulados via arquivos JSON locais</span>
          </div>
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;
