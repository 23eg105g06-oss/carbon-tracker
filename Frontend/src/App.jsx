import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

// Layouts
import MainLayout from './layouts/MainLayout';

// Pages
import Dashboard from './pages/Dashboard';
import TravelActivities from './pages/TravelActivities';
import EnergyUsage from './pages/EnergyUsage';
import Consumption from './pages/Consumption';
import GoalsAndBadges from './pages/GoalsAndBadges';
import AiAdvisor from './pages/AiAdvisor';
import Login from './pages/Login';
import Signup from './pages/Signup';

// Context
import { AuthProvider, RequireAuth } from './context/AuthContext';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          <Route path="/" element={<RequireAuth><MainLayout /></RequireAuth>}>
            <Route index element={<Dashboard />} />
            <Route path="travel" element={<TravelActivities />} />
            <Route path="energy" element={<EnergyUsage />} />
            <Route path="consumption" element={<Consumption />} />
            <Route path="goals" element={<GoalsAndBadges />} />
            <Route path="ai" element={<AiAdvisor />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
