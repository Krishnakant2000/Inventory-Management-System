import { useState, useEffect } from 'react';
import api from './api';

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form State
  const [newCustomer, setNewCustomer] = useState({
    full_name: '',
    email: '',
    phone_number: ''
  });

  // Fetch customers when the component loads
  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const response = await api.get('/customers');
      setCustomers(response.data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching customers:", err);
      setError("Failed to load customers.");
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewCustomer({ ...newCustomer, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/customers', newCustomer);
      
      // Clear form and refresh the list
      setNewCustomer({ full_name: '', email: '', phone_number: '' });
      fetchCustomers();
      setError(null);
    } catch (err) {
      console.error("Error creating customer:", err);
      setError(err.response?.data?.detail || "Failed to create customer.");
    }
  };

  if (loading) return <div>Loading customers...</div>;

  return (
    <div>
      <h2 style={{ marginBottom: '1.5rem' }}>Customer Management</h2>
      
      {/* Error Message Display */}
      {error && <div style={{ color: 'red', marginBottom: '1rem', fontWeight: 'bold' }}>{error}</div>}

      {/* Add Customer Form */}
      <div className="card">
        <h3 style={{ marginTop: 0, marginBottom: '1rem' }}>Add New Customer</h3>
        <form onSubmit={handleSubmit} className="form-group">
          <input type="text" name="full_name" placeholder="Full Name" value={newCustomer.full_name} onChange={handleInputChange} required />
          <input type="email" name="email" placeholder="Email Address (Unique)" value={newCustomer.email} onChange={handleInputChange} required />
          <input type="tel" name="phone_number" placeholder="Phone Number" value={newCustomer.phone_number} onChange={handleInputChange} />
          <button type="submit">Add Customer</button>
        </form>
      </div>

      {/* Customers Table */}
      <div className="card" style={{ padding: 0 }}>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Full Name</th>
              <th>Email</th>
              <th>Phone Number</th>
            </tr>
          </thead>
          <tbody>
            {customers.length === 0 ? (
              <tr><td colSpan="4" style={{ textAlign: 'center' }}>No customers found.</td></tr>
            ) : (
              customers.map((c) => (
                <tr key={c.id}>
                  <td>{c.id}</td>
                  <td>{c.full_name}</td>
                  <td>{c.email}</td>
                  <td>{c.phone_number || 'N/A'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Customers;