import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Products from './Products';
import './index.css';
import Customers from './Customers';
import Orders from './Orders';
import Dashboard from './Dashboard';

function App() {
  return (
    <Router>
      <div style={{ fontFamily: 'system-ui, sans-serif', padding: '20px', maxWidth: '1000px', margin: '0 auto' }}>
        
        <nav style={{ marginBottom: '20px', paddingBottom: '10px', borderBottom: '1px solid #ccc' }}>
          <Link to="/" style={{ marginRight: '15px' }}>Dashboard</Link>
          <Link to="/products" style={{ marginRight: '15px' }}>Products</Link>
          <Link to="/customers" style={{ marginRight: '15px' }}>Customers</Link>
          <Link to="/orders">Orders</Link>
        </nav>

        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/orders" element={<Orders />} />
        </Routes>

      </div>
    </Router>
  );
}

export default App;