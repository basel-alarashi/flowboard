import { Outlet } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import AuthLayout from './layouts/AuthLayout';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import { ProtectedRoute } from './ProtectedRoute';
import Home from './pages/auth/Home';
import BoardPage from './pages/kanban/BoardPage';
import Boards from './pages/kanban/Boards';

export const routes = [
  {
    path: '*',
    element: <div>404 Page Not Found</div>,
    errorElement: <div>Unexpected Error!</div>
  },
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
    element: <ProtectedRoute>
      <AppLayout>
        <Outlet />
      </AppLayout>
    </ProtectedRoute>,
    children: [
      {
        path: '/boards',
        element: <Boards />
      },
      {
        path: '/dashboard',
        element: <div>Dashboard</div>
      },
      {
        path: '/boards/:boardId',
        element: <BoardPage />
      },
      {
        path: '/dashboard/new',
        element: <div>New Dashboard</div>
      },
    ]
  }
];
