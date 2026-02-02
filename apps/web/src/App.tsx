import Router from "./contexts/providers/RouterProvider";
import { AuthProvider } from './contexts/providers/AuthProvider';
import AlertProvider from "./contexts/providers/AlertProvider";

function App() {
  return (
    <AlertProvider>
      <AuthProvider>
        <Router />
      </AuthProvider>
    </AlertProvider>
  )
}

export default App;
