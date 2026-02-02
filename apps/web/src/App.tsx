import Router from "./contexts/providers/RouterProvider";
import { AuthProvider } from './contexts/providers/AuthProvider';

function App() {
  return (
    <AuthProvider>
      <Router />
    </AuthProvider>
  )
}

export default App;
