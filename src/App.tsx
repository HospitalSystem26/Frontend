import React from 'react';
import { AuthProvider } from './hooks/useAuth';
import AppRouter from './routes/AppRouter';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  );
};

export default App;
