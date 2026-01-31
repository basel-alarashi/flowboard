import { createBrowserRouter, Outlet, RouterProvider } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import AuthLayout from './layouts/AuthLayout';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import { ProtectedRoute } from './ProtectedRoute';
import Home from './pages/auth/Home';

const routes = [
  {
    path: '/',
    element: <AuthLayout><Outlet /></AuthLayout>,
    children: [
      {
        path: '/',
        element: <Home />
      },
      {
        path: '/login',
        element: <Login />
      },
      {
        path: '/register',
        element: <Register />
      },
    ]
  },
  {
    element: <ProtectedRoute><AppLayout><Outlet /></AppLayout></ProtectedRoute>,
    children: [
      {
        path: '/boards',
        element: <div>Boards</div>
      },
      {
        path: '/dashboard',
        element: <div>Dashboard</div>
      },
      {
        path: '/boards/new',
        element: <div>New Board</div>
      },
      {
        path: '/dashboard/new',
        element: <div>New Dashboard</div>
      },
    ]
  }
];

function Router() {
  const router = createBrowserRouter(routes);
  return (
    <RouterProvider router={router} />
  )
}

export default Router;
