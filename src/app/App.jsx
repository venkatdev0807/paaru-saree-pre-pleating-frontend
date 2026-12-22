import { RouterProvider } from 'react-router-dom';
import { router } from './router.jsx';
import { ToastProvider } from '../context/ToastContext.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import { BusinessProvider } from '../context/BusinessContext.jsx';
import ToastContainer from '../components/common/ToastContainer.jsx';

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BusinessProvider>
          <RouterProvider router={router} />
          <ToastContainer />
        </BusinessProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
