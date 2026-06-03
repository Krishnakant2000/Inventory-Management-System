import { useState, useEffect } from 'react';
import api from './api';

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const [newProduct, setNewProduct] = useState({
    name: '', sku: '', price: '', quantity_in_stock: ''
  });

  useEffect(() => { fetchProducts(); }, []);

  const fetchProducts = async () => {
    try {
      const response = await api.get('/products');
      setProducts(response.data);
      setLoading(false);
    } catch (err) {
      setError("Failed to load products.");
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewProduct({ ...newProduct, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...newProduct,
        price: parseFloat(newProduct.price),
        quantity_in_stock: parseInt(newProduct.quantity_in_stock, 10)
      };

      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
      } else {
        await api.post('/products', payload);
      }
      
      setNewProduct({ name: '', sku: '', price: '', quantity_in_stock: '' });
      setEditingId(null);
      fetchProducts();
      setError(null);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to save product.");
    }
  };

  const handleEdit = (product) => {
    setEditingId(product.id);
    setNewProduct({
      name: product.name,
      sku: product.sku,
      price: product.price,
      quantity_in_stock: product.quantity_in_stock
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      await api.delete(`/products/${id}`);
      fetchProducts();
    } catch (err) {
      setError("Cannot delete product. It may be linked to an existing order.");
    }
  };

  if (loading) return <div>Loading products...</div>;

  return (
    <div>
      <h2 style={{ marginBottom: '1.5rem' }}>Product Management</h2>
      {error && <div style={{ color: 'red', marginBottom: '1rem', fontWeight: 'bold' }}>{error}</div>}

      <div className="card">
        <h3 style={{ marginTop: 0, marginBottom: '1rem' }}>
          {editingId ? "Update Product" : "Add New Product"}
        </h3>
        <form onSubmit={handleSubmit} className="form-group">
          <input type="text" name="name" placeholder="Name" value={newProduct.name} onChange={handleInputChange} required />
          <input type="text" name="sku" placeholder="SKU" value={newProduct.sku} onChange={handleInputChange} required />
          <input type="number" name="price" placeholder="Price" step="0.01" value={newProduct.price} onChange={handleInputChange} required />
          <input type="number" name="quantity_in_stock" placeholder="Qty" value={newProduct.quantity_in_stock} onChange={handleInputChange} required />
          <button type="submit">{editingId ? "Update" : "Add"}</button>
          {editingId && (
            <button type="button" onClick={() => { setEditingId(null); setNewProduct({ name: '', sku: '', price: '', quantity_in_stock: '' }); }} style={{ backgroundColor: '#64748b' }}>Cancel</button>
          )}
        </form>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <table>
          <thead>
            <tr>
              <th>ID</th><th>Name</th><th>SKU</th><th>Price</th><th>Stock</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td><td>{p.name}</td><td>{p.sku}</td><td>${p.price.toFixed(2)}</td><td>{p.quantity_in_stock}</td>
                <td style={{ display: 'flex', gap: '10px' }}>
                  <button onClick={() => handleEdit(p)} style={{ backgroundColor: '#eab308', padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}>Edit</button>
                  <button onClick={() => handleDelete(p.id)} style={{ backgroundColor: '#ef4444', padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Products;