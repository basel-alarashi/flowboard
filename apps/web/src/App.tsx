import Router from "./contexts/providers/RouterProvider";
import AuthProvider from './contexts/providers/AuthProvider';
import AlertProvider from "./contexts/providers/AlertProvider";
import QueryProvider from './contexts/providers/QueryProvider';

function App() {
  return (
    <AlertProvider>
      <AuthProvider>
        <QueryProvider>
          <Router />
        </QueryProvider>
      </AuthProvider>
    </AlertProvider>
  );
}

export default App;
