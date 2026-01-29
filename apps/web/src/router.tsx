import { createBrowserRouter, RouterProvider } from 'react-router-dom';

const routes = [
  {
    path: '/',
    element: <div>Home</div>
  },
  {
    path: '/login',
    element: <div>Login</div>
  },
  {
    path: '/register',
    element: <div>Register</div>
  }
];

function Router() {
  const router = createBrowserRouter(routes);
  return (
    <RouterProvider router={router} />
  )
}

export default Router;
