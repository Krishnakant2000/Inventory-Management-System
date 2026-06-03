import { useState, useEffect } from 'react';
import api from './api';

function Orders() {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Form State
  const [newOrder, setNewOrder] = useState({
    customer_id: '',
    product_id: '',
    quantity_ordered: ''
  });

  // Fetch all necessary data when the component loads
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Use Promise.all to fetch all three endpoints at the same time
      const [ordersRes, customersRes, productsRes] = await Promise.all([
        api.get('/orders'),
        api.get('/customers'),
        api.get('/products')
      ]);
      
      setOrders(ordersRes.data);
      setCustomers(customersRes.data);
      setProducts(productsRes.data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching data:", err);
      setError("Failed to load dashboard data.");
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewOrder({ ...newOrder, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    try {
      // Convert string inputs from the select dropdowns into Integers for FastAPI
      const payload = {
        customer_id: parseInt(newOrder.customer_id, 10),
        product_id: parseInt(newOrder.product_id, 10),
        quantity_ordered: parseInt(newOrder.quantity_ordered, 10)
      };

      await api.post('/orders', payload);
      
      // Clear form
      setNewOrder({ customer_id: '', product_id: '', quantity_ordered: '' });
      setSuccessMsg("Order placed successfully!");
      
      // Refresh the data (this will also pull the newly reduced product inventory!)
      fetchData();
    } catch (err) {
      console.error("Error creating order:", err);
      setError(err.response?.data?.detail || "Failed to create order.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to cancel and delete this order?")) return;
    try {
      await api.delete(`/orders/${id}`);
      fetchData(); // Refresh the list
    } catch (err) {
      setError("Failed to delete order.");
    }
  };

  // Helper functions to display names instead of just IDs in the table
  const getCustomerName = (id) => {
    const customer = customers.find(c => c.id === id);
    return customer ? customer.full_name : `ID: ${id}`;
  };

  const getProductName = (id) => {
    const product = products.find(p => p.id === id);
    return product ? product.name : `ID: ${id}`;
  };

  if (loading) return <div>Loading orders...</div>;

  return (
    <div>
      <h2 style={{ marginBottom: '1.5rem' }}>Order Management</h2>
      
      {/* Messages */}
      {error && <div style={{ color: 'red', marginBottom: '1rem', fontWeight: 'bold' }}>{error}</div>}
      {successMsg && <div style={{ color: 'green', marginBottom: '1rem', fontWeight: 'bold' }}>{successMsg}</div>}

      {/* Create Order Form */}
      <div className="card">
        <h3 style={{ marginTop: 0, marginBottom: '1rem' }}>Create New Order</h3>
        <form onSubmit={handleSubmit} className="form-group">
          
          {/* Customer Dropdown */}
          <select 
            name="customer_id" 
            value={newOrder.customer_id} 
            onChange={handleInputChange} 
            required
            style={{ padding: '0.5rem', borderRadius: '6px', border: '1px solid #e2e8f0', flex: 1, minWidth: '200px' }}
          >
            <option value="" disabled>Select a Customer</option>
            {customers.map(c => (
              <option key={c.id} value={c.id}>{c.full_name} ({c.email})</option>
            ))}
          </select>

          {/* Product Dropdown */}
          <select 
            name="product_id" 
            value={newOrder.product_id} 
            onChange={handleInputChange} 
            required
            style={{ padding: '0.5rem', borderRadius: '6px', border: '1px solid #e2e8f0', flex: 1, minWidth: '200px' }}
          >
            <option value="" disabled>Select a Product</option>
            {products.map(p => (
              <option key={p.id} value={p.id}>
                {p.name} - ${p.price} ({p.quantity_in_stock} in stock)
              </option>
            ))}
          </select>

          <input 
            type="number" 
            name="quantity_ordered" 
            placeholder="Qty" 
            min="1" 
            value={newOrder.quantity_ordered} 
            onChange={handleInputChange} 
            required 
            style={{ flex: '0 1 100px' }}
          />

          <button type="submit">Place Order</button>
        </form>
      </div>

      {/* Orders Table */}
      <div className="card" style={{ padding: 0 }}>
        <table>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Date</th>
              <th>Customer</th>
              <th>Product</th>
              <th>Qty</th>
              <th>Total Amount</th>
              <th>Actions</th> {/* NEW */}
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr><td colSpan="6" style={{ textAlign: 'center' }}>No orders found.</td></tr>
            ) : (
              orders.map((o) => (
                <tr key={o.id}>
                  <td>{o.id}</td>
                  <td>{new Date(o.created_at).toLocaleDateString()}</td>
                  <td>{getCustomerName(o.customer_id)}</td>
                  <td>{getProductName(o.product_id)}</td>
                  <td>{o.quantity_ordered}</td>
                  <td style={{ fontWeight: 'bold' }}>${o.total_amount.toFixed(2)}</td>
                  <td>
                     <button onClick={() => handleDelete(o.id)} style={{ backgroundColor: '#ef4444', padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}>Cancel</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Orders;