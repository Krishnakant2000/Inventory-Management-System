import { useState, useEffect } from 'react';
import api from './api';

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form State
  const [newProduct, setNewProduct] = useState({
    name: '',
    sku: '',
    price: '',
    quantity_in_stock: ''
  });

  // Fetch products when the component loads
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await api.get('/products');
      setProducts(response.data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching products:", err);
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
      // Ensure numbers are properly formatted for FastAPI/Pydantic
      const payload = {
        ...newProduct,
        price: parseFloat(newProduct.price),
        quantity_in_stock: parseInt(newProduct.quantity_in_stock, 10)
      };

      await api.post('/products', payload);
      
      // Clear form and refresh the list
      setNewProduct({ name: '', sku: '', price: '', quantity_in_stock: '' });
      fetchProducts();
      setError(null);
    } catch (err) {
      console.error("Error creating product:", err);
      setError(err.response?.data?.detail || "Failed to create product.");
    }
  };

  if (loading) return <div>Loading products...</div>;

  return (
    <div>
      <h2 style={{ marginBottom: '1.5rem' }}>Product Management</h2>
      
      {/* Error Message Display */}
      {error && <div style={{ color: 'red', marginBottom: '1rem', fontWeight: 'bold' }}>{error}</div>}

      {/* Add Product Form */}
      <div className="card">
        <h3 style={{ marginTop: 0, marginBottom: '1rem' }}>Add New Product</h3>
        <form onSubmit={handleSubmit} className="form-group">
          <input type="text" name="name" placeholder="Product Name" value={newProduct.name} onChange={handleInputChange} required />
          <input type="text" name="sku" placeholder="SKU (Unique)" value={newProduct.sku} onChange={handleInputChange} required />
          <input type="number" name="price" placeholder="Price" step="0.01" value={newProduct.price} onChange={handleInputChange} required />
          <input type="number" name="quantity_in_stock" placeholder="Quantity" value={newProduct.quantity_in_stock} onChange={handleInputChange} required />
          <button type="submit">Add Product</button>
        </form>
      </div>

      {/* Products Table */}
      <div className="card" style={{ padding: 0 }}>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>SKU</th>
              <th>Price</th>
              <th>Stock</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr><td colSpan="5" style={{ textAlign: 'center' }}>No products found.</td></tr>
            ) : (
              products.map((p) => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>{p.name}</td>
                  <td>{p.sku}</td>
                  <td>${p.price.toFixed(2)}</td>
                  <td>{p.quantity_in_stock}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Products;