import { createRoot } from 'react-dom/client'
import './index.css'
import { AuthProvider } from './modules/auth/context/AuthContext.tsx'
import AppRouter from './routes/AppRouter.tsx'

createRoot(document.getElementById('root')!).render(
  <AuthProvider>
    <AppRouter />
  </AuthProvider>
)
