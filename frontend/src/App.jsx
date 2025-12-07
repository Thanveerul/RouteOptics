import { Routes, Route, Link } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Vehicles from './pages/Vehicles';
import Drivers from './pages/Drivers';

function App() {
    return (
        <div className="app">
            <nav className="navbar">
                <div className="nav-container">
                    <h1 className="logo">RouteOptics</h1>
                    <ul className="nav-links">
                        <li><Link to="/dashboard">Dashboard</Link></li>
                        <li><Link to="/vehicles">Vehicles</Link></li>
                        <li><Link to="/drivers">Drivers</Link></li>
                    </ul>
                </div>
            </nav>

            <main className="main-content">
                <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/vehicles" element={<Vehicles />} />
                    <Route path="/drivers" element={<Drivers />} />
                </Routes>
            </main>
        </div>
    );
}

export default App;
