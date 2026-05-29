import React, { useState, useEffect } from 'react';
import { ShoppingBag, ArrowRight, Trash2, Plus, Minus, X } from 'lucide-react';

const API_URL = 'http://localhost:5000';

export default function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({ items: [], totalPrice: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [view, setView] = useState('products');

  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [username, setUsername] = useState(localStorage.getItem('username') || '');
  const [authForm, setAuthForm] = useState({ username: '', password: '' });

  const getAuthHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  });

  const getCartQuantity = (productId) => {
    const item = cart.items?.find(i => i.id === productId);
    return item ? item.quantity : 0;
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_URL}/products`);
      setProducts(await res.json());
    } catch { setError('Failed to load products.'); }
  };

  const fetchCart = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/cart`, { headers: getAuthHeaders() });
      const data = await res.json();
      if (res.ok) setCart(data);
    } catch { setError('Failed to sync cart.'); }
  };

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchProducts(), fetchCart()]).finally(() => setLoading(false));
  }, [token]);

  useEffect(() => {
    if (error || successMsg) {
      const t = setTimeout(() => { setError(''); setSuccessMsg(''); }, 4000);
      return () => clearTimeout(t);
    }
  }, [error, successMsg]);

  const handleAuthSubmit = async (e, type) => {
    e.preventDefault();
    setError(''); setSuccessMsg('');
    try {
      const res = await fetch(`${API_URL}/${type}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(authForm)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      if (type === 'login') {
        localStorage.setItem('token', data.token);
        localStorage.setItem('username', data.username);
        setToken(data.token); setUsername(data.username);
        setView('products'); setAuthForm({ username: '', password: '' });
      } else {
        setSuccessMsg(data.message); setView('login');
      }
    } catch (err) { setError(err.message); }
  };

  const handleLogout = () => {
    localStorage.removeItem('token'); localStorage.removeItem('username');
    setToken(''); setUsername('');
    setCart({ items: [], totalPrice: 0 }); setView('products');
  };

  const handleAddToCart = async (product) => {
    if (!token) { setView('login'); return; }
    const inCart = getCartQuantity(product.id);
    if (product.stock && inCart >= product.stock) {
      setError('No more stock available.'); return;
    }
    try {
      const res = await fetch(`${API_URL}/cart/add`, {
        method: 'POST', headers: getAuthHeaders(),
        body: JSON.stringify({ productId: product.id, quantity: 1 })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      fetchCart();
    } catch (err) { setError(err.message); }
  };

  const handleUpdateQuantity = async (productId, currentQty, adjustment, stock) => {
    const target = currentQty + adjustment;
    if (stock && target > stock) { setError('No more stock available.'); return; }
    try {
      const res = await fetch(`${API_URL}/cart/update`, {
        method: 'PATCH', headers: getAuthHeaders(),
        body: JSON.stringify({ productId, quantity: target })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      fetchCart();
    } catch (err) { setError(err.message); }
  };

  const handleRemoveItem = async (productId) => {
    try {
      await fetch(`${API_URL}/cart/remove/${productId}`, { method: 'DELETE', headers: getAuthHeaders() });
      fetchCart();
    } catch { setError('Failed to remove item.'); }
  };

  const cartCount = cart.items?.reduce((a, b) => a + b.quantity, 0) || 0;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@300;400;500&family=IBM+Plex+Sans:wght@300;400;500&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --g0: #f5f5f5;
          --g1: #ebebeb;
          --g2: #d4d4d4;
          --g3: #a3a3a3;
          --g4: #737373;
          --g5: #525252;
          --g6: #404040;
          --g7: #262626;
          --mono: 'IBM Plex Mono', monospace;
          --sans: 'IBM Plex Sans', sans-serif;
        }

        html, body { background: var(--g0); color: var(--g7); font-family: var(--sans); font-size: 14px; line-height: 1.5; -webkit-font-smoothing: antialiased; }

        button { font-family: inherit; cursor: pointer; }
        input { font-family: inherit; }

        /* NAV */
        .nav {
          position: sticky; top: 0; z-index: 50;
          background: var(--g0);
          border-bottom: 1px solid var(--g2);
          padding: 0 40px;
        }
        .nav-inner {
          max-width: 1100px; margin: 0 auto;
          display: flex; align-items: center; justify-content: space-between;
          height: 52px;
        }
        .logo {
          font-family: var(--mono); font-size: 13px; font-weight: 500;
          letter-spacing: 0.08em; color: var(--g7);
          background: none; border: none; cursor: pointer;
        }
        .nav-r { display: flex; align-items: center; gap: 28px; }
        .nav-btn {
          font-family: var(--mono); font-size: 11px; font-weight: 400;
          letter-spacing: 0.06em; color: var(--g4);
          background: none; border: none; transition: color 0.15s;
        }
        .nav-btn:hover, .nav-btn.active { color: var(--g7); }
        .nav-sep { width: 1px; height: 14px; background: var(--g2); }
        .nav-user { font-family: var(--mono); font-size: 11px; color: var(--g4); }

        /* TOAST */
        .toast-wrap { max-width: 1100px; margin: 0 auto; padding: 16px 40px 0; }
        .toast {
          display: flex; align-items: center; justify-content: space-between;
          padding: 10px 14px; font-family: var(--mono); font-size: 11px;
          letter-spacing: 0.04em; border: 1px solid;
        }
        .toast-err { border-color: var(--g3); background: var(--g1); color: var(--g6); }
        .toast-ok  { border-color: var(--g3); background: var(--g1); color: var(--g5); }
        .toast-x { background: none; border: none; color: var(--g4); display: flex; }

        /* LAYOUT */
        .wrap { max-width: 1100px; margin: 0 auto; padding: 0 40px 80px; }

        /* LOADING */
        .loading { padding: 80px 0; font-family: var(--mono); font-size: 11px; letter-spacing: 0.1em; color: var(--g4); }

        /* HERO */
        .hero { padding: 64px 0 48px; border-bottom: 1px solid var(--g2); margin-bottom: 56px; }
        .hero-title {
          font-family: var(--mono); font-size: clamp(32px, 5vw, 56px);
          font-weight: 300; letter-spacing: -0.02em;
          color: var(--g7); line-height: 1.05; margin-bottom: 20px;
        }
        .hero-sub { font-size: 13px; color: var(--g4); font-weight: 300; max-width: 360px; line-height: 1.7; }

        /* SECTION HEADER */
        .sh { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 28px; border-bottom: 1px solid var(--g2); padding-bottom: 12px; }
        .sh-title { font-family: var(--mono); font-size: 11px; font-weight: 500; letter-spacing: 0.1em; color: var(--g5); }
        .sh-meta  { font-family: var(--mono); font-size: 11px; color: var(--g3); }

        /* PRODUCTS */
        .pgrid { display: grid; grid-template-columns: repeat(3,1fr); gap: 1px; background: var(--g2); border: 1px solid var(--g2); }
        .pcard { background: var(--g0); padding: 0; display: flex; flex-direction: column; }
        .pcard-img { aspect-ratio: 1/1; overflow: hidden; background: var(--g1); }
        .pcard-img img { width: 100%; height: 100%; object-fit: cover; filter: grayscale(1); transition: filter 0.4s; display: block; }
        .pcard:hover .pcard-img img { filter: grayscale(0.3); }
        .pcard-body { padding: 16px; flex: 1; display: flex; flex-direction: column; }
        .pcard-name { font-family: var(--mono); font-size: 12px; font-weight: 500; letter-spacing: 0.04em; color: var(--g7); margin-bottom: 6px; }
        .pcard-desc { font-size: 12px; color: var(--g4); font-weight: 300; line-height: 1.6; flex: 1; margin-bottom: 8px; }
        
        /* STOCK COUNTER LAYOUT */
        .pcard-stock { font-family: var(--mono); font-size: 10px; font-weight: 400; text-transform: uppercase; letter-spacing: 0.05em; color: var(--g4); margin-bottom: 16px; display: flex; flex-direction: column; gap: 2px; }
        .stock-warn { color: #b91c1c; font-weight: 500; }

        .pcard-foot { display: flex; align-items: center; justify-content: space-between; }
        .pcard-price { font-family: var(--mono); font-size: 13px; font-weight: 500; color: var(--g7); }
        .pcard-btn {
          font-family: var(--mono); font-size: 10px; font-weight: 500;
          letter-spacing: 0.08em; background: none;
          border: 1px solid var(--g3); color: var(--g5);
          padding: 6px 12px; transition: all 0.15s;
        }
        .pcard-btn:hover:not(:disabled) { background: var(--g7); border-color: var(--g7); color: var(--g0); }
        .pcard-btn:disabled { border-color: var(--g2); color: var(--g3); cursor: not-allowed; }

        /* AUTH */
        .auth-outer { display: flex; justify-content: center; padding: 80px 0; }
        .auth-box { width: 360px; }
        .auth-head { font-family: var(--mono); font-size: 11px; letter-spacing: 0.1em; color: var(--g4); margin-bottom: 32px; padding-bottom: 16px; border-bottom: 1px solid var(--g2); }
        .auth-field { margin-bottom: 14px; }
        .auth-lbl { display: block; font-family: var(--mono); font-size: 10px; letter-spacing: 0.08em; color: var(--g4); margin-bottom: 6px; }
        .auth-inp {
          width: 100%; padding: 9px 12px;
          background: var(--g1); border: 1px solid var(--g2);
          font-family: var(--mono); font-size: 13px; color: var(--g7);
          outline: none; transition: border-color 0.15s;
        }
        .auth-inp:focus { border-color: var(--g5); }
        .auth-sub {
          width: 100%; margin-top: 8px;
          background: var(--g7); color: var(--g0);
          border: none; padding: 11px;
          font-family: var(--mono); font-size: 11px; letter-spacing: 0.08em;
          display: flex; align-items: center; justify-content: center; gap: 8px;
          transition: background 0.15s;
        }
        .auth-sub:hover { background: var(--g6); }
        .auth-switch { margin-top: 20px; font-family: var(--mono); font-size: 11px; color: var(--g4); text-align: center; }
        .auth-switch-btn { background: none; border: none; color: var(--g6); font-family: var(--mono); font-size: 11px; text-decoration: underline; cursor: pointer; }

        /* CART */
        .cart-head { padding: 48px 0 36px; border-bottom: 1px solid var(--g2); margin-bottom: 40px; }
        .cart-title { font-family: var(--mono); font-size: clamp(28px, 4vw, 44px); font-weight: 300; letter-spacing: -0.02em; color: var(--g7); }
        .cart-sub { font-family: var(--mono); font-size: 11px; color: var(--g4); margin-top: 8px; letter-spacing: 0.04em; }

        .cart-layout { display: grid; grid-template-columns: 1fr 300px; gap: 56px; align-items: start; }

        .cart-list { }
        .cart-row {
          display: flex; align-items: center; gap: 16px;
          padding: 16px 0; border-bottom: 1px solid var(--g2);
        }
        .cart-row:first-child { border-top: 1px solid var(--g2); }
        .cart-img { width: 56px; height: 56px; object-fit: cover; filter: grayscale(1); flex-shrink: 0; }
        .cart-info { flex: 1; min-width: 0; }
        .cart-name { font-family: var(--mono); font-size: 12px; font-weight: 500; color: var(--g7); margin-bottom: 2px; }
        .cart-uprice { font-family: var(--mono); font-size: 11px; color: var(--g4); }
        .qty { display: flex; align-items: center; gap: 10px; }
        .qty-btn { background: none; border: 1px solid var(--g2); width: 26px; height: 26px; display: flex; align-items: center; justify-content: center; color: var(--g5); transition: all 0.15s; }
        .qty-btn:hover { border-color: var(--g5); color: var(--g7); }
        .qty-n { font-family: var(--mono); font-size: 12px; font-weight: 500; min-width: 18px; text-align: center; color: var(--g7); }
        .cart-total { font-family: var(--mono); font-size: 13px; font-weight: 500; min-width: 72px; text-align: right; color: var(--g7); }
        .rm-btn { background: none; border: none; color: var(--g3); display: flex; transition: color 0.15s; }
        .rm-btn:hover { color: var(--g6); }

        .summary { position: sticky; top: 68px; }
        .summary-inner { border: 1px solid var(--g2); padding: 24px; background: var(--g0); }
        .sum-head { font-family: var(--mono); font-size: 10px; letter-spacing: 0.1em; color: var(--g4); margin-bottom: 20px; padding-bottom: 14px; border-bottom: 1px solid var(--g2); }
        .sum-row { display: flex; justify-content: space-between; font-family: var(--mono); font-size: 11px; color: var(--g4); margin-bottom: 8px; }
        .sum-div { border: none; border-top: 1px solid var(--g2); margin: 14px 0; }
        .sum-total { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 20px; }
        .sum-total-lbl { font-family: var(--mono); font-size: 10px; letter-spacing: 0.08em; color: var(--g5); }
        .sum-total-val { font-family: var(--mono); font-size: 24px; font-weight: 300; color: var(--g7); letter-spacing: -0.02em; }
        .chk-btn {
          width: 100%; background: var(--g7); color: var(--g0); border: none;
          padding: 12px; font-family: var(--mono); font-size: 10px;
          letter-spacing: 0.1em; transition: background 0.15s;
        }
        .chk-btn:hover { background: var(--g6); }

        /* EMPTY */
        .empty { padding: 80px 0; display: flex; flex-direction: column; align-items: flex-start; gap: 16px; }
        .empty-lbl { font-family: var(--mono); font-size: 11px; letter-spacing: 0.08em; color: var(--g4); }
        .empty-btn {
          font-family: var(--mono); font-size: 10px; letter-spacing: 0.08em;
          background: none; border: 1px solid var(--g3); color: var(--g5);
          padding: 8px 16px; display: flex; align-items: center; gap: 8px;
          transition: all 0.15s;
        }
        .empty-btn:hover { background: var(--g7); border-color: var(--g7); color: var(--g0); }
      `}</style>

      {/* NAV */}
      <nav className="nav">
        <div className="nav-inner">
          <button className="logo" onClick={() => setView('products')}>CARTONE</button>
          <div className="nav-r">
            <button className={`nav-btn${view==='products'?' active':''}`} onClick={() => setView('products')}>shop</button>
            {token && (
              <button className={`nav-btn${view==='cart'?' active':''}`} onClick={() => setView('cart')}>
                bag {cartCount > 0 ? `(${cartCount})` : ''}
              </button>
            )}
            <div className="nav-sep" />
            {token ? (
              <>
                <span className="nav-user">{username}</span>
                <button className="nav-btn" onClick={handleLogout}>sign out</button>
              </>
            ) : (
              <button className="nav-btn active" onClick={() => setView('login')}>sign in</button>
            )}
          </div>
        </div>
      </nav>

      {/* TOASTS */}
      <div className="toast-wrap">
        {error && (
          <div className="toast toast-err">
            <span>{error}</span>
            <button className="toast-x" onClick={() => setError('')}><X size={12}/></button>
          </div>
        )}
        {successMsg && (
          <div className="toast toast-ok">
            <span>{successMsg}</span>
            <button className="toast-x" onClick={() => setSuccessMsg('')}><X size={12}/></button>
          </div>
        )}
      </div>

      <main className="wrap">
        {loading ? (
          <div className="loading">loading...</div>

        ) : view === 'products' ? (<>
          <div className="hero">
            <h1 className="hero-title">workspace<br />hardware.</h1>
            <p className="hero-sub">Curated tools for developers and professionals who prefer less noise.</p>
          </div>

          <div className="sh">
            <span className="sh-title">PRODUCTS</span>
            <span className="sh-meta">{products.length} items</span>
          </div>

          <div className="pgrid">
            {products.map(product => {
              const inCart = getCartQuantity(product.id);
              const available = product.stock != null ? product.stock - inCart : Infinity;
              return (
                <div key={product.id} className="pcard">
                  <div className="pcard-img">
                    <img src={product.image_url} alt={product.name} />
                  </div>
                  <div className="pcard-body">
                    <div className="pcard-name">{product.name}</div>
                    <div className="pcard-desc">{product.description}</div>
                    
                    {/* Minimalist Stock Metadata Display */}
                    <div className="pcard-stock">
                      <span>Total Stock: {product.stock ?? 0}</span>
                      <span className={available === 0 ? 'stock-warn' : ''}>
                        Available: {product.stock != null ? Math.max(0, available) : 0} left
                      </span>
                    </div>

                    <div className="pcard-foot">
                      <span className="pcard-price">₹{product.price}</span>
                      <button
                        className="pcard-btn"
                        onClick={() => handleAddToCart(product)}
                        disabled={available <= 0}
                      >
                        {available <= 0 ? 'sold out' : 'add'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

        </>) : view === 'login' || view === 'register' ? (
          <div className="auth-outer">
            <div className="auth-box">
              <div className="auth-head">
                {view === 'login' ? 'SIGN IN' : 'CREATE ACCOUNT'}
              </div>
              <form onSubmit={(e) => handleAuthSubmit(e, view)}>
                <div className="auth-field">
                  <label className="auth-lbl">USERNAME</label>
                  <input type="text" required className="auth-inp" value={authForm.username}
                    onChange={e => setAuthForm({ ...authForm, username: e.target.value })} />
                </div>
                <div className="auth-field">
                  <label className="auth-lbl">PASSWORD</label>
                  <input type="password" required className="auth-inp" value={authForm.password}
                    onChange={e => setAuthForm({ ...authForm, password: e.target.value })} />
                </div>
                <button type="submit" className="auth-sub">
                  continue <ArrowRight size={12} />
                </button>
              </form>
              <div className="auth-switch">
                {view === 'login' ? (
                  <>no account? <button className="auth-switch-btn" onClick={() => setView('register')}>register</button></>
                ) : (
                  <>have an account? <button className="auth-switch-btn" onClick={() => setView('login')}>sign in</button></>
                )}
              </div>
            </div>
          </div>

        ) : (
          <>
            <div className="cart-head">
              <div className="cart-title">bag</div>
              <div className="cart-sub">{cartCount} {cartCount === 1 ? 'item' : 'items'}</div>
            </div>

            {cart.items.length === 0 ? (
              <div className="empty">
                <span className="empty-lbl">your bag is empty</span>
                <button className="empty-btn" onClick={() => setView('products')}>
                  browse products <ArrowRight size={11} />
                </button>
              </div>
            ) : (
              <div className="cart-layout">
                <div className="cart-list">
                  {cart.items.map(item => (
                    <div key={item.id} className="cart-row">
                      <img src={item.image_url} alt={item.name} className="cart-img" />
                      <div className="cart-info">
                        <div className="cart-name">{item.name}</div>
                        <div className="cart-uprice">₹{item.price}</div>
                      </div>
                      <div className="qty">
                        <button className="qty-btn" onClick={() => handleUpdateQuantity(item.id, item.quantity, -1, item.stock)}>
                          <Minus size={10} />
                        </button>
                        <span className="qty-n">{item.quantity}</span>
                        <button className="qty-btn" onClick={() => handleUpdateQuantity(item.id, item.quantity, 1, item.stock)}>
                          <Plus size={10} />
                        </button>
                      </div>
                      <span className="cart-total">₹{item.price * item.quantity}</span>
                      <button className="rm-btn" onClick={() => handleRemoveItem(item.id)}>
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="summary">
                  <div className="summary-inner">
                    <div className="sum-head">ORDER SUMMARY</div>
                    <div className="sum-row"><span>subtotal</span><span>₹{cart.totalPrice}</span></div>
                    <div className="sum-row"><span>shipping</span><span>free</span></div>
                    <hr className="sum-div" />
                    <div className="sum-total">
                      <span className="sum-total-lbl">TOTAL</span>
                      <span className="sum-total-val">₹{cart.totalPrice}</span>
                    </div>
                    <button className="chk-btn" onClick={() => alert('Checkout complete')}>
                      CHECKOUT
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </>
  );
} 