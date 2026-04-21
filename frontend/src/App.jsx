import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import LeadsPage from './pages/LeadsPage';
import LeadDetailsPage from './pages/LeadDetailsPage';
import OpportunitiesPage from './pages/OpportunitiesPage';
import OpportunityDetailsPage from './pages/OpportunityDetailsPage';
import LearnersPage from './pages/LearnersPage';
import LearnerDetailsPage from './pages/LearnerDetailsPage';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

const App = () => {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          
          <Route path="/dashboard" element={
            <PrivateRoute>
              <DashboardPage />
            </PrivateRoute>
          } />

          <Route path="/leads" element={
            <PrivateRoute>
              <LeadsPage />
            </PrivateRoute>
          } />
          
          <Route path="/opportunities" element={
            <PrivateRoute>
              <OpportunitiesPage />
            </PrivateRoute>
          } />
          
          <Route path="/opportunities/:id" element={
            <PrivateRoute>
              <OpportunityDetailsPage />
            </PrivateRoute>
          } />

          <Route path="/learners" element={
            <PrivateRoute>
              <LearnersPage />
            </PrivateRoute>
          } />
          
          <Route path="/learners/:id" element={
            <PrivateRoute>
              <LearnerDetailsPage />
            </PrivateRoute>
          } />
          
          <Route path="/leads/:id" element={
            <PrivateRoute>
              <LeadDetailsPage />
            </PrivateRoute>
          } />
          
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
};

export default App;
