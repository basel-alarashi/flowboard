import Router from "./router";
import AppLayout from './layouts/AppLayout';
import { AuthProvider } from './features/auth/AuthProvider';

function App() {
  return (
    <AuthProvider>
      <AppLayout>
        <Router />
      </AppLayout>
    </AuthProvider>
  )
}

export default App;
