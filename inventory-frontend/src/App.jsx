
import { useEffect, useState } from 'react'

const API_URL = 'http://localhost:8080/api/products'
const TRANSACTIONS_URL = 'http://localhost:8080/api/transactions'

function App() {
  const [products, setProducts] = useState([])
  const [transactions, setTransactions] = useState([])

  const [loading, setLoading] = useState(true)
  const [transactionLoading, setTransactionLoading] = useState(true)

  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [search, setSearch] = useState('')
  const [editingId, setEditingId] = useState(null)

  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    price: '',
    quantity: ''
  })

  const [stockProductId, setStockProductId] = useState('')
  const [stockQuantity, setStockQuantity] = useState('')

  const [transactionFilter, setTransactionFilter] = useState('ALL')

  // CURRENCY FORMATTER
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-GH', {
      style: 'currency',
      currency: 'GHS'
    }).format(amount)
  }

  // READ ERROR RESPONSE FROM BACKEND
  const getErrorMessage = async (response, fallback) => {
    try {
      const data = await response.json()

      if (data.error) return data.error

      if (typeof data === 'object') {
        return Object.values(data).join(', ') || fallback
      }

      return fallback
    } catch {
      return fallback
    }
  }

  // FETCH PRODUCTS
  const fetchProducts = async () => {
    try {
      const response = await fetch(API_URL)

      if (!response.ok) {
        throw new Error('Could not load products.')
      }

      const data = await response.json()
      setProducts(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // FETCH TRANSACTIONS
  const fetchTransactions = async () => {
    try {
      const response = await fetch(TRANSACTIONS_URL)

      if (!response.ok) {
        throw new Error('Could not load transactions.')
      }

      const data = await response.json()
      setTransactions(data)
    } catch {
      setError('Could not load transaction history.')
    } finally {
      setTransactionLoading(false)
    }
  }

  // LOAD DATA WHEN APP STARTS
  useEffect(() => {
    fetchProducts()
    fetchTransactions()
  }, [])

  // HANDLE FORM INPUTS
  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData({
      ...formData,
      [name]: value
    })
  }

  // RESET FORM
  const resetForm = () => {
    setFormData({
      sku: '',
      name: '',
      price: '',
      quantity: ''
    })

    setEditingId(null)
  }

  // ADD OR UPDATE PRODUCT
  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setMessage('')

    const product = {
      sku: formData.sku.trim(),
      name: formData.name.trim(),
      price: Number(formData.price),
      quantity: Number(formData.quantity)
    }

    try {
      const url = editingId
          ? `${API_URL}/${editingId}`
          : API_URL

      const method = editingId ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(product)
      })

      if (!response.ok) {
        throw new Error(
            await getErrorMessage(response, 'Could not save product.')
        )
      }

      setMessage(
          editingId
              ? 'Product updated successfully!'
              : 'Product added successfully!'
      )

      resetForm()
      await fetchProducts()
    } catch (err) {
      setError(err.message)
    }
  }

  // EDIT PRODUCT
  const handleEdit = (product) => {
    setEditingId(product.id)

    setFormData({
      sku: product.sku || '',
      name: product.name,
      price: product.price,
      quantity: product.quantity
    })

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  // DELETE PRODUCT
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
        'Are you sure you want to delete this product?'
    )

    if (!confirmDelete) return

    setError('')
    setMessage('')

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error(
            await getErrorMessage(response, 'Could not delete product.')
        )
      }

      setMessage('Product deleted successfully!')
      await fetchProducts()
    } catch (err) {
      setError(err.message)
    }
  }

  // STOCK IN
  const handleStockIn = async (e) => {
    e.preventDefault()

    setError('')
    setMessage('')

    if (!stockProductId || !stockQuantity || Number(stockQuantity) <= 0) {
      setError('Please select a product and enter a valid quantity.')
      return
    }

    try {
      const response = await fetch(
          `${TRANSACTIONS_URL}/stock-in/${stockProductId}?quantity=${stockQuantity}`,
          { method: 'POST' }
      )

      if (!response.ok) {
        throw new Error(
            await getErrorMessage(response, 'Could not complete Stock In.')
        )
      }

      setMessage('Stock added successfully!')
      setStockQuantity('')

      await fetchProducts()
      await fetchTransactions()
    } catch (err) {
      setError(err.message)
    }
  }

  // STOCK OUT
  const handleStockOut = async (e) => {
    e.preventDefault()

    setError('')
    setMessage('')

    if (!stockProductId || !stockQuantity || Number(stockQuantity) <= 0) {
      setError('Please select a product and enter a valid quantity.')
      return
    }

    try {
      const response = await fetch(
          `${TRANSACTIONS_URL}/stock-out/${stockProductId}?quantity=${stockQuantity}`,
          { method: 'POST' }
      )

      if (!response.ok) {
        throw new Error(
            await getErrorMessage(response, 'Could not complete Stock Out.')
        )
      }

      setMessage('Stock removed successfully!')
      setStockQuantity('')

      await fetchProducts()
      await fetchTransactions()
    } catch (err) {
      setError(err.message)
    }
  }

  // SEARCH PRODUCTS BY NAME OR SKU
  const filteredProducts = products.filter((product) =>
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      (product.sku || '').toLowerCase().includes(search.toLowerCase())
  )

  // DASHBOARD CALCULATIONS
  const totalProducts = products.length

  const totalUnits = products.reduce(
      (total, product) => total + product.quantity,
      0
  )

  const totalStockValue = products.reduce(
      (total, product) => total + product.price * product.quantity,
      0
  )

  const lowStockProducts = products.filter(
      (product) => product.quantity <= 5
  )

  // FILTER TRANSACTIONS
  const filteredTransactions = transactions.filter((transaction) => {
    if (transactionFilter === 'ALL') return true

    return transaction.type === transactionFilter
  })

  return (
      <div className="container-fluid">
        <div className="row">

          {/* SIDEBAR */}
          <div className="col-md-2 bg-dark text-white min-vh-100 p-3">
            <h4 className="mb-4">Inventory System</h4>

            <ul className="nav flex-column">
              <li className="nav-item mb-3">
                <a href="#dashboard" className="nav-link text-white">
                  <i className="bi bi-speedometer2 me-2"></i>
                  Dashboard
                </a>
              </li>

              <li className="nav-item mb-3">
                <a href="#products" className="nav-link text-white">
                  <i className="bi bi-box-seam me-2"></i>
                  Products
                </a>
              </li>

              <li className="nav-item mb-3">
                <a href="#product-form" className="nav-link text-white">
                  <i className="bi bi-plus-circle me-2"></i>
                  Add Product
                </a>
              </li>

              <li className="nav-item mb-3">
                <a href="#stock-management" className="nav-link text-white">
                  <i className="bi bi-arrow-left-right me-2"></i>
                  Stock Management
                </a>
              </li>

              <li className="nav-item mb-3">
                <a href="#low-stock" className="nav-link text-white">
                  <i className="bi bi-exclamation-triangle me-2"></i>
                  Low Stock
                </a>
              </li>

              <li className="nav-item mb-3">
                <a href="#transactions" className="nav-link text-white">
                  <i className="bi bi-clock-history me-2"></i>
                  Transactions
                </a>
              </li>
            </ul>
          </div>

          {/* MAIN CONTENT */}
          <div className="col-md-10 p-4 bg-light">

            {/* HEADER */}
            <div
                id="dashboard"
                className="d-flex justify-content-between align-items-center mb-4"
            >
              <div>
                <h2>Dashboard</h2>
                <p className="text-muted">
                  Manage your inventory and stock activities.
                </p>
              </div>

              <a href="#product-form" className="btn btn-primary">
                <i className="bi bi-plus-circle me-2"></i>
                Add Product
              </a>
            </div>

            {/* ALERT MESSAGES */}
            {message && (
                <div className="alert alert-success alert-dismissible">
                  {message}
                  <button
                      type="button"
                      className="btn-close"
                      onClick={() => setMessage('')}
                  ></button>
                </div>
            )}

            {error && (
                <div className="alert alert-danger alert-dismissible">
                  {error}
                  <button
                      type="button"
                      className="btn-close"
                      onClick={() => setError('')}
                  ></button>
                </div>
            )}

            {/* DASHBOARD STATISTICS */}
            <div className="row mb-4">
              <div className="col-md-3 mb-3">
                <div className="card shadow-sm border-0">
                  <div className="card-body">
                    <h6 className="text-muted">Total Products</h6>
                    <h3>{totalProducts}</h3>
                    <i className="bi bi-box-seam fs-3 text-primary"></i>
                  </div>
                </div>
              </div>

              <div className="col-md-3 mb-3">
                <div className="card shadow-sm border-0">
                  <div className="card-body">
                    <h6 className="text-muted">Total Units</h6>
                    <h3>{totalUnits}</h3>
                    <i className="bi bi-boxes fs-3 text-success"></i>
                  </div>
                </div>
              </div>

              <div className="col-md-3 mb-3">
                <div className="card shadow-sm border-0">
                  <div className="card-body">
                    <h6 className="text-muted">Total Stock Value</h6>
                    <h3 className="text-nowrap">
                      {formatCurrency(totalStockValue)}
                    </h3>
                    <i className="bi bi-cash-stack fs-3 text-warning"></i>
                  </div>
                </div>
              </div>

              <div className="col-md-3 mb-3">
                <div className="card shadow-sm border-0">
                  <div className="card-body">
                    <h6 className="text-muted">Low Stock Items</h6>
                    <h3>{lowStockProducts.length}</h3>
                    <i className="bi bi-exclamation-triangle fs-3 text-danger"></i>
                  </div>
                </div>
              </div>
            </div>

            {/* ADD / EDIT PRODUCT FORM */}
            <div id="product-form" className="card shadow-sm border-0 mb-4">
              <div className="card-header bg-white">
                <h5 className="mb-0">
                  {editingId ? 'Update Product' : 'Add New Product'}
                </h5>
              </div>

              <div className="card-body">
                <form onSubmit={handleSubmit}>
                  <div className="row">

                    <div className="col-md-3 mb-3">
                      <label className="form-label">SKU</label>
                      <input
                          type="text"
                          name="sku"
                          className="form-control"
                          placeholder="e.g. HP-LAP-001"
                          value={formData.sku}
                          onChange={handleChange}
                          required
                      />
                    </div>

                    <div className="col-md-3 mb-3">
                      <label className="form-label">Product Name</label>
                      <input
                          type="text"
                          name="name"
                          className="form-control"
                          placeholder="Enter product name"
                          value={formData.name}
                          onChange={handleChange}
                          required
                      />
                    </div>

                    <div className="col-md-3 mb-3">
                      <label className="form-label">Price (GHS)</label>
                      <input
                          type="number"
                          name="price"
                          className="form-control"
                          placeholder="Enter price"
                          value={formData.price}
                          onChange={handleChange}
                          min="0"
                          step="0.01"
                          required
                      />
                    </div>

                    <div className="col-md-3 mb-3">
                      <label className="form-label">Quantity</label>
                      <input
                          type="number"
                          name="quantity"
                          className="form-control"
                          placeholder="Enter quantity"
                          value={formData.quantity}
                          onChange={handleChange}
                          min="0"
                          required
                      />
                    </div>
                  </div>

                  <button type="submit" className="btn btn-primary me-2">
                    {editingId ? 'Update Product' : 'Add Product'}
                  </button>

                  {editingId && (
                      <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={resetForm}
                      >
                        Cancel
                      </button>
                  )}
                </form>
              </div>
            </div>

            {/* STOCK MANAGEMENT */}
            <div id="stock-management" className="card shadow-sm border-0 mb-4">
              <div className="card-header bg-white">
                <h5 className="mb-0">Stock Management</h5>
              </div>

              <div className="card-body">
                <form>
                  <div className="row">
                    <div className="col-md-5 mb-3">
                      <label className="form-label">Select Product</label>
                      <select
                          className="form-select"
                          value={stockProductId}
                          onChange={(e) => setStockProductId(e.target.value)}
                          required
                      >
                        <option value="">Choose a product</option>

                        {products.map((product) => (
                            <option key={product.id} value={product.id}>
                              {product.sku} - {product.name} (Stock: {product.quantity})
                            </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-4 mb-3">
                      <label className="form-label">Quantity</label>
                      <input
                          type="number"
                          className="form-control"
                          placeholder="Enter quantity"
                          value={stockQuantity}
                          onChange={(e) => setStockQuantity(e.target.value)}
                          min="1"
                          required
                      />
                    </div>

                    <div className="col-md-3 mb-3 d-flex align-items-end">
                      <button
                          type="button"
                          className="btn btn-success me-2"
                          onClick={handleStockIn}
                      >
                        Stock In
                      </button>

                      <button
                          type="button"
                          className="btn btn-danger"
                          onClick={handleStockOut}
                      >
                        Stock Out
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>

            {/* PRODUCTS TABLE */}
            <div id="products" className="card shadow-sm border-0 mb-4">
              <div className="card-header bg-white d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Products</h5>

                <input
                    type="text"
                    className="form-control w-25"
                    placeholder="Search name or SKU..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="card-body">
                {loading ? (
                    <p>Loading products...</p>
                ) : (
                    <div className="table-responsive">
                      <table className="table table-hover align-middle">
                        <thead>
                        <tr>
                          <th>ID</th>
                          <th>SKU</th>
                          <th>Product Name</th>
                          <th>Price</th>
                          <th>Quantity</th>
                          <th>Stock Value</th>
                          <th>Actions</th>
                        </tr>
                        </thead>

                        <tbody>
                        {filteredProducts.length === 0 ? (
                            <tr>
                              <td colSpan="7" className="text-center">
                                No products found.
                              </td>
                            </tr>
                        ) : (
                            filteredProducts.map((product) => (
                                <tr key={product.id}>
                                  <td>{product.id}</td>
                                  <td>{product.sku || 'Not assigned'}</td>
                                  <td>{product.name}</td>
                                  <td>{formatCurrency(product.price)}</td>
                                  <td>{product.quantity}</td>
                                  <td>
                                    {formatCurrency(product.price * product.quantity)}
                                  </td>

                                  <td>
                                    <button
                                        className="btn btn-sm btn-warning me-2"
                                        onClick={() => handleEdit(product)}
                                    >
                                      <i className="bi bi-pencil"></i>
                                    </button>

                                    <button
                                        className="btn btn-sm btn-danger"
                                        onClick={() => handleDelete(product.id)}
                                    >
                                      <i className="bi bi-trash"></i>
                                    </button>
                                  </td>
                                </tr>
                            ))
                        )}
                        </tbody>
                      </table>
                    </div>
                )}
              </div>
            </div>

            {/* LOW STOCK TABLE */}
            <div id="low-stock" className="card shadow-sm border-0 mb-4">
              <div className="card-header bg-white">
                <h5 className="mb-0">Low Stock Products</h5>
              </div>

              <div className="card-body">
                {lowStockProducts.length === 0 ? (
                    <p className="text-success mb-0">
                      All products have sufficient stock.
                    </p>
                ) : (
                    <div className="table-responsive">
                      <table className="table table-hover">
                        <thead>
                        <tr>
                          <th>SKU</th>
                          <th>Product</th>
                          <th>Quantity Remaining</th>
                          <th>Status</th>
                        </tr>
                        </thead>

                        <tbody>
                        {lowStockProducts.map((product) => (
                            <tr key={product.id}>
                              <td>{product.sku || 'Not assigned'}</td>
                              <td>{product.name}</td>
                              <td>{product.quantity}</td>
                              <td>
                            <span className="badge bg-danger">
                              Low Stock
                            </span>
                              </td>
                            </tr>
                        ))}
                        </tbody>
                      </table>
                    </div>
                )}
              </div>
            </div>

            {/* TRANSACTION HISTORY */}
            <div id="transactions" className="card shadow-sm border-0 mb-4">
              <div className="card-header bg-white d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Transaction History</h5>

                <select
                    className="form-select w-auto"
                    value={transactionFilter}
                    onChange={(e) => setTransactionFilter(e.target.value)}
                >
                  <option value="ALL">All Transactions</option>
                  <option value="STOCK_IN">Stock In</option>
                  <option value="STOCK_OUT">Stock Out</option>
                </select>
              </div>

              <div className="card-body">
                {transactionLoading ? (
                    <p>Loading transaction history...</p>
                ) : (
                    <div className="table-responsive">
                      <table className="table table-hover align-middle">
                        <thead>
                        <tr>
                          <th>ID</th>
                          <th>Product</th>
                          <th>SKU</th>
                          <th>Transaction Type</th>
                          <th>Quantity</th>
                          <th>Date and Time</th>
                        </tr>
                        </thead>

                        <tbody>
                        {filteredTransactions.length === 0 ? (
                            <tr>
                              <td colSpan="6" className="text-center">
                                No transactions found.
                              </td>
                            </tr>
                        ) : (
                            filteredTransactions.map((transaction) => (
                                <tr key={transaction.id}>
                                  <td>{transaction.id}</td>
                                  <td>{transaction.productName}</td>
                                  <td>{transaction.sku || 'Not assigned'}</td>
                                  <td>
                              <span
                                  className={`badge ${
                                      transaction.type === 'STOCK_IN'
                                          ? 'bg-success'
                                          : 'bg-danger'
                                  }`}
                              >
                                {transaction.type.replace('_', ' ')}
                              </span>
                                  </td>
                                  <td>{transaction.quantity}</td>
                                  <td>
                                    {new Date(transaction.createdAt).toLocaleString()}
                                  </td>
                                </tr>
                            ))
                        )}
                        </tbody>
                      </table>
                    </div>
                )}
              </div>
            </div>

            {/* FOOTER */}
            <div className="text-center text-muted py-3">
              Inventory Management System
            </div>
          </div>
        </div>
      </div>
  )
}

export default App
