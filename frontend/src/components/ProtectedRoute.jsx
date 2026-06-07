import React, { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function ProtectedRoute({ children, roles }) {
  const { user } = useContext(AuthContext);
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/unauthorized" replace />;
  // Support two usage patterns:
  // 1) <Route element={<ProtectedRoute/>}> nested routes (use Outlet)
  // 2) <ProtectedRoute roles={[...]}> <SomeComponent/> </ProtectedRoute>
  if (children) return children;
  return <Outlet />;
}
