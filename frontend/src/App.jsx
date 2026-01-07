import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';
import Signup from './pages/Signup';
import Login from './pages/Login';
import Home from './pages/Home';
import AddSong from './pages/AddSong';
import MoodSongs from './pages/MoodSongs';
import CreateMood from './pages/CreateMood';
import Dashboard from './pages/Dashboard';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen">
          <Navbar />
          <Routes>
            <Route path="/signup" element={<Signup />} />
            <Route path="/login" element={<Login />} />
            <Route
              path="/"
              element={
                <PrivateRoute>
                  <Home />
                </PrivateRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <PrivateRoute>
                  <Dashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/mood/:mood"
              element={
                <PrivateRoute>
                  <MoodSongs />
                </PrivateRoute>
              }
            />
            <Route
              path="/add-song"
              element={
                <PrivateRoute>
                  <AddSong />
                </PrivateRoute>
              }
            />
            <Route
              path="/create-mood"
              element={
                <PrivateRoute>
                  <CreateMood />
                </PrivateRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;

