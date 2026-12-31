import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import './styles.css';

const mode = (import.meta.env.VITE_APP_MODE || '').trim().toLowerCase();

const PORTAL_TITLES = {
  home: 'PiCET 2027 | Conference Home',
  login: 'PiCET 2027 | Portal Sign In',
  admin: 'PiCET 2027 | Admin Portal',
  staff: 'PiCET 2027 | Staff Portal',
  evaluator: 'PiCET 2027 | Evaluator Portal',
};

function resolveAdminPortal(pathname) {
  const p = pathname.toLowerCase();
  if (p === '/login' || p.startsWith('/login/')) return 'login';
  if (p === '/admin' || p.startsWith('/admin/')) return 'admin';
  if (p === '/staff' || p.startsWith('/staff/')) return 'staff';
  if (p === '/evaluator' || p.startsWith('/evaluator/')) return 'evaluator';
  return 'home';
}

async function bootstrap() {
  let RootComponent;

  if (mode === 'admin') {
    const { default: AdminPanel } = await import('./components/AdminPanel.jsx');
    RootComponent = function AdminOnlyApp() {
      const [portal, setPortal] = useState(() => resolveAdminPortal(window.location.pathname));

      useEffect(() => {
        document.title = PORTAL_TITLES[portal] || 'PiCET 2027 | Conference Portal';
      }, [portal]);

      useEffect(() => {
        const onPopState = () => setPortal(resolveAdminPortal(window.location.pathname));
        window.addEventListener('popstate', onPopState);
        return () => window.removeEventListener('popstate', onPopState);
      }, []);

      const navigatePortal = (target) => {
        const safeTarget = PORTAL_TITLES[target] ? target : 'home';
        const path = `/${safeTarget}`;
        if (window.location.pathname !== path) {
          window.history.pushState({}, '', path);
        }
        setPortal(safeTarget);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };

      return (
        <main className="page page-admin">
          <AdminPanel portal={portal} onNavigate={navigatePortal} />
        </main>
      );
    };
  } else {
    const { default: App } = await import('./App.jsx');
    RootComponent = App;
  }

  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <RootComponent />
    </React.StrictMode>
  );
}

bootstrap();
