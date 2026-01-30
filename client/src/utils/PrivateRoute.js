import React from 'react';
import { Navigate } from 'react-router-dom';

const PrivateRoute = ({ children }) => {
  const accessToken = localStorage.getItem('accessToken');
  const refreshToken = localStorage.getItem('refreshToken');
  
  // Check if both tokens exist
  if (accessToken && refreshToken) {
    return children;
  }
  
  // Redirect to login if tokens are missing
  return <Navigate to="/login" replace />;
};

export default PrivateRoute;
