import { Link, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { ShoppingCart, Bell, User, LogOut, Shield, Package } from 'lucide-react'
import { logout } from '../store/authSlice'
import { clearCart } from '../store/cartSlice'
import { authAPI } from '../services/api'
import toast from 'react-hot-toast'

export default function Navbar() {
  const { user, token, refreshToken } = useSelector(s => s.auth)
  const { items } = useSelector(s => s.cart)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try { await authAPI.logout(refreshToken) } catch {}
    dispatch(logout())
    dispatch(clearCart())
    toast.success('Logged out successfully')
    navigate('/')
  }

  return (
    <nav className="navbar">
      <Link to="/" className="nav-logo">NexShop</Link>

      <div className="nav-links">
        <Link to="/" className="nav-link">Home</Link>
        {user?.role !== 'ADMIN' && <Link to="/products" className="nav-link">Products</Link>}
        {token && user?.role !== 'ADMIN' && <Link to="/orders" className="nav-link">My Orders</Link>}
        {user?.role === 'ADMIN' && (
          <>
            <Link to="/admin/products" className="nav-link">Manage Products</Link>
            <Link to="/admin/orders" className="nav-link">Manage Orders</Link>
            <Link to="/admin/users" className="nav-link">Manage Users</Link>
          </>
        )}
        {user?.role === 'EMPLOYEE' && (
          <Link to="/admin/orders" className="nav-link">Manage Orders</Link>
        )}
      </div>

      <div className="nav-actions">
        {token ? (
          <>
            {user?.role !== 'ADMIN' && (
              <Link to="/cart" className="nav-cart-btn">
                <ShoppingCart size={20} />
                {items.length > 0 && <span className="cart-badge">{items.length}</span>}
              </Link>
            )}
            <Link to="/notifications" className="nav-cart-btn">
              <Bell size={20} />
            </Link>
            <Link to="/profile" className="nav-cart-btn">
              <User size={20} />
            </Link>
            <button onClick={handleLogout} className="btn btn-secondary btn-sm">
              <LogOut size={16} /> Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-secondary btn-sm">Login</Link>
            <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  )
}
