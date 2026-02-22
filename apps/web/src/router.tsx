import { Outlet } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import AuthLayout from './layouts/AuthLayout';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import { ProtectedRoute } from './ProtectedRoute';
import Home from './pages/auth/Home';
import BoardPage from './pages/kanban/BoardPage';
import Boards from './pages/kanban/Boards';
import { Select } from './components/ui/Select';
import { useState } from 'react';
import { DatePicker } from './components/ui/DatePicker';
import { RichTextEditor } from './components/ui/RichTextEditor';

const Dashboard = () => {
  const [value, setValue] = useState<string>('Third');
  const [date, setDate] = useState<Date | null>(new Date);
  const [description, setDescription] = useState<string>('');

  return (
    <div>
      Dashboard
      <Select
        value={value}
        onChange={(newValue) => setValue(newValue)}
        placeholder='Select an item'
        customStyles={{ marginTop: 12 }}
        options={[
          { label: 'First', value: '1' },
          { label: 'Second', value: '2' },
          { label: 'Third', value: '3' }
        ]} />
      <DatePicker
        placeholder='Choose a date'
        value={date}
        customStyles={{ marginTop: 12 }}
        minDate={new Date('03-02-2026')}
        onChange={(newDate) => setDate(newDate)} />
      <RichTextEditor
        placeholder='Enter a description (optional)' 
        style={{ marginTop: 12 }}
        value={description}
        onChange={(desc) => setDescription(desc)} />
    </div>
  );
};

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
        element: <Dashboard />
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
