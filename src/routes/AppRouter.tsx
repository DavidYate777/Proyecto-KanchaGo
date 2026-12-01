import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { UnauthorizedPage } from '../pages/auth/UnauthorizedPage';
import { ReservationReceiptPage } from '../pages/ReservationReceiptPage';
import { ClientDashboard } from '../pages/client/ClientDashboard';
import { MyReservationsPage } from '../pages/client/MyReservationsPage';
import { AdminDashboard } from '../pages/admin/AdminDashboard';
import { ManageCourtsPage } from '../pages/admin/ManageCourtsPage';
import { ProtectedRoute } from './ProtectedRoute';

export const AppRouter: React.FC = () => {
  return (
    <BrowserRouter basename="/Proyecto-KanchaGo">
      <Routes>
        {/* Rutas Públicas */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        <Route path="/comprobante" element={<ReservationReceiptPage />} />

        {/* Rutas Protegidas: CLIENTE */}
        <Route element={<ProtectedRoute allowedRoles={['CLIENTE']} />}>
          <Route path="/client/dashboard" element={<ClientDashboard />} />
          <Route path="/client/my-reservations" element={<MyReservationsPage />} />
        </Route>

        {/* Rutas Protegidas: ADMIN */}
        <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/courts" element={<ManageCourtsPage />} />
        </Route>

        {/* Redirección por defecto */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
};
