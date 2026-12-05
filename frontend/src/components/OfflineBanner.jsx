import { useEffect, useState } from 'react';

export default function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const goOffline = () => setIsOffline(true);
    const goOnline = () => setIsOffline(false);

    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div
      className="alert alert-warning offline-banner d-flex align-items-center justify-content-center gap-2 mb-0 py-2 border-0 border-bottom border-warning-subtle shadow-sm"
      role="alert"
    >
      <i className="bi bi-wifi-off fs-5"></i>
      <strong>Modo OFFLINE:</strong>
      <span>Estas fuera de linea. Algunas operaciones no se guardaran hasta recuperar conexion.</span>
    </div>
  );
}

