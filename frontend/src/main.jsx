import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles.css';

const mode = (import.meta.env.VITE_APP_MODE || '').trim().toLowerCase();

async function bootstrap() {
  let RootComponent;

  if (mode === 'admin') {
    document.title = 'PiCET 2027 | Admin Portal';
    const { default: AdminPanel } = await import('./components/AdminPanel.jsx');
    RootComponent = function AdminOnlyApp() {
      return (
        <main className="page page-admin">
          <AdminPanel />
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
