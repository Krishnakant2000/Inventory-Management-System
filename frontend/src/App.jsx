import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';

function App() {
  return (
    <Router>
      <div style={{ fontFamily: 'system-ui, sans-serif', padding: '20px' }}>
        {/* Basic Navigation Bar */}
        <nav style={{ marginBottom: '20px', paddingBottom: '10px', borderBottom: '1px solid #ccc' }}>
          <Link to="/" style={{ marginRight: '15px' }}>Dashboard</Link>
          <Link to="/products" style={{ marginRight: '15px' }}>Products</Link>
          <Link to="/customers" style={{ marginRight: '15px' }}>Customers</Link>
          <Link to="/orders">Orders</Link>
        </nav>

        {/* Page Routes */}
        <Routes>
          <Route path="/" element={<h2>Dashboard (Coming Soon)</h2>} />
          <Route path="/products" element={<h2>Products Page (Coming Soon)</h2>} />
          <Route path="/customers" element={<h2>Customers Page (Coming Soon)</h2>} />
          <Route path="/orders" element={<h2>Orders Page (Coming Soon)</h2>} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;