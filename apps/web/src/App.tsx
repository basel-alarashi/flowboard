import Router from "./router";
import { AuthProvider } from './features/auth/AuthProvider';

function App() {
  return (
    <AuthProvider>
      <Router />
    </AuthProvider>
  )
}

export default App;
