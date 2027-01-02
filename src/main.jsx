import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from '@/App.jsx';
import { preloadView } from '@constants/routes/ViewConstants.js';
import { AuthProvider } from '@context/auth/AuthContext.jsx';
import { startTracking } from '@/services/tracking/TrackingService.js';
import { unwrapDetectedLinks } from '@utils/hydration/DetectedLinkUtility.js';
import './styles/index.css';

startTracking();

const root = document.getElementById('root');
const app = (
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);

// Takes over the markup the build wrote for this address, or the 404 page the host sends for
// an unknown one. A sign-in page is drawn from scratch, and so is a page the error reporter
// took the AVIF files out of, because its markup no longer matches.
async function start() {
  const { pathname } = window.location;
  if ([pathname, '/404'].includes(root.dataset.page)) {
    const ready = await preloadView(pathname).then(
      () => true,
      () => false,
    );
    if (ready && window.impressivaAvif !== false) {
      unwrapDetectedLinks(root);
      hydrateRoot(root, app);
      return;
    }
  }
  createRoot(root).render(app);
}

start();
