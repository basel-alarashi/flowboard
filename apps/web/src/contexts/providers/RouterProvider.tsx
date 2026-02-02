import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { routes } from '../../router';

function Router() {
  const router = createBrowserRouter(routes);
  return (
    <RouterProvider router={router} onError={(error, info) => {
      console.log(error, info);
    }} />
  )
}

export default Router;