import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';   // ✅ ADD THIS

import Navbar           from './components/Navbar/Navbar';
import Hero             from './components/Hero/Hero';
import Dashboard        from './components/Dashboard/Dashboard';
import MissingForm      from './components/MissingForm/MissingForm';
import MissingList      from './components/MissingList/MissingList';
import TrackedLocations from './components/TrackedLocations/TrackedLocations';
import AdminPanel       from './components/AdminPanel/AdminPanel';
import './index.css';

export default function App() {

  // ✅ ADD THIS BLOCK
  useEffect(() => {
    navigator.geolocation.getCurrentPosition((pos) => {
      fetch("http://localhost:5000/api/location/update", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude
        })
      });
    });
  }, []);

  return (
    <Router>
      <Navbar />
      <div className="page-wrapper">
        <Routes>
          <Route path="/"               element={<Hero />} />
          <Route path="/dashboard"      element={<Dashboard />} />
          <Route path="/report"         element={<MissingForm />} />
          <Route path="/missing-people" element={<MissingList />} />
          <Route path="/locations"      element={<TrackedLocations />} />
          <Route path="/admin"          element={<AdminPanel />} />
        </Routes>
      </div>
    </Router>
  );
}