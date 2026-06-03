import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from './api';

function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const response = await api.get('/dashboard/summary');
        setSummary(response.data);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching summary:", err);
        setError("Failed to load dashboard data.");
        setLoading(false);
      }
    };

    fetchSummary();
  }, []);

  if (loading) return <div>Loading dashboard...</div>;
  if (error) return <div style={{ color: 'red' }}>{error}</div>;

  return (
    <div>
      <h2 style={{ marginBottom: '1.5rem' }}>System Dashboard</h2>
      
      {/* Summary Cards Row */}
      <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        
        <div className="card" style={{ flex: 1, minWidth: '200px', textAlign: 'center', borderTop: '4px solid #2563eb' }}>
          <h3 style={{ color: '#64748b', marginTop: 0 }}>Total Products</h3>
          <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: '0.5rem 0' }}>{summary.total_products}</p>
          <Link to="/products" style={{ textDecoration: 'none', color: '#2563eb' }}>View Inventory &rarr;</Link>
        </div>

        <div className="card" style={{ flex: 1, minWidth: '200px', textAlign: 'center', borderTop: '4px solid #10b981' }}>
          <h3 style={{ color: '#64748b', marginTop: 0 }}>Total Customers</h3>
          <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: '0.5rem 0' }}>{summary.total_customers}</p>
          <Link to="/customers" style={{ textDecoration: 'none', color: '#10b981' }}>View Customers &rarr;</Link>
        </div>

        <div className="card" style={{ flex: 1, minWidth: '200px', textAlign: 'center', borderTop: '4px solid #8b5cf6' }}>
          <h3 style={{ color: '#64748b', marginTop: 0 }}>Total Orders</h3>
          <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: '0.5rem 0' }}>{summary.total_orders}</p>
          <Link to="/orders" style={{ textDecoration: 'none', color: '#8b5cf6' }}>View Orders &rarr;</Link>
        </div>
      </div>

      {/* Low Stock Alerts */}
      <div className="card" style={{ padding: 0, border: '1px solid #fee2e2' }}>
        <h3 style={{ padding: '1rem', margin: 0, backgroundColor: '#fef2f2', color: '#991b1b', borderBottom: '1px solid #fee2e2' }}>
          ⚠️ Low Stock Alerts
        </h3>
        <table>
          <thead>
            <tr>
              <th>Product Name</th>
              <th>SKU</th>
              <th>Current Stock</th>
            </tr>
          </thead>
          <tbody>
            {summary.low_stock_items.length === 0 ? (
              <tr><td colSpan="3" style={{ textAlign: 'center', color: '#15803d' }}>All products are well stocked!</td></tr>
            ) : (
              summary.low_stock_items.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>{item.sku}</td>
                  <td style={{ color: '#dc2626', fontWeight: 'bold' }}>{item.quantity_in_stock} remaining</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Dashboard;