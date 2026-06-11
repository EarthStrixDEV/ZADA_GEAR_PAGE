import React, { useState, useEffect, useRef } from 'react'
import { 
  Routes, 
  Route, 
  Link, 
  useNavigate, 
  useParams, 
  useLocation 
} from 'react-router-dom'
import { 
  ShoppingBag, 
  Trash2, 
  Plus, 
  Minus, 
  X, 
  ChevronRight, 
  Star, 
  Volume2, 
  Cpu, 
  Sliders, 
  Globe, 
  ShoppingCart,
  Check,
  CreditCard,
  QrCode,
  DollarSign,
  Copy,
  Gift,
  Truck,
  Package,
  Calendar,
  Clock,
  CheckCircle,
  RefreshCw,
  User,
  Shield,
  MapPin
} from 'lucide-react'
import './App.css'
import { ThreeDViewer } from './components/ThreeDViewer'

// --- Types & Interfaces ---
export interface OrderHistoryItem {
  orderId: string
  date: string
  items: { title: string; price: number; quantity: number; image: string }[]
  name: string
  address: string
  paymentMethod: string
  total: number
  status: 'delivering' | 'received'
  trackingStep: number
  trackingNumber: string
}

export interface Product {
  id: string
  title: string
  category: string
  desc: string
  price: number
  oldPrice?: number
  image: string
  badge?: string
  badgeSpecial?: boolean
  buyingRate?: number
}

interface CartItem {
  product: Product
  quantity: number
}

// --- Constant Data ---
const heroProduct: Product = {
  id: 'zada-apex-zero',
  title: 'ZADA Apex-Type Zero',
  category: 'Keyboard',
  desc: 'Flagship Magnetic Hall Effect keyboard engineered for unmatched speed, customization, and premium gasket-mount sound.',
  price: 189.99,
  image: '/hero_keyboard.png',
  buyingRate: 98
}

const marketProducts: Product[] = [
  { id: 'kbd-1', title: 'ZADA Apex-Type Zero', category: 'Keyboard', price: 189.99, image: '/hero_keyboard.png', desc: 'Flagship Magnetic Hall Effect keyboard with rapid trigger actuation and hot-swap switches.', buyingRate: 98 },
  { id: 'kbd-2', title: 'ZADA Apex-Type One', category: 'Keyboard', price: 169.99, image: '/hero_keyboard.png', desc: 'Compact 75% mechanical gaming keyboard with custom linear switches and aluminum frame.', buyingRate: 95 },
  { id: 'kbd-3', title: 'ZADA CyberPad NumPad', category: 'Keyboard', price: 49.99, image: '/hero_keyboard.png', desc: 'Programmable wireless mechanical macro pad, ideal for stream controls and numeric entries.', buyingRate: 89 },
  { id: 'kbd-4', title: 'ZADA Slate Compact 60', category: 'Keyboard', price: 129.99, image: '/hero_keyboard.png', desc: 'Ultra-portable 60% layout mechanical keyboard with stealth silent switches.', buyingRate: 91 },
  { id: 'mse-1', title: 'ZADA Aerolight X', category: 'Mouse', price: 89.99, image: '/gaming_mouse.png', desc: 'Esports-grade ultra-lightweight wireless mouse at just 49g, 8K polling rate support.', buyingRate: 96 },
  { id: 'mse-2', title: 'ZADA Aerolight Air', category: 'Mouse', price: 79.99, image: '/gaming_mouse.png', desc: 'Super-lightweight honeycomb wireless mouse with PixArt sensor and pure Teflon feet.', buyingRate: 92 },
  { id: 'mse-3', title: 'ZADA Precision Pro', category: 'Mouse', price: 99.99, image: '/gaming_mouse.png', desc: 'Ergonomic multi-device office and design wireless mouse with hyper-scroll wheel.', buyingRate: 93 },
  { id: 'mse-4', title: 'ZADA Glide Esports', category: 'Mouse', price: 59.99, image: '/gaming_mouse.png', desc: 'Symmetrical wired esports mouse with custom optical switches and flexible paracord.', buyingRate: 90 },
  { id: 'aud-1', title: 'ZADA Sonar Pro ANC', category: 'Audio', price: 149.99, image: '/gaming_headset.png', desc: 'Wireless headset with hybrid Active Noise Cancellation, low latency 2.4GHz connection.', buyingRate: 94 },
  { id: 'aud-2', title: 'ZADA Sonar Buds', category: 'Audio', price: 69.99, image: '/gaming_headset.png', desc: 'Ultra-compact true wireless gaming earbuds with gaming mode (38ms latency) and dual mic.', buyingRate: 92 },
  { id: 'aud-3', title: 'ZADA Soundbar CyberPulse', category: 'Audio', price: 129.99, image: '/gaming_headset.png', desc: 'RGB gaming soundbar under monitor with surround spatial audio and Bluetooth 5.3.', buyingRate: 94 },
  { id: 'aud-4', title: 'ZADA Studio Wave Mic', category: 'Audio', price: 109.99, image: '/gaming_headset.png', desc: 'USB condenser cardioid microphone for streamers and creators with instant mute.', buyingRate: 91 },
  { id: 'mon-1', title: 'ZADA Horizon 34" OLED', category: 'Monitor', price: 899.99, image: '/gaming_monitor.png', desc: 'Curved QD-OLED ultrawide 21:9 monitor with 240Hz refresh rate, 0.03ms response time.', buyingRate: 99 },
  { id: 'mon-2', title: 'ZADA Horizon 27" IPS', category: 'Monitor', price: 299.99, image: '/gaming_monitor.png', desc: '27-inch QHD gaming monitor with 180Hz refresh rate, 1ms response time, HDR400 IPS panel.', buyingRate: 95 },
  { id: 'mon-3', title: 'ZADA Horizon 49" Double Wide', category: 'Monitor', price: 1299.99, image: '/gaming_monitor.png', desc: 'Massive 49-inch curved super ultrawide 32:9 monitor, 144Hz refresh rate, split-screen support.', buyingRate: 97 },
  { id: 'cmp-1', title: 'ZADA NeoFlow 360 AIO', category: 'Components', price: 159.99, image: '/gaming_headset.png', desc: 'Premium 360mm AIO liquid CPU cooler with customizable LCD screen on pump head.', buyingRate: 93 },
  { id: 'cmp-2', title: 'ZADA CyberTemp RAM 32GB', category: 'Components', price: 129.99, image: '/hero_keyboard.png', desc: 'High-speed DDR5 6000MHz CL30 memory kit with custom glowing aluminum heatsinks.', buyingRate: 97 },
  { id: 'cmp-3', title: 'ZADA Wattson 850W PSU', category: 'Components', price: 119.99, image: '/gaming_monitor.png', desc: '850W ATX 3.0 PCIe 5.0 fully modular power supply, 80 Plus Gold certified, silent fan.', buyingRate: 90 },
  { id: 'cmp-4', title: 'ZADA MechFrame Case', category: 'Components', price: 199.99, image: '/gaming_monitor.png', desc: 'Panoramic dual-chamber E-ATX PC case with full tempered glass and mesh airflow.', buyingRate: 94 },
  { id: 'cmp-5', title: 'ZADA AeroRGB 120mm Fans', category: 'Components', price: 24.99, image: '/hero_keyboard.png', desc: 'Triple pack 120mm PWM case fans with addressable RGB LEDs and hydro bearings.', buyingRate: 88 },
  { id: 'acc-1', title: 'ZADA CyberMat Deskpad', category: 'Accessories', price: 39.99, image: '/hero_keyboard.png', desc: 'Waterproof desk mat with reinforced stitched edges and custom cybernetic print.', buyingRate: 95 },
  { id: 'acc-2', title: 'ZADA Coiled Cable Cyan', category: 'Accessories', price: 29.99, image: '/hero_keyboard.png', desc: 'Double-sleeved custom coiled keyboard cable with metal aviator connector.', buyingRate: 92 },
  { id: 'acc-3', title: 'ZADA Keycap Puller Stealth', category: 'Accessories', price: 9.99, image: '/hero_keyboard.png', desc: 'Dual-purpose wire keycap and switch puller tool with ergonomic handle.', buyingRate: 85 },
  { id: 'acc-4', title: 'ZADA WristRest MemoryGel', category: 'Accessories', price: 19.99, image: '/hero_keyboard.png', desc: 'Ergonomic full-sized keyboard wrist rest filled with cooling gel memory foam.', buyingRate: 87 },
  { id: 'acc-5', title: 'ZADA Hub 8-in-1 Dock', category: 'Accessories', price: 59.99, image: '/gaming_monitor.png', desc: 'Aluminum USB-C multi-port adapter with 4K HDMI, SD reader, and PD passthrough.', buyingRate: 91 }
]

const monthlyProducts: Product[] = [
  {
    id: 'zada-aerolight-x',
    title: 'ZADA Aerolight X',
    category: 'Mouse',
    desc: 'Esports-grade ultra-lightweight wireless mouse at just 49g, featuring the PixArt 3395 optical sensor and up to 8K polling rate.',
    price: 89.99,
    oldPrice: 109.99,
    image: '/gaming_mouse.png',
    badge: 'RECOMMENDED',
    badgeSpecial: true,
    buyingRate: 96
  },
  {
    id: 'zada-sonar-pro',
    title: 'ZADA Sonar Pro ANC',
    category: 'Headphones',
    desc: 'High-fidelity wireless headset with advanced Hybrid ANC, ultra-low latency 2.4GHz connection, and memory foam cooling gel ear cups.',
    price: 149.99,
    image: '/gaming_headset.png',
    badge: 'BEST SELLER',
    buyingRate: 94
  },
  {
    id: 'zada-horizon-oled',
    title: 'ZADA Horizon 34" Ultrawide',
    category: 'Monitor',
    desc: 'Stunning 34-inch curved QD-OLED display. Ultrawide 21:9 ratio, 240Hz refresh rate, and near-instantaneous 0.03ms response time.',
    price: 899.99,
    oldPrice: 999.99,
    image: '/gaming_monitor.png',
    badge: 'NEW ARRIVAL',
    badgeSpecial: true,
    buyingRate: 99
  }
]

// --- Helper Functions ---
const getProductSpecs = (product: Product) => {
  switch(product.category) {
    case 'Keyboard':
      return [
        { name: 'Layout', value: '60% / 75% Compact' },
        { name: 'Switch Type', value: 'Magnetic Hall Effect' },
        { name: 'Actuation', value: '0.1mm - 4.0mm Adjustable' },
        { name: 'Connectivity', value: 'Detachable USB-C' },
        { name: 'Case Material', value: 'CNC Anodized Aluminum' },
        { name: 'Hot-Swap', value: 'Yes (Magnetic Switch Only)' }
      ]
    case 'Mouse':
      return [
        { name: 'Sensor', value: 'PixArt 3395 Optical' },
        { name: 'Max DPI', value: '26,000 DPI' },
        { name: 'Weight', value: '49g Ultra-Lightweight' },
        { name: 'Polling Rate', value: '8000Hz Support' },
        { name: 'Battery Life', value: 'Up to 90 Hours' },
        { name: 'Feet Material', value: '100% Virgin PTFE' }
      ]
    case 'Audio':
      return [
        { name: 'ANC Depth', value: 'Up to 40dB Hybrid ANC' },
        { name: 'Drivers', value: '50mm Custom Neodymium' },
        { name: 'Latency', value: 'Ultra-low 2.4GHz (38ms)' },
        { name: 'Microphone', value: 'Detachable Broadcast Grade' },
        { name: 'Playtime', value: 'Up to 45 Hours (ANC Off)' },
        { name: 'Bluetooth', value: 'Version 5.3 Dual Channel' }
      ]
    case 'Monitor':
      return [
        { name: 'Panel Type', value: 'QD-OLED Curved (1800R)' },
        { name: 'Refresh Rate', value: '240Hz High Refresh' },
        { name: 'Response Time', value: '0.03ms (GtG)' },
        { name: 'Aspect Ratio', value: '21:9 / 16:9 Ultra' },
        { name: 'Peak Brightness', value: '1000 nits (HDR)' },
        { name: 'Color Gamut', value: '99.3% DCI-P3' }
      ]
    case 'Components':
      return [
        { name: 'Hardware Tier', value: 'Enthusiast Esports Grade' },
        { name: 'Compatibility', value: 'Universal ATX/PCIe 5.0' },
        { name: 'RGB Sync', value: 'AuraSync / Corsair compatible' },
        { name: 'Cooling Efficiency', value: 'Extreme Thermal Dissipation' },
        { name: 'Build Materials', value: 'Industrial Grade Copper & Steel' },
        { name: 'Warranty', value: '3 Years Limited Warranty' }
      ]
    default:
      return [
        { name: 'Material', value: 'Premium Eco-Composite' },
        { name: 'Form Factor', value: 'Sleek Cyber Design' },
        { name: 'Colorway', value: 'Navy-Black Stealth' },
        { name: 'Build Quality', value: 'Grade A+ Precision Cut' },
        { name: 'Finish', value: 'Anti-fingerprint Matte Coating' },
        { name: 'Compatibility', value: 'ZADA Modular Gear Ecosystem' }
      ]
  }
}

const getRelatedProducts = (product: Product) => {
  const directRelated = marketProducts.filter(item => item.id !== product.id && item.category === product.category)
  if (directRelated.length >= 3) {
    return directRelated.slice(0, 3)
  }
  const otherProducts = marketProducts.filter(item => item.id !== product.id && item.category !== product.category)
  return [...directRelated, ...otherProducts].slice(0, 3)
}

// --- Main App Component ---
function App() {
  const [scrolled, setScrolled] = useState(false)
  const [cart, setCart] = useState<CartItem[]>([])
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [toast, setToast] = useState<{ show: boolean; msg: string }>({ show: false, msg: '' })
  const [userProfile, setUserProfile] = useState({
    name: 'Earth Techsawat',
    email: 'earth@zada-gear.com',
    phone: '081-234-5678',
    bio: 'Elite mechanical keyboard developer & e-sports programmer.',
    address: '123 Cyber Street, Pathum Wan',
    zip: '10330',
    cardName: 'EARTH TECHSAWAT',
    cardNumber: '4532 9012 3456 7890',
    cardExpiry: '12/28',
    cardCvv: '990',
    policyNewsletter: true,
    policyAutoRefund: false,
    policyRestockAlert: true
  })
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const userMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleUserMenuClick = (tab: string) => {
    setIsUserMenuOpen(false)
    navigate(`/profile?tab=${tab}`)
  }

  const [orders, setOrders] = useState<OrderHistoryItem[]>([
    {
      orderId: '#ZADA-26-419087',
      date: '2026-06-10 09:24',
      items: [
        { title: 'ZADA Apex-Type Zero', price: 189.99, quantity: 1, image: '/hero_keyboard.png' }
      ],
      name: 'Earth Techsawat',
      address: '123 Cyber Street, Pathum Wan, Zip 10330',
      paymentMethod: 'Mobile Banking QR',
      total: 189.99,
      status: 'delivering',
      trackingStep: 3,
      trackingNumber: 'ZE-908-112-TH'
    },
    {
      orderId: '#ZADA-26-318491',
      date: '2026-06-02 11:15',
      items: [
        { title: 'ZADA Horizon 34" OLED', price: 899.99, quantity: 1, image: '/gaming_monitor.png' },
        { title: 'ZADA Custom Coiled Aviator Cable (Cyan) - FREE GIFT', price: 0, quantity: 1, image: '/hero_keyboard.png' }
      ],
      name: 'Earth Techsawat',
      address: '123 Cyber Street, Pathum Wan, Zip 10330',
      paymentMethod: 'Credit Card (*9012)',
      total: 899.99,
      status: 'received',
      trackingStep: 4,
      trackingNumber: 'ZE-842-990-TH'
    }
  ])
  
  const navigate = useNavigate()
  const location = useLocation()

  const addOrder = (order: OrderHistoryItem) => {
    setOrders(prev => [order, ...prev])
  }

  const updateOrderStatus = (orderId: string, status: 'delivering' | 'received') => {
    setOrders(prev => prev.map(o => {
      if (o.orderId === orderId) {
        return { 
          ...o, 
          status, 
          trackingStep: status === 'received' ? 4 : o.trackingStep 
        }
      }
      return o
    }))
  }

  // Track window scroll for transparent-to-solid navbar transition
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Auto-hide toast notification
  useEffect(() => {
    if (toast.show) {
      const timer = setTimeout(() => {
        setToast({ show: false, msg: '' })
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [toast.show])

  // Cart Handlers
  const addToCart = (product: Product, qtyToAdd: number = 1) => {
    setCart((prevCart) => {
      const existing = prevCart.find(item => item.product.id === product.id)
      if (existing) {
        return prevCart.map(item => 
          item.product.id === product.id ? { ...item, quantity: item.quantity + qtyToAdd } : item
        )
      }
      return [...prevCart, { product, quantity: qtyToAdd }]
    })
    showToast(`Added ${qtyToAdd}x ${product.title} to cart!`)
  }

  const removeFromCart = (productId: string) => {
    setCart((prevCart) => prevCart.filter(item => item.product.id !== productId))
  }

  const updateQuantity = (productId: string, delta: number) => {
    setCart((prevCart) => 
      prevCart.map(item => {
        if (item.product.id === productId) {
          const newQty = item.quantity + delta
          return newQty > 0 ? { ...item, quantity: newQty } : item
        }
        return item
      })
    )
  }

  const showToast = (msg: string) => {
    setToast({ show: true, msg })
  }

  const cartTotal = cart.reduce((total, item) => total + item.product.price * item.quantity, 0)
  const cartCount = cart.reduce((count, item) => count + item.quantity, 0)

  // Handle anchor link scrolling on landing page
  const handleAnchorLink = (id: string) => {
    if (location.pathname !== '/') {
      navigate('/')
      setTimeout(() => {
        const el = document.getElementById(id)
        if (el) el.scrollIntoView({ behavior: 'smooth' })
      }, 200)
    } else {
      const el = document.getElementById(id)
      if (el) el.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <div className="app-container">
      {/* Navbar */}
      <header className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="container nav-container">
          <Link to="/" className="logo-section">
            <Cpu className="logo-icon" size={28} />
            <span className="logo-text">ZADA // GEAR</span>
          </Link>

          <nav>
            <ul className="nav-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/market">Market</Link></li>
              <li><Link to="/orders">Orders</Link></li>
              <li><Link to="/promotions" style={{ color: 'var(--accent-cyan)', fontWeight: 700 }}>⚡ Promo</Link></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); handleAnchorLink('recommendations') }}>Recommended</a></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); handleAnchorLink('customizer') }}>Configurator</a></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); handleAnchorLink('sound-tester') }}>Acoustics</a></li>
            </ul>
          </nav>

          <div className="nav-actions">
            <button 
              className="cart-btn" 
              onClick={() => navigate('/cart')}
              aria-label="View shopping cart"
            >
              <ShoppingBag size={20} />
              {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
            </button>

            <div className="user-menu-container" ref={userMenuRef}>
              <button 
                className="user-btn" 
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                aria-label="User account menu"
              >
                <User size={18} />
              </button>
              {isUserMenuOpen && (
                <div className="user-dropdown">
                  <div className="user-dropdown-header">
                    <strong>{userProfile.name}</strong>
                    <span>{userProfile.email}</span>
                  </div>
                  <ul className="user-dropdown-list">
                    <li>
                      <button type="button" onClick={() => handleUserMenuClick('profile')}>
                        <User size={14} style={{ marginRight: '8px' }} /> Profile Info
                      </button>
                    </li>
                    <li>
                      <button type="button" onClick={() => handleUserMenuClick('address')}>
                        <MapPin size={14} style={{ marginRight: '8px' }} /> Set Address
                      </button>
                    </li>
                    <li>
                      <button type="button" onClick={() => handleUserMenuClick('payment')}>
                        <CreditCard size={14} style={{ marginRight: '8px' }} /> Set Payment
                      </button>
                    </li>
                    <li>
                      <button type="button" onClick={() => handleUserMenuClick('policy')}>
                        <Shield size={14} style={{ marginRight: '8px' }} /> Set Commerce Policy
                      </button>
                    </li>
                  </ul>
                </div>
              )}
            </div>

            <button className="cta-btn" onClick={() => handleAnchorLink('customizer')}>
              Configure Gear <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Routes Wrapper */}
      <Routes>
        <Route 
          path="/" 
          element={
            <LandingPage 
              addToCart={addToCart} 
              handleAnchorLink={handleAnchorLink} 
            />
          } 
        />
        <Route path="/market" element={<MarketPage />} />
        <Route path="/product/:id" element={<ProductPreviewPage addToCart={addToCart} />} />
        <Route 
          path="/cart" 
          element={
            <CartPage 
              cart={cart} 
              removeFromCart={removeFromCart} 
              updateQuantity={updateQuantity} 
              addToCart={addToCart} 
              cartTotal={cartTotal} 
              clearCart={() => setCart([])} 
              showToast={showToast} 
              addOrder={addOrder}
              userProfile={userProfile}
            />
          } 
        />
        <Route path="/order-success" element={<OrderSuccessPage />} />
        <Route 
          path="/orders" 
          element={
            <OrdersHistoryPage 
              orders={orders} 
              updateOrderStatus={updateOrderStatus} 
              addToCart={addToCart} 
              showToast={showToast} 
            />
          } 
        />
        <Route 
          path="/profile" 
          element={
            <UserProfilePage 
              userProfile={userProfile} 
              setUserProfile={setUserProfile} 
              showToast={showToast} 
            />
          } 
        />
        <Route 
          path="/promotions" 
          element={
            <SuperPromotionPage 
              addToCart={addToCart} 
            />
          } 
        />
      </Routes>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <Link to="/" className="logo-section">
                <Cpu className="logo-icon" size={24} />
                <span className="logo-text" style={{ fontSize: '20px' }}>ZADA // GEAR</span>
              </Link>
              <p className="footer-brand-desc">
                High-performance cybernetic inputs and premium IT accessories designed for professional esports players and developers.
              </p>
              <div className="social-links">
                <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="social-icon-btn" aria-label="GitHub">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                    <path d="M9 18c-4.51 2-5-2-7-2" />
                  </svg>
                </a>
                <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="social-icon-btn" aria-label="Twitter">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
                  </svg>
                </a>
                <a href="https://zada.gear" className="social-icon-btn" aria-label="Website"><Globe size={18} /></a>
              </div>
            </div>

            <div className="footer-col">
              <h4 className="footer-col-title">Products</h4>
              <ul className="footer-col-links">
                <li><Link to="/product/zada-apex-zero">Apex-Type Zero</Link></li>
                <li><Link to="/market">Mice & Audio</Link></li>
                <li><a href="#" onClick={(e) => { e.preventDefault(); handleAnchorLink('customizer') }}>Custom Keycaps</a></li>
                <li><a href="#" onClick={(e) => { e.preventDefault(); handleAnchorLink('specs') }}>Magnetic Switches</a></li>
              </ul>
            </div>

            <div className="footer-col">
              <h4 className="footer-col-title">Support</h4>
              <ul className="footer-col-links">
                <li><Link to="/orders">Order History & Tracking</Link></li>
                <li><a href="#">Shipping FAQ</a></li>
                <li><a href="#">Warranty & Returns</a></li>
                <li><a href="#">Discord Server</a></li>
                <li><a href="#">Contact Us</a></li>
              </ul>
            </div>

            <div className="footer-col">
              <h4 className="footer-col-title">IT_ZADA Co.</h4>
              <p className="newsletter-desc">
                Premium Hardware Outfitters.<br />
                Bangkok, Thailand.<br />
                contact@zada-gear.com
              </p>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} IT_ZADA. All rights reserved. Designed for elite tier performance.</span>
            <div className="footer-bottom-links">
              <a href="#">Privacy Policy</a>
              <a href="#">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>

      {/* Cart Drawer */}
      <div className={`cart-overlay ${isCartOpen ? 'open' : ''}`} onClick={() => setIsCartOpen(false)}>
        <div className="cart-drawer" onClick={(e) => e.stopPropagation()}>
          <div className="cart-header">
            <h3 className="cart-header-title">
              <ShoppingCart size={20} className="toast-icon" />
              Your Cart ({cartCount})
            </h3>
            <button className="close-cart-btn" onClick={() => setIsCartOpen(false)} aria-label="Close cart">
              <X size={24} />
            </button>
          </div>

          <div className="cart-body">
            {cart.length === 0 ? (
              <div className="empty-cart-msg">
                <ShoppingBag size={48} style={{ color: 'var(--text-gray)' }} />
                <span>Your cart is completely empty.</span>
                <button 
                  className="cta-btn" 
                  style={{ marginTop: '10px' }}
                  onClick={() => setIsCartOpen(false)}
                >
                  Continue Browsing
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div className="cart-item" key={item.product.id}>
                  <div className="cart-item-img-box">
                    <img src={item.product.image} alt={item.product.title} className="cart-item-img" />
                  </div>
                  <div className="cart-item-details">
                    <h4 className="cart-item-title">{item.product.title}</h4>
                    <span className="cart-item-price">${(item.product.price * item.quantity).toFixed(2)}</span>
                    <div className="cart-item-quantity">
                      <button 
                        className="quantity-btn" 
                        onClick={() => updateQuantity(item.product.id, -1)}
                        aria-label="Decrease quantity"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="quantity-val">{item.quantity}</span>
                      <button 
                        className="quantity-btn" 
                        onClick={() => updateQuantity(item.product.id, 1)}
                        aria-label="Increase quantity"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                  <button 
                    className="remove-item-btn" 
                    onClick={() => removeFromCart(item.product.id)}
                    aria-label={`Remove ${item.product.title} from cart`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))
            )}
          </div>

          {cart.length > 0 && (
            <div className="cart-footer">
              <div className="cart-summary-row">
                <span>Subtotal</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
              <div className="cart-summary-row">
                <span>Shipping</span>
                <span style={{ color: '#10b981', fontWeight: 600 }}>FREE</span>
              </div>
              <div className="cart-summary-row cart-summary-total">
                <span>Estimated Total</span>
                <span className="cart-summary-total-val">${cartTotal.toFixed(2)}</span>
              </div>
              <Link 
                to="/cart" 
                className="checkout-btn" 
                onClick={() => setIsCartOpen(false)}
              >
                Proceed to Checkout <ChevronRight size={18} />
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Toast Notification */}
      <div className={`toast ${toast.show ? 'show' : ''}`}>
        <Check size={20} className="toast-icon" />
        <span className="toast-msg">{toast.msg}</span>
      </div>
    </div>
  )
}

// --- Sub-components for Layout routing ---

// 1. Landing Page layout component
interface LandingPageProps {
  addToCart: (product: Product, qty?: number) => void
  handleAnchorLink: (id: string) => void
}

const LandingPage: React.FC<LandingPageProps> = ({ addToCart, handleAnchorLink }) => {
  // Slider Actuation
  const [actuation, setActuation] = useState(1.0)
  
  // Sound testing
  const [activeSound, setActiveSound] = useState<'linear' | 'tactile' | 'clicky' | null>(null)

  // Configurator states
  const [caseColor, setCaseColor] = useState<'gray' | 'black' | 'navy'>('black')
  const [keycapSet, setKeycapSet] = useState<'cyan' | 'black' | 'white'>('cyan')
  const [ledPattern, setLedPattern] = useState<'wave' | 'breath' | 'static' | 'none'>('wave')

  // Newsletter
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const getCustomizerPrice = () => {
    let price = heroProduct.price
    if (caseColor === 'navy') price += 15.00
    if (caseColor === 'gray') price += 10.00
    if (keycapSet === 'cyan') price += 10.00
    if (keycapSet === 'white') price += 5.00
    if (ledPattern === 'wave') price += 10.00
    if (ledPattern === 'breath') price += 5.00
    return parseFloat(price.toFixed(2))
  }

  const handleCustomizerAddToCart = () => {
    const customizedProduct: Product = {
      ...heroProduct,
      id: `zada-apex-zero-${caseColor}-${keycapSet}-${ledPattern}`,
      title: `Apex-Type Zero (${caseColor.toUpperCase()} / ${keycapSet.toUpperCase()})`,
      price: getCustomizerPrice(),
    }
    addToCart(customizedProduct)
  }

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return
    setSubscribed(true)
    setEmail('')
  }

  // Synthesize switch sounds
  const playSwitchSound = (type: 'linear' | 'tactile' | 'clicky') => {
    setActiveSound(type)
    setTimeout(() => setActiveSound(null), 150)
    
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext
      if (!AudioContextClass) return
      const ctx = new AudioContextClass()
      
      if (type === 'linear') {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(140, ctx.currentTime)
        osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 0.06)
        gain.gain.setValueAtTime(0.35, ctx.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.06)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start()
        osc.stop(ctx.currentTime + 0.07)
      } else if (type === 'tactile') {
        const osc1 = ctx.createOscillator()
        const gain1 = ctx.createGain()
        osc1.type = 'triangle'
        osc1.frequency.setValueAtTime(180, ctx.currentTime)
        gain1.gain.setValueAtTime(0.12, ctx.currentTime)
        gain1.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.02)
        osc1.connect(gain1)
        gain1.connect(ctx.destination)
        osc1.start()
        osc1.stop(ctx.currentTime + 0.03)

        setTimeout(() => {
          const osc2 = ctx.createOscillator()
          const gain2 = ctx.createGain()
          osc2.type = 'sine'
          osc2.frequency.setValueAtTime(110, ctx.currentTime)
          osc2.frequency.exponentialRampToValueAtTime(35, ctx.currentTime + 0.05)
          gain2.gain.setValueAtTime(0.3, ctx.currentTime)
          gain2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05)
          osc2.connect(gain2)
          gain2.connect(ctx.destination)
          osc2.start()
          osc2.stop(ctx.currentTime + 0.06)
        }, 15)
      } else if (type === 'clicky') {
        const osc1 = ctx.createOscillator()
        const gain1 = ctx.createGain()
        osc1.type = 'triangle'
        osc1.frequency.setValueAtTime(1900, ctx.currentTime)
        osc1.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 0.012)
        gain1.gain.setValueAtTime(0.2, ctx.currentTime)
        gain1.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.018)
        osc1.connect(gain1)
        gain1.connect(ctx.destination)
        osc1.start()
        osc1.stop(ctx.currentTime + 0.02)
        
        setTimeout(() => {
          const osc2 = ctx.createOscillator()
          const gain2 = ctx.createGain()
          osc2.type = 'sine'
          osc2.frequency.setValueAtTime(120, ctx.currentTime)
          gain2.gain.setValueAtTime(0.25, ctx.currentTime)
          gain2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05)
          osc2.connect(gain2)
          gain2.connect(ctx.destination)
          osc2.start()
          osc2.stop(ctx.currentTime + 0.06)
        }, 10)
      }
    } catch (e) {
      console.error('AudioContext sound generation failed:', e)
    }
  }

  const getActuationDescription = () => {
    if (actuation <= 1.0) {
      return {
        type: 'Hyper-Sensitive Reflex',
        desc: 'Actuates immediately on feather-touch. Engineered for rapid counter-strafing, zero input delay, and competitive FPS gameplay.'
      }
    } else if (actuation <= 2.5) {
      return {
        type: 'Balanced Tactical Response',
        desc: 'Ideal threshold balancing gaming velocity and typing precision. Recommended for MOBA, RTS, and everyday productivity.'
      }
    } else {
      return {
        type: 'Deliberate Typing Force',
        desc: 'Prevents accidental keystrokes. Gives deep, satisfying mechanical confirmation, best for software developers and heavy typists.'
      }
    }
  }

  const getCaseBackgroundColor = () => {
    if (caseColor === 'gray') return '#475569'
    if (caseColor === 'black') return '#0f172a'
    if (caseColor === 'navy') return '#0f1e3d'
    return '#0f172a'
  }

  const getKeycapColor = (index: number) => {
    const isSpecialKey = index % 7 === 0 || index < 15 || index > 45 || index % 14 === 0
    if (keycapSet === 'cyan') {
      return isSpecialKey ? '#00f0ff' : '#1e293b'
    }
    if (keycapSet === 'white') {
      return isSpecialKey ? '#334155' : '#f8fafc'
    }
    return isSpecialKey ? '#0f172a' : '#334155'
  }

  const getKeycapTextColor = (index: number) => {
    const isSpecialKey = index % 7 === 0 || index < 15 || index > 45 || index % 14 === 0
    if (keycapSet === 'cyan') {
      return isSpecialKey ? '#030712' : '#f8fafc'
    }
    if (keycapSet === 'white') {
      return isSpecialKey ? '#f8fafc' : '#030712'
    }
    return '#94a3b8'
  }

  return (
    <>
      {/* Hero Section */}
      <section id="hero" className="hero-section">
        <div className="container hero-grid">
          <div className="hero-content">
            <div className="hero-tag">
              <span className="bullet">⚡</span> EXCLUSIVE DROP: JUNE 2026
            </div>
            <h1 className="hero-title">
              APEX-TYPE ZERO
            </h1>
            <p className="hero-desc">
              The revolutionary magnetic Hall Effect gaming keyboard. Engineered with custom rapid trigger actuation, ultra-low 0.1ms latency, and hot-swappable magnetic switches.
            </p>

            <div className="hero-specs-row">
              <div className="hero-spec-item">
                <span className="hero-spec-val">0.1ms</span>
                <span className="hero-spec-label">Input Latency</span>
              </div>
              <div className="hero-spec-item">
                <span className="hero-spec-val">0.1 - 4.0mm</span>
                <span className="hero-spec-label">Actuation Range</span>
              </div>
              <div className="hero-spec-item">
                <span className="hero-spec-val">8000Hz</span>
                <span className="hero-spec-label">Polling Rate</span>
              </div>
            </div>

            {/* Interactive Actuation Simulator */}
            <div className="actuation-slider-box">
              <div className="actuation-header">
                <div className="actuation-title">
                  <Sliders size={16} className="toast-icon" />
                  Live Actuation Control
                </div>
                <span className="actuation-val">{actuation.toFixed(1)} mm</span>
              </div>
              <input 
                type="range" 
                min="0.1" 
                max="4.0" 
                step="0.1"
                value={actuation} 
                onChange={(e) => {
                  setActuation(parseFloat(e.target.value))
                  playSwitchSound('linear')
                }}
                className="actuation-slider"
                style={{
                  background: `linear-gradient(to right, var(--accent-cyan) ${((actuation - 0.1) / 3.9) * 100}%, var(--bg-dark) ${((actuation - 0.1) / 3.9) * 100}%)`
                }}
              />
              <div className="actuation-desc">
                <div>
                  <strong style={{ color: 'var(--text-white)' }}>{getActuationDescription().type}</strong>
                  <p style={{ marginTop: '4px', lineHeight: '1.4' }}>{getActuationDescription().desc}</p>
                </div>
              </div>
            </div>

            <div className="hero-actions">
              <button className="hero-btn-primary" onClick={() => addToCart(heroProduct)}>
                Pre-Order Now <ShoppingCart size={18} />
              </button>
              <button className="hero-btn-secondary" onClick={() => handleAnchorLink('sound-tester')}>
                Acoustics Test <Volume2 size={18} />
              </button>
            </div>
          </div>

          <div className="hero-graphic">
            <div className="hero-bg-glow"></div>
            <div className="hero-img-wrapper">
              <img 
                src="/hero_keyboard.png" 
                alt="ZADA Apex-Type Zero Mechanical Keyboard in high tech blue and black finish" 
                className="hero-main-img" 
              />
            </div>
          </div>
        </div>
      </section>

      {/* Monthly Recommendations Section */}
      <section id="recommendations" className="section section-bg-dark">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Curated Picks</span>
            <h2 className="section-title">Recommended This Month</h2>
            <p className="section-desc">
              Upgrade your complete battle station setup with our award-winning accessories, optimized for ultimate professional performance.
            </p>
          </div>

          <div className="products-grid">
            {monthlyProducts.map((product) => (
              <article className="product-card" key={product.id}>
                {product.badge && (
                  <span className={`product-badge ${product.badgeSpecial ? 'special' : ''}`}>
                    {product.badge}
                  </span>
                )}
                <div className="product-img-box">
                  <img src={product.image} alt={product.title} className="product-img" />
                </div>
                <div className="product-info">
                  <span className="product-cat">{product.category}</span>
                  <h3 className="product-title">{product.title}</h3>
                  <p className="product-desc">{product.desc}</p>
                  <div className="product-footer">
                    <div className="product-price-box">
                      <span className="product-price">${product.price}</span>
                      {product.oldPrice && (
                        <span className="product-old-price">${product.oldPrice}</span>
                      )}
                    </div>
                    <button 
                      className="add-cart-btn" 
                      onClick={() => addToCart(product)}
                      aria-label={`Add ${product.title} to cart`}
                    >
                      Add <Plus size={16} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Keyboard Configurator / Customizer */}
      <section id="customizer" className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Interactive Workshop</span>
            <h2 className="section-title">Customize Your Keyboard</h2>
            <p className="section-desc">
              Tailor the ZADA Apex-Type Zero exactly to your taste. Choose case colors, keycap sets, and premium lighting upgrades.
            </p>
          </div>

          <div className="customizer-box">
            <div className="keyboard-preview-container">
              <div 
                className={`kb-case led-${ledPattern}`}
                style={{ backgroundColor: getCaseBackgroundColor() }}
              >
                <div className="kb-keycaps-grid">
                  {Array.from({ length: 60 }).map((_, index) => (
                    <div 
                      key={index} 
                      className="kb-key"
                      style={{ 
                        backgroundColor: getKeycapColor(index),
                        color: getKeycapTextColor(index)
                      }}
                      onClick={() => playSwitchSound('linear')}
                    />
                  ))}
                </div>
              </div>
              <span className="sound-hint">🖱️ Click on keys to test responsive lighting & custom switch acoustics.</span>
            </div>

            <div className="customizer-options">
              <div>
                <h4 className="customizer-section-title">Case Finish</h4>
                <div className="option-group">
                  <button 
                    className={`option-btn ${caseColor === 'black' ? 'active' : ''}`}
                    onClick={() => setCaseColor('black')}
                  >
                    Matte Black
                  </button>
                  <button 
                    className={`option-btn ${caseColor === 'gray' ? 'active' : ''}`}
                    onClick={() => setCaseColor('gray')}
                  >
                    Slate Gray (+$10)
                  </button>
                  <button 
                    className={`option-btn ${caseColor === 'navy' ? 'active' : ''}`}
                    onClick={() => setCaseColor('navy')}
                  >
                    Deep Navy (+$15)
                  </button>
                </div>
              </div>

              <div>
                <h4 className="customizer-section-title">Keycaps Combo</h4>
                <div className="option-group">
                  <button 
                    className={`option-btn ${keycapSet === 'black' ? 'active' : ''}`}
                    onClick={() => setKeycapSet('black')}
                  >
                    Stealth Black
                  </button>
                  <button 
                    className={`option-btn ${keycapSet === 'cyan' ? 'active' : ''}`}
                    onClick={() => setKeycapSet('cyan')}
                  >
                    Neon Cyan (+$10)
                  </button>
                  <button 
                    className={`option-btn ${keycapSet === 'white' ? 'active' : ''}`}
                    onClick={() => setKeycapSet('white')}
                  >
                    Arctic White (+$5)
                  </button>
                </div>
              </div>

              <div>
                <h4 className="customizer-section-title">RGB Light Profile</h4>
                <div className="option-group">
                  <button 
                    className={`option-btn ${ledPattern === 'none' ? 'active' : ''}`}
                    onClick={() => setLedPattern('none')}
                  >
                    No LED
                  </button>
                  <button 
                    className={`option-btn ${ledPattern === 'static' ? 'active' : ''}`}
                    onClick={() => setLedPattern('static')}
                  >
                    Static Cyan
                  </button>
                  <button 
                    className={`option-btn ${ledPattern === 'breath' ? 'active' : ''}`}
                    onClick={() => setLedPattern('breath')}
                  >
                    Breathe (+$5)
                  </button>
                  <button 
                    className={`option-btn ${ledPattern === 'wave' ? 'active' : ''}`}
                    onClick={() => setLedPattern('wave')}
                  >
                    Rainbow Wave (+$10)
                  </button>
                </div>
              </div>

              <div className="customizer-price-row">
                <span className="customizer-price-label">Estimated Total:</span>
                <span className="customizer-price">${getCustomizerPrice()}</span>
              </div>

              <button className="hero-btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={handleCustomizerAddToCart}>
                Add Customized Build <Plus size={18} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Switch Acoustics sound tester */}
      <section id="sound-tester" className="section section-bg-dark">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Acoustics Lab</span>
            <h2 className="section-title">Virtual Switch Sound Test</h2>
            <p className="section-desc">
              Listen to the carefully engineered acoustic profiles of different switches using our real-time browser audio synthesizer.
            </p>
          </div>

          <div className="sound-tester-container">
            <div className="sound-grid">
              <button 
                className={`sound-btn ${activeSound === 'linear' ? 'active' : ''}`}
                onClick={() => playSwitchSound('linear')}
              >
                <div className="sound-icon-box">
                  <Volume2 size={24} />
                </div>
                <span className="sound-title">Linear (Silent Clack)</span>
                <p className="sound-desc">Smooth, consistent keystrokes. Sound is deep and muffled for standard stealth typing profiles.</p>
              </button>

              <button 
                className={`sound-btn ${activeSound === 'tactile' ? 'active' : ''}`}
                onClick={() => playSwitchSound('tactile')}
              >
                <div className="sound-icon-box">
                  <Volume2 size={24} />
                </div>
                <span className="sound-title">Tactile (Pebble Pop)</span>
                <p className="sound-desc">A satisfying physical bump on feedback actuation, resulting in a crisp clacking clack.</p>
              </button>

              <button 
                className={`sound-btn ${activeSound === 'clicky' ? 'active' : ''}`}
                onClick={() => playSwitchSound('clicky')}
              >
                <div className="sound-icon-box">
                  <Volume2 size={24} />
                </div>
                <span className="sound-title">Clicky (Metallic Snap)</span>
                <p className="sound-desc">Sharp metallic snap triggers immediately at actuation point. Loud, bright, and tactile.</p>
              </button>
            </div>
            <p className="sound-hint">🔊 Make sure your volume is turned up! Synthesis is generated live using the Web Audio API.</p>
          </div>
        </div>
      </section>

      {/* Specs Comparison Section */}
      <section id="specs" className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Pure Data</span>
            <h2 className="section-title">Why Magnetic Switches?</h2>
            <p className="section-desc">
              See how the Hall Effect technology compares to standard mechanical and optical gaming keyboards on the market.
            </p>
          </div>

          <div className="table-container">
            <table className="specs-table">
              <thead>
                <tr>
                  <th>Feature</th>
                  <th>ZADA Magnetic (Hall Effect)</th>
                  <th>Optical Keyboards</th>
                  <th>Traditional Mechanical</th>
                </tr>
              </thead>
              <tbody>
                <tr className="highlight">
                  <td>Actuation Precision</td>
                  <td><span className="badge-green">Fully Adjustable (0.1 - 4.0mm)</span></td>
                  <td>Fixed (1.0 - 1.5mm)</td>
                  <td>Fixed (1.5 - 2.0mm)</td>
                </tr>
                <tr className="highlight">
                  <td>Input Latency</td>
                  <td><span className="badge-green">0.1ms</span></td>
                  <td>1.0ms</td>
                  <td>5.0ms - 10.0ms</td>
                </tr>
                <tr>
                  <td>Rapid Trigger Function</td>
                  <td><span className="badge-green">Yes (Dynamic reset)</span></td>
                  <td>No</td>
                  <td>No</td>
                </tr>
                <tr>
                  <td>Switch Lifespan</td>
                  <td><span className="badge-green">150 Million Keystrokes</span></td>
                  <td>100 Million Keystrokes</td>
                  <td>50 Million Keystrokes</td>
                </tr>
                <tr>
                  <td>Contact Type</td>
                  <td><span className="badge-green">Magnetic Sensor (Frictionless)</span></td>
                  <td>Light Beam (Infrared)</td>
                  <td>Metallic Crosspoint (Friction-based)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Customer Testimonials */}
      <section className="section section-bg-dark">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Endorsements</span>
            <h2 className="section-title">Trusted by Esports Pros</h2>
            <p className="section-desc">
              Here is what esports athletes, technology programmers, and hardware reviewers say about their ZADA Gear setups.
            </p>
          </div>

          <div className="reviews-grid">
            <div className="review-card">
              <div className="rating-box">
                {Array.from({ length: 5 }).map((_, i) => <Star key={i} size={16} fill="#fbbf24" />)}
              </div>
              <p className="review-text">
                "The Apex-Type Zero is a absolute game changer. The ability to set the actuation to 0.1mm for Valorant makes counter-strafing feel instantaneous."
              </p>
              <div className="user-box">
                <div className="user-avatar">SL</div>
                <div className="user-details">
                  <span className="user-name">Sorn "Lethal" V.</span>
                  <span className="user-title">Valorant Professional Player</span>
                </div>
              </div>
            </div>

            <div className="review-card">
              <div className="rating-box">
                {Array.from({ length: 5 }).map((_, i) => <Star key={i} size={16} fill="#fbbf24" />)}
              </div>
              <p className="review-text">
                "I was skeptical of web audio tests, but typing on this keyboard is pure bliss. Customizing colors and switches online was a brilliant experience."
              </p>
              <div className="user-box">
                <div className="user-avatar">MN</div>
                <div className="user-details">
                  <span className="user-name">Minny N.</span>
                  <span className="user-title">Senior Frontend Architect</span>
                </div>
              </div>
            </div>

            <div className="review-card">
              <div className="rating-box">
                {Array.from({ length: 5 }).map((_, i) => <Star key={i} size={16} fill="#fbbf24" />)}
              </div>
              <p className="review-text">
                "ZADA has officially set the standard for modern e-commerce. A flawless purchasing flow, gorgeous dark aesthetics, and top-tier accessories."
              </p>
              <div className="user-box">
                <div className="user-avatar">TK</div>
                <div className="user-details">
                  <span className="user-name">Tawankorn K.</span>
                  <span className="user-title">Tech Hardware Reviewer</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter Signup */}
      <section className="section">
        <div className="container" style={{ maxWidth: '800px', textAlign: 'center' }}>
          <div className="section-header" style={{ marginBottom: '30px' }}>
            <span className="section-tag">Stay Updated</span>
            <h2 className="section-title">Join the Cyber Drop</h2>
            <p className="section-desc">
              Subscribe to get notified about inventory restocks, exclusive keycap drops, and early-bird discounts.
            </p>
          </div>

          <div className="newsletter-box">
            {subscribed ? (
              <div className="hero-tag" style={{ margin: '0 auto', fontSize: '15px', padding: '10px 20px' }}>
                <Check size={16} style={{ color: 'var(--accent-cyan)' }} /> Welcome to the network. We'll be in touch.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="newsletter-form">
                <input 
                  type="email" 
                  className="newsletter-input" 
                  placeholder="Enter your email address" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required 
                />
                <button type="submit" className="newsletter-btn">
                  Subscribe
                </button>
              </form>
            )}
            <p className="newsletter-desc" style={{ fontSize: '12px' }}>
              We respect your privacy. Unsubscribe at any time.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}

// 2. Market Page component
const MarketPage: React.FC = () => {
  const navigate = useNavigate()
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [sortOrder, setSortOrder] = useState<string>('newest')

  // Categories list for left-side tabbed menu
  const categories = [
    { key: 'All', label: 'All Products' },
    { key: 'Keyboard', label: 'Keyboards' },
    { key: 'Mouse', label: 'Mice & Inputs' },
    { key: 'Audio', label: 'Audio Setups' },
    { key: 'Monitor', label: 'High-res Monitors' },
    { key: 'Components', label: 'PC Components' },
    { key: 'Accessories', label: 'Accessories' }
  ]

  // Get item counts per category for UI badges
  const getCategoryCount = (catKey: string) => {
    if (catKey === 'All') return marketProducts.length
    return marketProducts.filter(p => p.category === catKey).length
  }

  // Helper function to dynamically map release dates based on ID index
  const getProductReleaseDate = (product: Product) => {
    if (product.id.includes('-1')) return new Date('2026-06-10').getTime()
    if (product.id.includes('-2')) return new Date('2026-05-15').getTime()
    if (product.id.includes('-3')) return new Date('2026-04-20').getTime()
    if (product.id.includes('-4')) return new Date('2026-03-05').getTime()
    if (product.id.includes('-5')) return new Date('2026-02-12').getTime()
    return new Date('2026-01-01').getTime()
  }

  // Filter products
  const filteredProducts = marketProducts.filter(p => 
    selectedCategory === 'All' ? true : p.category === selectedCategory
  )

  // Sort products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortOrder === 'price-asc') {
      return a.price - b.price
    }
    if (sortOrder === 'price-desc') {
      return b.price - a.price
    }
    if (sortOrder === 'newest') {
      return getProductReleaseDate(b) - getProductReleaseDate(a)
    }
    if (sortOrder === 'older') {
      return getProductReleaseDate(a) - getProductReleaseDate(b)
    }
    return 0
  })

  return (
    <>
      {/* Header of Market Page: Brand Cover Grid 10x10 without margin gap */}
      <div className="brand-cover-grid">
        {Array.from({ length: 100 }).map((_, index) => {
          const row = Math.floor(index / 10) + 1
          const col = (index % 10) + 1
          
          if (col >= 3 && col <= 8 && row >= 3 && row <= 8) {
            return null
          }
          
          let cellClass = "cover-cell"
          let content = ""
          
          if (index === 0) { cellClass += " glow blink-1"; content = "+" }
          else if (index === 9) { cellClass += " glow blink-2"; content = "01" }
          else if (index === 90) { cellClass += " glow blink-3"; content = "SYS" }
          else if (index === 99) { cellClass += " glow blink-1"; content = "x_x" }
          else if (index % 13 === 0) { cellClass += " pattern-diag" }
          else if (index % 7 === 0) { cellClass += " blue-glow" }
          
          if (index === 15) content = "8000Hz"
          if (index === 21) content = "RUNNING"
          if (index === 78) content = "ACT:0.1"
          if (index === 89) content = "Z-0"
          
          return (
            <div key={index} className={cellClass}>
              <span className="cover-cell-inner">{content}</span>
            </div>
          )
        })}
        
        <div className="cover-span-logo">
          <span className="product-cat" style={{ letterSpacing: '4px' }}>EST. 2026 // ESTABLISHMENT</span>
          <h1 className="cover-brand-title">ZADA // MARKET</h1>
          <p className="cover-brand-subtitle">Elite IT & Cybernetic Hardware Supply</p>
          <div className="hero-tag" style={{ marginTop: '10px', fontSize: '10px' }}>
            ONLINE CATALOGUE // STATUS: OPERATIONAL
          </div>
        </div>
      </div>

      {/* Market Grid Section with Sidebar layout */}
      <section id="market" className="market-section">
        <div className="container">
          
          {/* Top Title & Search / Filter Controls */}
          <div className="market-title-row">
            <div>
              <h2 className="section-title" style={{ fontSize: '28px' }}>Hardware Inventory</h2>
              <p className="section-desc">Showing {sortedProducts.length} items in category: {selectedCategory}</p>
            </div>
            
            {/* Sorting Filter Selector */}
            <div className="market-filter-actions">
              <label className="form-input-label" style={{ margin: 0, whiteSpace: 'nowrap' }}>Sort By:</label>
              <select 
                value={sortOrder} 
                onChange={(e) => setSortOrder(e.target.value)}
                className="market-sort-select"
              >
                <option value="newest">Release: Newest First</option>
                <option value="older">Release: Older First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Main 2-column sidebar layout */}
          <div className="market-layout-grid">
            
            {/* Left Sidebar Category Tabs */}
            <aside className="market-sidebar">
              <h3 className="market-sidebar-title">Categories</h3>
              <nav className="category-nav">
                {categories.map((cat) => (
                  <button
                    key={cat.key}
                    type="button"
                    className={`category-nav-btn ${selectedCategory === cat.key ? 'active' : ''}`}
                    onClick={() => setSelectedCategory(cat.key)}
                  >
                    <span>{cat.label}</span>
                    <span className="category-badge-count">{getCategoryCount(cat.key)}</span>
                  </button>
                ))}
              </nav>
            </aside>

            {/* Right Side Product Grid */}
            <div>
              {sortedProducts.length === 0 ? (
                <div className="empty-orders-state" style={{ margin: '0 auto', maxWidth: '100%' }}>
                  <Package size={48} style={{ color: 'var(--text-gray)', marginBottom: '15px' }} />
                  <h3>No items found</h3>
                  <p style={{ color: 'var(--text-gray)', marginTop: '8px' }}>
                    No products exist in this category matching current filter states.
                  </p>
                </div>
              ) : (
                <div className="market-grid">
                  {sortedProducts.map((product) => (
                    <div 
                      className="market-card" 
                      key={product.id}
                      onClick={() => {
                        navigate(`/product/${product.id}`)
                        window.scrollTo({ top: 0, behavior: 'smooth' })
                      }}
                    >
                      <div className="market-card-img-box">
                        <img src={product.image} alt={product.title} className="market-card-img" />
                        <span className={`product-badge ${(product.buyingRate || 0) >= 95 ? 'special' : ''}`}>
                          {(product.buyingRate || 0) >= 95 ? 'POPULAR' : product.category}
                        </span>
                      </div>
                      <div className="market-card-info">
                        <div className="market-card-header">
                          <span className="market-card-cat">{product.category}</span>
                          <h3 className="market-card-title">{product.title}</h3>
                          <p className="market-card-desc">{product.desc}</p>
                        </div>
                        <div className="market-card-footer">
                          <span className="market-card-price">${product.price.toFixed(2)}</span>
                          <span className={`buying-rate-badge ${(product.buyingRate || 0) >= 95 ? 'popular' : ''}`}>
                            ⚡ {product.buyingRate}% Buying Rate
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

        </div>
      </section>
    </>
  )
}

// 3. Product Preview Page component
interface ProductPreviewPageProps {
  addToCart: (product: Product, qty: number) => void
}

const ProductPreviewPage: React.FC<ProductPreviewPageProps> = ({ addToCart }) => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  
  const [previewQty, setPreviewQty] = useState(1)
  const [previewTab, setPreviewTab] = useState<'2d' | '3d'>('2d')

  // Find targeted product details from router ID param
  const product = marketProducts.find(item => item.id === id) || heroProduct

  // Reset tab and quantity when loading another product preview
  useEffect(() => {
    setPreviewQty(1)
    setPreviewTab('2d')
  }, [id])

  return (
    <section className="preview-section">
      <div className="container">
        <button className="back-to-market-btn" onClick={() => navigate('/market')}>
          ← Back to Market Inventory
        </button>

        <div className="preview-grid">
          <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
            <div className="preview-tabs">
              <button 
                className={`preview-tab-btn ${previewTab === '2d' ? 'active' : ''}`}
                onClick={() => setPreviewTab('2d')}
              >
                2D PHOTOGRAPHY
              </button>
              <button 
                className={`preview-tab-btn ${previewTab === '3d' ? 'active' : ''}`}
                onClick={() => setPreviewTab('3d')}
              >
                3D HOLOGRAM PREVIEW
              </button>
            </div>
            
            {previewTab === '2d' ? (
              <div className="preview-media-box">
                <img src={product.image} alt={product.title} className="preview-image" />
              </div>
            ) : (
              <ThreeDViewer category={product.category} productTitle={product.title} />
            )}
          </div>

          <div className="preview-details">
            <div className="preview-header">
              <span className="preview-cat">{product.category}</span>
              <h2 className="preview-title">{product.title}</h2>
              <div className="preview-price-row">
                <span className="preview-price">${product.price.toFixed(2)}</span>
                <span className="preview-stock-badge">IN STOCK - SHIPS TODAY</span>
              </div>
            </div>

            <p className="preview-desc">{product.desc} Engineered from the ground up for maximum reliability and peak performance under high pressure setups.</p>

            <div className="preview-rate-box">
              <div className="preview-rate-header">
                <span className="preview-rate-title">Customer Popularity</span>
                <span className="preview-rate-val">{product.buyingRate}% Buying Rate</span>
              </div>
              <div className="preview-rate-bar-bg">
                <div 
                  className="preview-rate-bar-fill" 
                  style={{ width: `${product.buyingRate}%` }}
                ></div>
              </div>
              <p className="preview-rate-desc">
                Based on checkout ratios and 90-day post-purchase feedback metrics. This item ranks in the top tier of its category.
              </p>
            </div>

            <div className="preview-specs-box">
              <h4 className="preview-specs-title">Hardware Specifications</h4>
              <ul className="preview-specs-list">
                {getProductSpecs(product).map((spec, i) => (
                  <li className="preview-spec-li" key={i}>
                    <span>{spec.name}</span>
                    <strong>{spec.value}</strong>
                  </li>
                ))}
              </ul>
            </div>

            <div className="preview-actions">
              <div className="preview-qty-box">
                <button 
                  className="preview-qty-btn" 
                  onClick={() => setPreviewQty(q => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>
                <span className="preview-qty-val">{previewQty}</span>
                <button 
                  className="preview-qty-btn" 
                  onClick={() => setPreviewQty(q => q + 1)}
                  aria-label="Increase quantity"
                >
                  <Plus size={14} />
                </button>
              </div>

              <button 
                className="hero-btn-primary" 
                onClick={() => addToCart(product, previewQty)}
                style={{ flexGrow: 1, justifyContent: 'center', padding: '14px 28px' }}
              >
                Add to Shopping Cart <ShoppingCart size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Related Products */}
        <div className="related-section">
          <h3 className="section-title" style={{ fontSize: '24px', marginBottom: '20px' }}>Related Gear</h3>
          <div className="related-grid">
            {getRelatedProducts(product).map((item) => (
              <div 
                className="market-card" 
                style={{ height: '350px' }}
                key={item.id}
                onClick={() => {
                  navigate(`/product/${item.id}`)
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
              >
                <div className="market-card-img-box" style={{ height: '140px' }}>
                  <img src={item.image} alt={item.title} className="market-card-img" />
                </div>
                <div className="market-card-info" style={{ padding: '14px' }}>
                  <div className="market-card-header">
                    <span className="market-card-cat" style={{ fontSize: '9px' }}>{item.category}</span>
                    <h4 className="market-card-title" style={{ fontSize: '15px', height: '36px' }}>{item.title}</h4>
                  </div>
                  <div className="market-card-footer">
                    <span className="market-card-price" style={{ fontSize: '15px' }}>${item.price.toFixed(2)}</span>
                    <span className="buying-rate-badge" style={{ fontSize: '9px' }}>
                      ⚡ {item.buyingRate}%
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

// 4. Cart & Pre-Order and Payment Page
interface CartPageProps {
  cart: CartItem[]
  removeFromCart: (productId: string) => void
  updateQuantity: (productId: string, delta: number) => void
  addToCart: (product: Product, qty?: number) => void
  cartTotal: number
  clearCart: () => void
  showToast: (msg: string) => void
  addOrder: (order: OrderHistoryItem) => void
  userProfile: any
}

const CartPage: React.FC<CartPageProps> = ({ 
  cart, 
  removeFromCart, 
  updateQuantity, 
  addToCart,
  cartTotal,
  clearCart,
  showToast,
  addOrder,
  userProfile
}) => {
  const navigate = useNavigate()
  const cartCount = cart.reduce((count, item) => count + item.quantity, 0)
  
  // Form Inputs
  const [formData, setFormData] = useState({
    name: userProfile.name,
    email: userProfile.email,
    address: userProfile.address,
    zip: userProfile.zip,
    phone: userProfile.phone
  })
  
  // Card Inputs
  const [cardData, setCardData] = useState({
    number: userProfile.cardNumber,
    name: userProfile.cardName,
    expiry: userProfile.cardExpiry,
    cvv: userProfile.cardCvv
  })

  // Sync inputs with user settings updates
  useEffect(() => {
    setFormData({
      name: userProfile.name,
      email: userProfile.email,
      address: userProfile.address,
      zip: userProfile.zip,
      phone: userProfile.phone
    })
    setCardData({
      number: userProfile.cardNumber,
      name: userProfile.cardName,
      expiry: userProfile.cardExpiry,
      cvv: userProfile.cardCvv
    })
  }, [userProfile])

  // E-Wallet Input
  const [walletPhone, setWalletPhone] = useState('')
  const [selectedWallet, setSelectedWallet] = useState<'truemoney' | 'paypal' | 'linepay'>('truemoney')

  // Payment Selection: 'bank' | 'card' | 'wallet' | 'btc'
  const [paymentMethod, setPaymentMethod] = useState<'bank' | 'card' | 'wallet' | 'btc'>('bank')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStep, setSubmitStep] = useState('')

  // Special Offers Calculations
  // Offer 1: Cyber Bundle: Apex-Type Zero (Keyboard) and Aerolight X (Mouse)
  const hasKeyboard = cart.some(item => item.product.id.includes('apex-zero'))
  const hasMouse = cart.some(item => item.product.id.includes('aerolight-x'))
  const isBundleActive = hasKeyboard && hasMouse
  const bundleDiscount = isBundleActive ? 20.00 : 0.00

  // Offer 2: Spent over $250 gets free coiled cable
  const freeCableSpentRequirement = 250
  const progressToFreeCable = Math.min(100, (cartTotal / freeCableSpentRequirement) * 100)
  const unlockedFreeCable = cartTotal >= freeCableSpentRequirement

  // Offer 3: Volume Discount: 10% off on orders over $500
  const volumeDiscountRequirement = 500
  const unlockedVolumeDiscount = cartTotal > volumeDiscountRequirement
  const volumeDiscount = unlockedVolumeDiscount ? (cartTotal - bundleDiscount) * 0.10 : 0.00

  const totalDiscount = bundleDiscount + volumeDiscount
  const finalTotal = Math.max(0, cartTotal - totalDiscount)

  // QR Scan code animation trigger
  const [qrChecked, setQrChecked] = useState(false)
  useEffect(() => {
    if (paymentMethod === 'bank') {
      setQrChecked(false)
      const timer = setTimeout(() => setQrChecked(true), 4000)
      return () => clearTimeout(timer)
    }
  }, [paymentMethod])

  // BTC address copy handler
  const handleCopyBtc = () => {
    navigator.clipboard.writeText('bc1qzada2026gearcybernetichalleffectkeyboardsxxxx')
    showToast("Bitcoin wallet address copied!")
  }

  // Handle forms submit
  const handleOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (cart.length === 0) return
    
    setIsSubmitting(true)
    setSubmitStep("Verifying shipping address...")

    setTimeout(() => {
      setSubmitStep("Connecting with payment gateway...")
      
      setTimeout(() => {
        setSubmitStep("Authorizing transaction funds...")
        
        setTimeout(() => {
          // Redirect to order success page
          const orderId = `#ZADA-26-${Math.floor(100000 + Math.random() * 900000)}`
          const itemsPurchased = cart.map(item => ({
            title: item.product.title,
            price: item.product.price,
            quantity: item.quantity,
            image: item.product.image
          }))

          // Add free cable if unlocked
          if (unlockedFreeCable) {
            itemsPurchased.push({
              title: "ZADA Custom Coiled Aviator Cable (Cyan) - FREE GIFT",
              price: 0,
              quantity: 1,
              image: '/hero_keyboard.png'
            })
          }

          const paymentMethodText = 
            paymentMethod === 'bank' ? 'Mobile Banking QR' :
            paymentMethod === 'card' ? `Credit Card (*${cardData.number.slice(-4) || '9012'})` :
            paymentMethod === 'wallet' ? `E-Wallet (${selectedWallet.toUpperCase()})` :
            'Bitcoin Crypto'

          addOrder({
            orderId,
            date: new Date().toISOString().replace('T', ' ').substring(0, 16),
            items: itemsPurchased,
            name: formData.name || 'Earth Tech',
            address: `${formData.address}, Zip ${formData.zip}`,
            paymentMethod: paymentMethodText,
            total: finalTotal,
            status: 'delivering',
            trackingStep: 1,
            trackingNumber: `ZE-${Math.floor(100000 + Math.random() * 900000)}-TH`
          })

          navigate('/order-success', {
            state: {
              orderId,
              name: formData.name || 'Earth Tech',
              address: `${formData.address}, Zip ${formData.zip}`,
              paymentMethod: paymentMethodText,
              total: finalTotal,
              items: itemsPurchased
            }
          })
          
          clearCart()
          setIsSubmitting(false)
        }, 1500)
      }, 1500)
    }, 1200)
  }

  // Add missing bundle parts if clicked
  const applyBundle = () => {
    if (!hasKeyboard) {
      addToCart(heroProduct)
    }
    if (!hasMouse) {
      const mouseProduct = marketProducts.find(item => item.id === 'mse-1')
      if (mouseProduct) addToCart(mouseProduct)
    }
    showToast("Cyber Bundle components added to cart!")
  }

  // Card formatting helpers
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '')
    value = value.substring(0, 16)
    const formatted = value.replace(/(\d{4})(?=\d)/g, '$1 ')
    setCardData(prev => ({ ...prev, number: formatted }))
  }

  const getCardType = () => {
    if (cardData.number.startsWith('4')) return 'visa'
    if (cardData.number.startsWith('5')) return 'mastercard'
    return 'generic'
  }

  return (
    <section className="cart-page-section">
      {isSubmitting && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(3,7,18,0.95)',
            zIndex: 9999,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '20px'
          }}
        >
          <div className="success-icon-ring" style={{ width: '60px', height: '60px' }}>
            <Cpu size={30} />
          </div>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '18px', color: 'var(--accent-cyan)' }}>
            {submitStep}
          </span>
          <p style={{ fontSize: '13px', color: 'var(--text-gray)' }}>Please do not close this window or refresh the page.</p>
        </div>
      )}

      <div className="container">
        <h2 className="section-title" style={{ fontSize: '32px', marginBottom: '40px' }}>
          Cart & Pre-Order Checkout
        </h2>

        <div className="cart-page-grid">
          {/* Left Column: Cart Items & Special Offers */}
          <div className="cart-list-box">
            
            {/* Special Offers Banner */}
            <div className="special-offers-box">
              <span className="offers-title">
                <Gift size={20} /> ZADA SPECIAL OFFERS
              </span>

              {/* Offer 1: Cyber Bundle */}
              <div className="offer-item">
                <div className="offer-info">
                  <div className="offer-badge">BUNDLE VALUE</div>
                  <span className="offer-name">Cyber Setup Bundle</span>
                  <p className="offer-desc">
                    Combine the **Apex-Type Zero** keyboard and the **Aerolight X** mouse to save **$20.00** instantly on checkout.
                  </p>
                </div>
                {isBundleActive ? (
                  <span className="offer-btn applied">
                    <Check size={14} /> Bundle Applied (-$20)
                  </span>
                ) : (
                  <button className="offer-btn" onClick={applyBundle}>
                    Unlock Bundle
                  </button>
                )}
              </div>

              {/* Offer 2: Free Coiled Cable Progress */}
              <div className="offer-item" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className="offer-info">
                    <div className="offer-badge" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>FREE GIFT</div>
                    <span className="offer-name">Custom Coiled Cable Gift</span>
                    <p className="offer-desc">Spend $250.00 or more to get a custom coiled aviator cable (Cyan version) absolutely free!</p>
                  </div>
                  {unlockedFreeCable ? (
                    <span className="offer-btn applied" style={{ borderColor: '#10b981', color: '#10b981' }}>
                      <Check size={14} /> Unlocked
                    </span>
                  ) : (
                    <span className="offer-btn" style={{ cursor: 'default', border: '1px solid var(--border-color)', color: 'var(--text-gray)' }}>
                      Spend $250
                    </span>
                  )}
                </div>
                <div className="offer-progress-bar-bg">
                  <div 
                    className="offer-progress-bar-fill" 
                    style={{ 
                      width: `${progressToFreeCable}%`,
                      background: unlockedFreeCable ? '#10b981' : '#f59e0b' 
                    }}
                  ></div>
                </div>
                {!unlockedFreeCable && (
                  <span style={{ fontSize: '11px', color: 'var(--text-gray)', marginTop: '4px', textAlign: 'right' }}>
                    Add ${(250 - cartTotal).toFixed(2)} more to unlock!
                  </span>
                )}
              </div>

              {/* Offer 3: Volume 10% Discount */}
              {cartTotal > 0 && (
                <div style={{ fontSize: '12px', color: 'var(--text-gray)', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px' }}>
                  {unlockedVolumeDiscount ? (
                    <span style={{ color: '#10b981', fontWeight: 600 }}>🎉 10% Volume Discount Unlocked! Orders above $500 save an extra 10%.</span>
                  ) : (
                    <span>💡 Tip: Orders above $500 automatically receive an additional 10% off the total sum.</span>
                  )}
                </div>
              )}
            </div>

            {/* Cart Items List */}
            <div className="payment-detail-form" style={{ background: 'var(--bg-navy-card)', gap: '15px' }}>
              <span className="checkout-section-title" style={{ marginBottom: 0 }}>
                Selected Hardware ({cartCount})
              </span>
              
              {cart.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-gray)' }}>
                  <ShoppingBag size={36} style={{ marginBottom: '10px', color: 'rgba(255,255,255,0.1)' }} />
                  <p>Your shopping cart is currently empty.</p>
                  <Link to="/market" className="cta-btn" style={{ display: 'inline-flex', marginTop: '15px', padding: '8px 20px' }}>
                    Browse Market Inventory
                  </Link>
                </div>
              ) : (
                cart.map((item) => (
                  <div className="cart-item" style={{ background: 'var(--bg-dark)' }} key={item.product.id}>
                    <div className="cart-item-img-box">
                      <img src={item.product.image} alt={item.product.title} className="cart-item-img" />
                    </div>
                    <div className="cart-item-details">
                      <h4 className="cart-item-title" style={{ fontSize: '14px' }}>{item.product.title}</h4>
                      <span className="cart-item-price">${(item.product.price * item.quantity).toFixed(2)}</span>
                      <div className="cart-item-quantity">
                        <button className="quantity-btn" onClick={() => updateQuantity(item.product.id, -1)}>
                          <Minus size={10} />
                        </button>
                        <span className="quantity-val" style={{ fontSize: '12px' }}>{item.quantity}</span>
                        <button className="quantity-btn" onClick={() => updateQuantity(item.product.id, 1)}>
                          <Plus size={10} />
                        </button>
                      </div>
                    </div>
                    <button className="remove-item-btn" onClick={() => removeFromCart(item.product.id)}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right Column: Checkout & Payment Section */}
          <form onSubmit={handleOrderSubmit} className="checkout-box">
            
            {/* Delivery Info */}
            <div>
              <h3 className="checkout-section-title">1. Shipping Details</h3>
              <div className="form-grid">
                <div className="form-group-full">
                  <label className="form-input-label">Full Name</label>
                  <input 
                    type="text" 
                    className="form-input-field" 
                    placeholder="Earth Techsawat" 
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <label className="form-input-label">Email Address</label>
                  <input 
                    type="email" 
                    className="form-input-field" 
                    placeholder="earth@zada-gear.com" 
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <label className="form-input-label">Phone Number</label>
                  <input 
                    type="tel" 
                    className="form-input-field" 
                    placeholder="081-234-5678" 
                    value={formData.phone}
                    onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group-full">
                  <label className="form-input-label">Delivery Address</label>
                  <input 
                    type="text" 
                    className="form-input-field" 
                    placeholder="123 Cyber Street, Pathum Wan" 
                    value={formData.address}
                    onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group-full">
                  <label className="form-input-label">Postal / Zip Code</label>
                  <input 
                    type="text" 
                    className="form-input-field" 
                    placeholder="10330" 
                    value={formData.zip}
                    onChange={(e) => setFormData(prev => ({ ...prev, zip: e.target.value }))}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div>
              <h3 className="checkout-section-title">2. Payment Method</h3>
              
              <div className="payment-selector-grid">
                <button 
                  type="button" 
                  className={`payment-select-btn ${paymentMethod === 'bank' ? 'active' : ''}`}
                  onClick={() => setPaymentMethod('bank')}
                >
                  <QrCode size={20} /> Bank QR
                </button>
                
                <button 
                  type="button" 
                  className={`payment-select-btn ${paymentMethod === 'card' ? 'active' : ''}`}
                  onClick={() => setPaymentMethod('card')}
                >
                  <CreditCard size={20} /> Card
                </button>
                
                <button 
                  type="button" 
                  className={`payment-select-btn ${paymentMethod === 'wallet' ? 'active' : ''}`}
                  onClick={() => setPaymentMethod('wallet')}
                >
                  <ShoppingBag size={20} /> E-Wallet
                </button>
                
                <button 
                  type="button" 
                  className={`payment-select-btn ${paymentMethod === 'btc' ? 'active' : ''}`}
                  onClick={() => setPaymentMethod('btc')}
                >
                  <DollarSign size={20} /> Bitcoin
                </button>
              </div>

              {/* Dynamic Payment Details Panel */}
              <div className="payment-detail-form">
                
                {/* Mobile Banking QR */}
                {paymentMethod === 'bank' && (
                  <div className="qr-code-box">
                    <span className="offer-badge">MOBILE BANKING</span>
                    <div className="qr-canvas-mock">
                      <div className="qr-line-scan"></div>
                      {/* Simple CSS simulated QR block */}
                      <div style={{ width: '100%', height: '100%', border: '4px solid #000', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '4px', padding: '4px' }}>
                        <div style={{ background: '#000', gridColumn: '1/3', gridRow: '1/3' }}></div>
                        <div style={{ background: '#000' }}></div>
                        <div style={{ background: '#000' }}></div>
                        <div style={{ background: '#000' }}></div>
                        <div style={{ background: '#000', gridColumn: '3/5', gridRow: '3/5' }}></div>
                        <div style={{ background: '#000' }}></div>
                        <div style={{ background: '#000' }}></div>
                      </div>
                    </div>
                    <div>
                      <p style={{ fontSize: '13px', fontWeight: 600 }}>Scan with any mobile banking app</p>
                      <p style={{ fontSize: '11px', color: 'var(--text-gray)', marginTop: '4px' }}>
                        {qrChecked ? (
                          <span style={{ color: '#10b981', fontWeight: 600 }}>✓ Mobile QR active. Awaiting your banking confirmation scan.</span>
                        ) : (
                          "Generating secure transactional QR code token..."
                        )}
                      </p>
                    </div>
                  </div>
                )}

                {/* Credit/Debit Card Form with Interactive Graphic */}
                {paymentMethod === 'card' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    <div className="card-graphic-container">
                      <div className="credit-card-mockup">
                        <div className="card-top-row">
                          <div className="card-chip"></div>
                          <span className={`card-logo ${getCardType()}`}>
                            {getCardType() === 'visa' ? 'VISA' : getCardType() === 'mastercard' ? 'MasterCard' : 'ZADA'}
                          </span>
                        </div>
                        <div className="card-number-display">
                          {cardData.number || '•••• •••• •••• ••••'}
                        </div>
                        <div className="card-bottom-row">
                          <div className="card-holder-box">
                            <span className="card-label">Card Holder</span>
                            <span className="card-val">{cardData.name || 'EARTH TECHSAWAT'}</span>
                          </div>
                          <div className="card-holder-box" style={{ textAlign: 'right' }}>
                            <span className="card-label">Expires</span>
                            <span className="card-val" style={{ fontSize: '12px' }}>{cardData.expiry || 'MM/YY'}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="form-grid">
                      <div className="form-group-full">
                        <label className="form-input-label">Card Number</label>
                        <input 
                          type="text" 
                          className="form-input-field" 
                          placeholder="4532 9012 3456 7890" 
                          value={cardData.number}
                          onChange={handleCardNumberChange}
                          required={paymentMethod === 'card'}
                        />
                      </div>
                      <div className="form-group-full">
                        <label className="form-input-label">Cardholder Name</label>
                        <input 
                          type="text" 
                          className="form-input-field" 
                          placeholder="Earth Techsawat" 
                          value={cardData.name}
                          onChange={(e) => setCardData(prev => ({ ...prev, name: e.target.value.toUpperCase() }))}
                          required={paymentMethod === 'card'}
                        />
                      </div>
                      <div>
                        <label className="form-input-label">Expiry Date</label>
                        <input 
                          type="text" 
                          maxLength={5}
                          className="form-input-field" 
                          placeholder="MM/YY" 
                          value={cardData.expiry}
                          onChange={(e) => setCardData(prev => ({ ...prev, expiry: e.target.value }))}
                          required={paymentMethod === 'card'}
                        />
                      </div>
                      <div>
                        <label className="form-input-label">CVV / Security Code</label>
                        <input 
                          type="password" 
                          maxLength={3}
                          className="form-input-field" 
                          placeholder="•••" 
                          value={cardData.cvv}
                          onChange={(e) => setCardData(prev => ({ ...prev, cvv: e.target.value.replace(/\D/g, '') }))}
                          required={paymentMethod === 'card'}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* E-Wallet Forms */}
                {paymentMethod === 'wallet' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button 
                        type="button" 
                        className={`option-btn ${selectedWallet === 'truemoney' ? 'active' : ''}`}
                        onClick={() => setSelectedWallet('truemoney')}
                        style={{ fontSize: '11px', padding: '8px' }}
                      >
                        TrueMoney
                      </button>
                      <button 
                        type="button" 
                        className={`option-btn ${selectedWallet === 'paypal' ? 'active' : ''}`}
                        onClick={() => setSelectedWallet('paypal')}
                        style={{ fontSize: '11px', padding: '8px' }}
                      >
                        PayPal
                      </button>
                      <button 
                        type="button" 
                        className={`option-btn ${selectedWallet === 'linepay' ? 'active' : ''}`}
                        onClick={() => setSelectedWallet('linepay')}
                        style={{ fontSize: '11px', padding: '8px' }}
                      >
                        Rabbit LinePay
                      </button>
                    </div>

                    <div>
                      <label className="form-input-label">
                        {selectedWallet === 'paypal' ? 'PayPal Email Address' : 'Register Phone Number'}
                      </label>
                      <input 
                        type={selectedWallet === 'paypal' ? 'email' : 'tel'} 
                        className="form-input-field" 
                        placeholder={selectedWallet === 'paypal' ? 'earth@paypal.com' : '081-234-5678'} 
                        value={walletPhone}
                        onChange={(e) => setWalletPhone(e.target.value)}
                        required={paymentMethod === 'wallet'}
                      />
                    </div>
                  </div>
                )}

                {/* Bitcoin Crypto Checkout */}
                {paymentMethod === 'btc' && (
                  <div className="crypto-wallet-box">
                    <span className="offer-badge" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}>BITCOIN PROTOCOL</span>
                    <div className="qr-code-box">
                      <div className="qr-canvas-mock" style={{ width: '130px', height: '130px' }}>
                        <div style={{ width: '100%', height: '100%', border: '3px solid #f59e0b', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '3px', padding: '3px' }}>
                          <div style={{ background: '#f59e0b', gridColumn: '1/3', gridRow: '1/3' }}></div>
                          <div style={{ background: '#f59e0b' }}></div>
                          <div style={{ background: '#f59e0b', gridColumn: '3/5', gridRow: '3/5' }}></div>
                          <div style={{ background: '#f59e0b' }}></div>
                        </div>
                      </div>
                      <span style={{ fontSize: '13px', fontWeight: 700, color: '#f59e0b' }}>
                        Amount: {(finalTotal / 65000).toFixed(6)} BTC
                      </span>
                    </div>

                    <div>
                      <label className="form-input-label">ZADA Recipient Wallet Address</label>
                      <div className="wallet-address-row">
                        <span className="wallet-addr-text">bc1qzada2026gearcybernetichalleffectkeyboardsxxxx</span>
                        <button type="button" className="wallet-copy-btn" onClick={handleCopyBtc} title="Copy Address">
                          <Copy size={16} />
                        </button>
                      </div>
                    </div>
                    <span className="sound-hint" style={{ fontSize: '10px', textAlign: 'center', marginTop: '4px' }}>
                      Awaiting transaction confirmation on block memory chain...
                    </span>
                  </div>
                )}

              </div>
            </div>

            {/* Summary details */}
            <div className="cart-footer" style={{ background: 'transparent', padding: 0 }}>
              <span className="checkout-section-title" style={{ marginBottom: 0 }}>
                3. Order Summary
              </span>
              
              <div className="cart-summary-row" style={{ fontSize: '14px' }}>
                <span>Subtotal ({cartCount} items)</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>

              {isBundleActive && (
                <div className="cart-summary-row" style={{ fontSize: '14px', color: '#10b981' }}>
                  <span>Cyber Bundle Discount</span>
                  <span>-$20.00</span>
                </div>
              )}

              {unlockedVolumeDiscount && (
                <div className="cart-summary-row" style={{ fontSize: '14px', color: '#10b981' }}>
                  <span>10% Volume Discount</span>
                  <span>-${volumeDiscount.toFixed(2)}</span>
                </div>
              )}

              {unlockedFreeCable && (
                <div className="cart-summary-row" style={{ fontSize: '14px', color: '#10b981' }}>
                  <span>Promo Gift Cable</span>
                  <span>FREE</span>
                </div>
              )}

              <div className="cart-summary-row" style={{ fontSize: '14px' }}>
                <span>Shipping Fees</span>
                <span style={{ color: '#10b981', fontWeight: 600 }}>FREE SHIPPING</span>
              </div>

              <div className="cart-summary-row cart-summary-total" style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '15px' }}>
                <span>Grand Total</span>
                <span className="cart-summary-total-val">${finalTotal.toFixed(2)}</span>
              </div>
            </div>

            <button 
              type="submit" 
              className="checkout-btn" 
              style={{ width: '100%', padding: '16px' }}
              disabled={cart.length === 0}
            >
              Submit Order & Confirm Payment <ChevronRight size={18} />
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}

// 5. Order Success Confirmation Page
const OrderSuccessPage: React.FC = () => {
  const location = useLocation()
  const navigate = useNavigate()

  // Safeguard: Fallback to mock details if state was not passed (e.g. direct url access)
  const orderDetails = (location.state as any) || {
    orderId: '#ZADA-26-879412',
    name: 'Earth Techsawat',
    address: '123 Cyber Street, Pathum Wan, Zip 10330',
    paymentMethod: 'Mobile Banking QR',
    total: 259.98,
    items: [
      { title: 'ZADA Apex-Type Zero', price: 189.99, quantity: 1 },
      { title: 'ZADA Aerolight X', price: 89.99, quantity: 1 },
      { title: 'ZADA Custom Coiled Aviator Cable (Cyan) - FREE GIFT', price: 0, quantity: 1 }
    ]
  }

  // Print simulation
  const handlePrint = () => {
    window.print()
  }

  return (
    <section className="success-screen-section">
      <div className="success-container">
        <div className="success-icon-ring">
          <Check size={40} />
        </div>

        <div>
          <h2 className="cover-brand-title" style={{ fontSize: '32px', letterSpacing: '4px', background: 'linear-gradient(90deg, #10b981 30%, var(--accent-cyan) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            ORDER CONFIRMED
          </h2>
          <p style={{ color: 'var(--text-gray)', fontSize: '15px', marginTop: '8px' }}>
            Thank you, {orderDetails.name}! Your payment has been authorized, and your pre-order has entered the packaging queue.
          </p>
        </div>

        {/* Invoice Receipt Panel */}
        <div className="success-receipt-box">
          <div className="receipt-header-row">
            <span className="receipt-title">ZADA CO. INVOICE RECEIPT</span>
            <span className="receipt-order-id">{orderDetails.orderId}</span>
          </div>

          <div className="receipt-items-list">
            {orderDetails.items.map((item: any, i: number) => (
              <div className="receipt-item-row" key={i}>
                <span>{item.title} (x{item.quantity})</span>
                <span style={{ color: 'var(--text-white)' }}>
                  {item.price > 0 ? `$${(item.price * item.quantity).toFixed(2)}` : 'FREE'}
                </span>
              </div>
            ))}
          </div>

          <div className="receipt-detail-grid">
            <div>
              <span className="card-label">Shipping To</span>
              <strong>{orderDetails.address}</strong>
            </div>
            <div>
              <span className="card-label">Payment Method</span>
              <strong>{orderDetails.paymentMethod}</strong>
            </div>
            <div>
              <span className="card-label">Delivery Status</span>
              <strong style={{ color: 'var(--accent-cyan)' }}>Ships within 24 Hours</strong>
            </div>
            <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
              <span className="card-label">Grand Total Paid</span>
              <strong style={{ fontSize: '18px', color: 'var(--accent-cyan)' }}>
                ${orderDetails.total.toFixed(2)}
              </strong>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '15px', width: '100%' }}>
          <button 
            className="hero-btn-secondary" 
            style={{ flex: 1, justifyContent: 'center' }} 
            onClick={handlePrint}
          >
            Print Invoice
          </button>
          <button 
            className="hero-btn-primary" 
            style={{ flex: 1, justifyContent: 'center' }} 
            onClick={() => navigate('/market')}
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </section>
  )
}

// 6. Orders History Page component
interface OrdersHistoryPageProps {
  orders: OrderHistoryItem[]
  updateOrderStatus: (orderId: string, status: 'delivering' | 'received') => void
  addToCart: (product: Product, qty?: number) => void
  showToast: (msg: string) => void
}

const OrdersHistoryPage: React.FC<OrdersHistoryPageProps> = ({
  orders,
  updateOrderStatus,
  addToCart,
  showToast
}) => {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<'all' | 'delivering' | 'received'>('all')
  const [reviewOrderId, setReviewOrderId] = useState<string | null>(null)
  const [reviewText, setReviewText] = useState('')
  const [rating, setRating] = useState(5)

  // Filter orders based on active tab
  const filteredOrders = orders.filter(order => {
    if (activeTab === 'all') return true
    return order.status === activeTab
  })

  // Group status counts
  const deliveringCount = orders.filter(o => o.status === 'delivering').length
  const receivedCount = orders.filter(o => o.status === 'received').length

  const handleBuyAgain = (orderItems: any[]) => {
    orderItems.forEach(item => {
      const found = marketProducts.find(p => p.title === item.title) || 
                    (item.title.includes('Apex-Type Zero') ? heroProduct : null)
      
      if (found) {
        addToCart(found, item.quantity)
      } else {
        const mockProduct: Product = {
          id: `zada-custom-${item.title.toLowerCase().replace(/\s+/g, '-')}`,
          title: item.title,
          price: item.price,
          image: item.image || '/hero_keyboard.png',
          desc: "ZADA Custom Ordered Gear. Re-added from order history.",
          category: "Accessories"
        }
        addToCart(mockProduct, item.quantity)
      }
    })
    showToast("Re-added items from order history to your cart!")
    navigate('/cart')
  }

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text)
    showToast(`Order ID ${text} copied to clipboard!`)
  }

  const handleReviewSubmit = (e: React.FormEvent, orderId: string) => {
    e.preventDefault()
    showToast(`Thank you! Your ${rating}-star review for order ${orderId} has been submitted to ZADA Quality Lab.`)
    setReviewOrderId(null)
    setReviewText('')
    setRating(5)
  }

  const getTrackingStepInfo = (step: number) => {
    switch (step) {
      case 1:
        return {
          title: "Order Confirmed",
          desc: "ZADA Core registered pre-order. Transaction verified."
        }
      case 2:
        return {
          title: "Processing Gear",
          desc: "Customizing magnetic switches and keycap configurations."
        }
      case 3:
        return {
          title: "In Transit",
          desc: "Dispatched via ZADA Express. Left Sorting Center."
        }
      case 4:
      default:
        return {
          title: "Out for Delivery",
          desc: "Courier is approaching your geo-location coordinate."
        }
    }
  }

  return (
    <section className="orders-page-section">
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
          <div>
            <span className="preview-cat" style={{ letterSpacing: '2px' }}>Personal Hub // Terminal</span>
            <h2 className="section-title" style={{ fontSize: '32px', marginTop: '4px' }}>Your Orders</h2>
            <p className="section-desc" style={{ maxWidth: '500px' }}>Track active deliveries, review past hardware configurations, and manage warranty services.</p>
          </div>
          <div className="hero-tag" style={{ fontFamily: 'var(--font-mono)' }}>
            DATABASE CONNECTED // STATUS: ENCRYPTED
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="orders-tabs">
          <button 
            className={`orders-tab-btn ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => setActiveTab('all')}
          >
            All Orders ({orders.length})
          </button>
          <button 
            className={`orders-tab-btn ${activeTab === 'delivering' ? 'active' : ''}`}
            onClick={() => setActiveTab('delivering')}
          >
            <Truck size={14} style={{ marginRight: '6px' }} />
            Delivering ({deliveringCount})
          </button>
          <button 
            className={`orders-tab-btn ${activeTab === 'received' ? 'active' : ''}`}
            onClick={() => setActiveTab('received')}
          >
            <CheckCircle size={14} style={{ marginRight: '6px' }} />
            Received ({receivedCount})
          </button>
        </div>

        {/* Orders List */}
        {filteredOrders.length === 0 ? (
          <div className="empty-orders-state">
            <Package size={48} style={{ color: 'var(--text-gray)', marginBottom: '15px' }} />
            <h3>No orders found in this section</h3>
            <p style={{ color: 'var(--text-gray)', marginTop: '8px', fontSize: '14px' }}>
              You don't have any orders listed under "{activeTab.toUpperCase()}" status.
            </p>
            <button className="cta-btn" style={{ marginTop: '20px' }} onClick={() => navigate('/market')}>
              Browse Market Inventory
            </button>
          </div>
        ) : (
          <div className="orders-list">
            {filteredOrders.map((order) => {
              const currentStepInfo = getTrackingStepInfo(order.trackingStep)
              const trackingProgressPercent = ((order.trackingStep - 1) / 3) * 100

              return (
                <div className="order-history-card" key={order.orderId}>
                  {/* Card Header */}
                  <div className="order-card-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', flexWrap: 'wrap' }}>
                      <div 
                        className="order-id-copy" 
                        onClick={() => handleCopyText(order.orderId)}
                        title="Click to copy Order ID"
                      >
                        <strong>{order.orderId}</strong>
                        <Copy size={13} style={{ color: 'var(--text-gray)' }} />
                      </div>
                      <div className="order-header-meta">
                        <Calendar size={13} />
                        <span>{order.date}</span>
                      </div>
                      <div className="order-header-meta">
                        <CreditCard size={13} />
                        <span>{order.paymentMethod}</span>
                      </div>
                    </div>
                    <span className={`order-status-badge ${order.status}`}>
                      {order.status === 'delivering' ? (
                        <>
                          <Clock size={12} style={{ animation: 'spin 4s linear infinite' }} />
                          In Transit - Step {order.trackingStep}/4
                        </>
                      ) : (
                        <>
                          <Check size={12} />
                          Delivered & Verified
                        </>
                      )}
                    </span>
                  </div>

                  {/* Card Main: Split Grid Layout */}
                  <div className="order-split-grid">
                    {/* Left Panel: Ordered Items */}
                    <div className="order-left-panel">
                      <h4 className="checkout-section-title" style={{ fontSize: '13px', margin: 0, paddingBottom: '10px' }}>Ordered Items</h4>
                      <div className="order-items-list-container">
                        {order.items.map((item, idx) => (
                          <div className="order-item-row-display" key={idx}>
                            <div className="order-item-thumb-box">
                              <img src={item.image || '/hero_keyboard.png'} alt={item.title} className="order-item-thumb" />
                            </div>
                            <div className="order-item-row-details">
                              <span className="order-item-name">{item.title}</span>
                              <div className="order-item-pricing-qty">
                                <span className="order-item-qty">Qty: {item.quantity}</span>
                                <span className="order-item-price-unit">${item.price > 0 ? item.price.toFixed(2) : '0.00'} each</span>
                              </div>
                            </div>
                            <span className="order-item-row-subtotal">
                              {item.price > 0 ? `$${(item.price * item.quantity).toFixed(2)}` : 'FREE'}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="order-summary-footer">
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <span style={{ fontSize: '11px', color: 'var(--text-gray)' }}>Ship Address</span>
                          <span style={{ fontSize: '12px', color: 'var(--text-white)' }}>{order.address}</span>
                        </div>
                        <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', minWidth: '100px' }}>
                          <span style={{ fontSize: '11px', color: 'var(--text-gray)' }}>Total Paid</span>
                          <span style={{ fontSize: '20px', color: 'var(--accent-cyan)', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                            ${order.total.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right Panel: Tracking or Received Widget */}
                    <div className="order-right-panel">
                      {order.status === 'delivering' ? (
                        /* Section of Delivery Tracking */
                        <div className="delivery-tracking-widget">
                          <h4 className="checkout-section-title" style={{ fontSize: '13px', margin: 0 }}>
                            <Truck size={15} style={{ marginRight: '6px', color: 'var(--accent-cyan)' }} />
                            Live Delivery Tracking
                          </h4>

                          <div className="tracking-courier-info">
                            <div>
                              <span style={{ fontSize: '10px', color: 'var(--text-gray)', textTransform: 'uppercase' }}>Courier Network</span>
                              <strong style={{ display: 'block', fontSize: '13px' }}>ZADA Express Elite</strong>
                            </div>
                            <div>
                              <span style={{ fontSize: '10px', color: 'var(--text-gray)', textTransform: 'uppercase' }}>Waybill ID</span>
                              <strong style={{ display: 'block', fontSize: '13px', color: 'var(--accent-cyan)' }}>{order.trackingNumber}</strong>
                            </div>
                          </div>

                          {/* Horizontal Stepper */}
                          <div className="tracking-stepper">
                            <div className="stepper-progress-bg">
                              <div 
                                className="stepper-progress-fill" 
                                style={{ width: `${trackingProgressPercent}%` }}
                              ></div>
                            </div>

                            {/* Stepper Nodes */}
                            {[1, 2, 3, 4].map((stepNum) => {
                              const stepTitle = stepNum === 1 ? 'Placed' : stepNum === 2 ? 'Packed' : stepNum === 3 ? 'In Transit' : 'Delivered'
                              let nodeClass = "stepper-node"
                              if (order.trackingStep === stepNum) nodeClass += " active"
                              else if (order.trackingStep > stepNum) nodeClass += " completed"

                              return (
                                <div className={nodeClass} key={stepNum}>
                                  <div className="stepper-circle">
                                    {stepNum < order.trackingStep ? <Check size={14} /> : stepNum}
                                  </div>
                                  <span className="stepper-label">{stepTitle}</span>
                                </div>
                              )
                            })}
                          </div>

                          <div className="tracking-status-log">
                            <Clock size={16} style={{ color: 'var(--accent-cyan)', flexShrink: 0 }} />
                            <div>
                              <strong style={{ fontSize: '13px', color: 'var(--text-white)' }}>{currentStepInfo.title}</strong>
                              <p style={{ fontSize: '11px', color: 'var(--text-gray)', marginTop: '2px', lineHeight: '1.4' }}>{currentStepInfo.desc}</p>
                            </div>
                          </div>

                          <button 
                            className="confirm-received-btn"
                            onClick={() => {
                              updateOrderStatus(order.orderId, 'received')
                              showToast(`Order ${order.orderId} marked as received. Thank you!`)
                            }}
                          >
                            <CheckCircle size={16} style={{ marginRight: '6px' }} /> Confirm Receipt of Package
                          </button>
                        </div>
                      ) : (
                        /* Section of Received Items */
                        <div className="received-items-widget">
                          <h4 className="checkout-section-title" style={{ fontSize: '13px', margin: 0, color: '#10b981' }}>
                            <CheckCircle size={15} style={{ marginRight: '6px' }} />
                            Order Completed
                          </h4>

                          <div className="delivered-banner">
                            <div className="delivered-banner-icon">
                              <Check size={20} />
                            </div>
                            <div>
                              <strong style={{ fontSize: '14px', color: '#10b981' }}>Package Delivered</strong>
                              <span style={{ display: 'block', fontSize: '11px', color: 'var(--text-gray)', marginTop: '2px' }}>
                                Handed over & verified by recipient.
                              </span>
                            </div>
                          </div>

                          {/* ZADA Warranty Certificate */}
                          <div className="warranty-box">
                            <span className="warranty-title">🛡️ ZADA PRO CARE WARRANTY</span>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px' }}>
                              <span style={{ fontSize: '11px', color: 'var(--text-gray)' }}>Coverage Status</span>
                              <strong style={{ fontSize: '11px', color: '#10b981' }}>ACTIVE (3-Years)</strong>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
                              <span style={{ fontSize: '11px', color: 'var(--text-gray)' }}>Expires On</span>
                              <strong style={{ fontSize: '11px', color: 'var(--text-white)' }}>June 2029</strong>
                            </div>
                          </div>

                          {/* CTAs */}
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%', marginTop: '5px' }}>
                            <button className="buy-again-btn" onClick={() => handleBuyAgain(order.items)}>
                              <RefreshCw size={14} /> Pre-order / Buy Again
                            </button>
                            
                            {reviewOrderId === order.orderId ? (
                              <form onSubmit={(e) => handleReviewSubmit(e, order.orderId)} className="review-small-form">
                                <div style={{ display: 'flex', gap: '6px', marginBottom: '8px', alignItems: 'center' }}>
                                  <span style={{ fontSize: '11px', color: 'var(--text-gray)' }}>Rating:</span>
                                  <div style={{ display: 'flex', gap: '3px' }}>
                                    {[1, 2, 3, 4, 5].map((star) => (
                                      <Star 
                                        key={star} 
                                        size={14} 
                                        fill={star <= rating ? "#fbbf24" : "none"}
                                        stroke={star <= rating ? "#fbbf24" : "var(--text-gray)"}
                                        style={{ cursor: 'pointer' }}
                                        onClick={() => setRating(star)}
                                      />
                                    ))}
                                  </div>
                                </div>
                                <input 
                                  type="text" 
                                  className="form-input-field" 
                                  style={{ padding: '8px', fontSize: '12px' }}
                                  placeholder="Type feedback: sound, latency, feel..."
                                  value={reviewText}
                                  onChange={(e) => setReviewText(e.target.value)}
                                  required
                                />
                                <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                                  <button type="submit" className="buy-again-btn" style={{ flex: 1, background: 'var(--accent-blue)', color: 'var(--text-white)', border: 'none' }}>
                                    Submit
                                  </button>
                                  <button type="button" className="buy-again-btn" style={{ flex: 1, borderColor: 'var(--border-color)', color: 'var(--text-gray)' }} onClick={() => setReviewOrderId(null)}>
                                    Cancel
                                  </button>
                                </div>
                              </form>
                            ) : (
                              <button className="write-review-btn" onClick={() => setReviewOrderId(order.orderId)}>
                                <Star size={14} style={{ fill: 'none' }} /> Write Gear Feedback
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

// 7. User Profile & Settings Page component
interface UserProfilePageProps {
  userProfile: any
  setUserProfile: React.Dispatch<React.SetStateAction<any>>
  showToast: (msg: string) => void
}

const UserProfilePage: React.FC<UserProfilePageProps> = ({
  userProfile,
  setUserProfile,
  showToast
}) => {
  const location = useLocation()
  const navigate = useNavigate()
  const queryParams = new URLSearchParams(location.search)
  const tabParam = queryParams.get('tab') || 'profile'
  const [activeTab, setActiveTab] = useState<string>(tabParam)

  // Form states initialized with userProfile
  const [name, setName] = useState(userProfile.name)
  const [email, setEmail] = useState(userProfile.email)
  const [phone, setPhone] = useState(userProfile.phone)
  const [bio, setBio] = useState(userProfile.bio)
  
  const [address, setAddress] = useState(userProfile.address)
  const [zip, setZip] = useState(userProfile.zip)
  
  const [cardName, setCardName] = useState(userProfile.cardName)
  const [cardNumber, setCardNumber] = useState(userProfile.cardNumber)
  const [cardExpiry, setCardExpiry] = useState(userProfile.cardExpiry)
  const [cardCvv, setCardCvv] = useState(userProfile.cardCvv)
  
  const [policyNewsletter, setPolicyNewsletter] = useState(userProfile.policyNewsletter)
  const [policyAutoRefund, setPolicyAutoRefund] = useState(userProfile.policyAutoRefund)
  const [policyRestockAlert, setPolicyRestockAlert] = useState(userProfile.policyRestockAlert)

  // Sync tab when URL parameters change
  useEffect(() => {
    setActiveTab(tabParam)
  }, [tabParam])

  // Sync state values if the global profile changes
  useEffect(() => {
    setName(userProfile.name)
    setEmail(userProfile.email)
    setPhone(userProfile.phone)
    setBio(userProfile.bio)
    setAddress(userProfile.address)
    setZip(userProfile.zip)
    setCardName(userProfile.cardName)
    setCardNumber(userProfile.cardNumber)
    setCardExpiry(userProfile.cardExpiry)
    setCardCvv(userProfile.cardCvv)
    setPolicyNewsletter(userProfile.policyNewsletter)
    setPolicyAutoRefund(userProfile.policyAutoRefund)
    setPolicyRestockAlert(userProfile.policyRestockAlert)
  }, [userProfile])

  const handleTabChange = (tab: string) => {
    setActiveTab(tab)
    navigate(`/profile?tab=${tab}`)
  }

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault()
    setUserProfile({
      name,
      email,
      phone,
      bio,
      address,
      zip,
      cardName,
      cardNumber,
      cardExpiry,
      cardCvv,
      policyNewsletter,
      policyAutoRefund,
      policyRestockAlert
    })
    showToast("Settings saved and updated successfully!")
  }

  // Format card number while typing
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, '').substring(0, 16)
    const formatted = val.replace(/(\d{4})(?=\d)/g, '$1 ')
    setCardNumber(formatted)
  }

  const getCardType = () => {
    if (cardNumber.startsWith('4')) return 'visa'
    if (cardNumber.startsWith('5')) return 'mastercard'
    return 'generic'
  }

  return (
    <section className="profile-page-section">
      <div className="container">
        <div style={{ marginBottom: '35px' }}>
          <span className="preview-cat" style={{ letterSpacing: '2px' }}>Personal Hub // Preferences</span>
          <h2 className="section-title" style={{ fontSize: '32px', marginTop: '4px' }}>Account Settings</h2>
          <p className="section-desc">Manage profiles, default checkout locations, card settings, and transactional policies.</p>
        </div>

        <div className="profile-layout-grid">
          {/* Left Sidebar Tab Navigation */}
          <aside className="profile-sidebar">
            <div className="profile-sidebar-header">
              <div className="profile-avatar-circle">
                {name ? name.split(' ').map((n: string) => n[0]).join('') : 'ET'}
              </div>
              <div className="profile-sidebar-info">
                <strong>{name || 'Earth Tech'}</strong>
                <span>Elite Developer</span>
              </div>
            </div>
            
            <nav className="profile-sidebar-nav">
              <button 
                type="button"
                className={`profile-nav-btn ${activeTab === 'profile' ? 'active' : ''}`}
                onClick={() => handleTabChange('profile')}
              >
                <User size={16} /> Profile Info
              </button>
              <button 
                type="button"
                className={`profile-nav-btn ${activeTab === 'address' ? 'active' : ''}`}
                onClick={() => handleTabChange('address')}
              >
                <MapPin size={16} /> Set Address
              </button>
              <button 
                type="button"
                className={`profile-nav-btn ${activeTab === 'payment' ? 'active' : ''}`}
                onClick={() => handleTabChange('payment')}
              >
                <CreditCard size={16} /> Set Payment
              </button>
              <button 
                type="button"
                className={`profile-nav-btn ${activeTab === 'policy' ? 'active' : ''}`}
                onClick={() => handleTabChange('policy')}
              >
                <Shield size={16} /> Set Commerce Policy
              </button>
            </nav>
          </aside>

          {/* Right Content Pane */}
          <div className="profile-content-card">
            <form onSubmit={handleSaveSettings} className="profile-form">
              {activeTab === 'profile' && (
                /* Profile Info Tab Content */
                <div className="profile-tab-pane">
                  <h3 className="checkout-section-title">Profile Info</h3>
                  <div className="form-grid">
                    <div className="form-group-full">
                      <label className="form-input-label">Display Name</label>
                      <input 
                        type="text" 
                        className="form-input-field" 
                        placeholder="Earth Techsawat" 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className="form-input-label">Email Address</label>
                      <input 
                        type="email" 
                        className="form-input-field" 
                        placeholder="earth@zada-gear.com" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className="form-input-label">Phone Number</label>
                      <input 
                        type="tel" 
                        className="form-input-field" 
                        placeholder="081-234-5678" 
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-group-full">
                      <label className="form-input-label">Developer Bio / Quote</label>
                      <textarea 
                        className="form-input-field" 
                        rows={4}
                        placeholder="Say something about your battle station setups..."
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        style={{ resize: 'none', fontFamily: 'inherit' }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'address' && (
                /* Set Address Tab Content */
                <div className="profile-tab-pane">
                  <h3 className="checkout-section-title">Delivery Locations</h3>
                  <div className="form-grid">
                    <div className="form-group-full">
                      <label className="form-input-label">Default Shipping Address</label>
                      <input 
                        type="text" 
                        className="form-input-field" 
                        placeholder="123 Cyber Street, Pathum Wan" 
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-group-full">
                      <label className="form-input-label">Postal / Zip Code</label>
                      <input 
                        type="text" 
                        className="form-input-field" 
                        placeholder="10330" 
                        value={zip}
                        onChange={(e) => setZip(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className="form-input-label">Country</label>
                      <input 
                        type="text" 
                        className="form-input-field" 
                        value="Thailand" 
                        disabled
                        style={{ opacity: 0.6, cursor: 'not-allowed' }}
                      />
                    </div>
                    <div>
                      <label className="form-input-label">Hub Region</label>
                      <input 
                        type="text" 
                        className="form-input-field" 
                        value="Bangkok Metropolises" 
                        disabled
                        style={{ opacity: 0.6, cursor: 'not-allowed' }}
                      />
                    </div>
                  </div>
                  <div className="warranty-box" style={{ marginTop: '20px', borderStyle: 'dashed', borderColor: 'var(--border-color)', background: 'transparent' }}>
                    <span className="warranty-title" style={{ color: 'var(--accent-cyan)' }}>📌 Integration Check</span>
                    <p style={{ fontSize: '11px', color: 'var(--text-gray)', marginTop: '4px', lineHeight: '1.4' }}>
                      Updating your default address here will automatically sync and fill the checkout address inside your shopping cart drawer.
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'payment' && (
                /* Set Payment Tab Content */
                <div className="profile-tab-pane">
                  <h3 className="checkout-section-title">Saved Payment Methods</h3>
                  
                  {/* Interactive Card Mockup Graphic */}
                  <div className="card-graphic-container" style={{ marginBottom: '20px' }}>
                    <div className="credit-card-mockup" style={{ width: '100%', maxWidth: '340px' }}>
                      <div className="card-top-row">
                        <div className="card-chip"></div>
                        <span className={`card-logo ${getCardType()}`}>
                          {getCardType() === 'visa' ? 'VISA' : getCardType() === 'mastercard' ? 'MasterCard' : 'ZADA'}
                        </span>
                      </div>
                      <div className="card-number-display" style={{ fontSize: '16px' }}>
                        {cardNumber || '•••• •••• •••• ••••'}
                      </div>
                      <div className="card-bottom-row">
                        <div className="card-holder-box">
                          <span className="card-label">Card Holder</span>
                          <span className="card-val">{cardName || 'EARTH TECHSAWAT'}</span>
                        </div>
                        <div className="card-holder-box" style={{ textAlign: 'right' }}>
                          <span className="card-label">Expires</span>
                          <span className="card-val" style={{ fontSize: '11px' }}>{cardExpiry || 'MM/YY'}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="form-grid">
                    <div className="form-group-full">
                      <label className="form-input-label">Cardholder Name (Uppercase)</label>
                      <input 
                        type="text" 
                        className="form-input-field" 
                        placeholder="EARTH TECHSAWAT" 
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value.toUpperCase())}
                        required
                      />
                    </div>
                    <div className="form-group-full">
                      <label className="form-input-label">Card Number</label>
                      <input 
                        type="text" 
                        className="form-input-field" 
                        placeholder="4532 9012 3456 7890" 
                        value={cardNumber}
                        onChange={handleCardNumberChange}
                        required
                      />
                    </div>
                    <div>
                      <label className="form-input-label">Expiration Date</label>
                      <input 
                        type="text" 
                        maxLength={5}
                        className="form-input-field" 
                        placeholder="MM/YY" 
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className="form-input-label">CVV / Security Pin</label>
                      <input 
                        type="password" 
                        maxLength={3}
                        className="form-input-field" 
                        placeholder="•••" 
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                        required
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'policy' && (
                /* Set Commerce Policy Tab Content */
                <div className="profile-tab-pane" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <h3 className="checkout-section-title">E-Commerce & Privacy Policies</h3>
                  
                  <div className="policy-toggle-row">
                    <div className="policy-toggle-info">
                      <strong>Cyber Drop Restock Notifications</strong>
                      <p>Receive immediate alerts for magnetic switches and limited release keycap restocks.</p>
                    </div>
                    <label className="toggle-switch-container">
                      <input 
                        type="checkbox" 
                        checked={policyRestockAlert} 
                        onChange={(e) => setPolicyRestockAlert(e.target.checked)}
                      />
                      <span className="toggle-switch-slider"></span>
                    </label>
                  </div>

                  <div className="policy-toggle-row">
                    <div className="policy-toggle-info">
                      <strong>Email Newsletters Subscription</strong>
                      <p>Stay connected to the ZADA network with early drops and custom acoustics updates.</p>
                    </div>
                    <label className="toggle-switch-container">
                      <input 
                        type="checkbox" 
                        checked={policyNewsletter} 
                        onChange={(e) => setPolicyNewsletter(e.target.checked)}
                      />
                      <span className="toggle-switch-slider"></span>
                    </label>
                  </div>

                  <div className="policy-toggle-row">
                    <div className="policy-toggle-info">
                      <strong>Automatic Pre-Order Refunds Agreement</strong>
                      <p>Accept 7-day automated transaction returns on qualified queue delays.</p>
                    </div>
                    <label className="toggle-switch-container">
                      <input 
                        type="checkbox" 
                        checked={policyAutoRefund} 
                        onChange={(e) => setPolicyAutoRefund(e.target.checked)}
                      />
                      <span className="toggle-switch-slider"></span>
                    </label>
                  </div>
                </div>
              )}

              <button type="submit" className="checkout-btn" style={{ width: '100%', marginTop: '15px' }}>
                <Check size={18} /> Save Settings & Apply Changes
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}

// 8. Super Promotion Page component
interface SuperPromotionPageProps {
  addToCart: (product: Product, qtyToAdd?: number) => void
}

const SuperPromotionPage: React.FC<SuperPromotionPageProps> = ({ addToCart }) => {
  const navigate = useNavigate()
  const promoSectionRef = useRef<HTMLDivElement>(null)

  // Promotion Products List (with huge discounts!)
  const promoProducts = [
    {
      id: 'zada-apex-zero',
      title: 'ZADA Apex-Type Zero',
      category: 'Keyboard',
      desc: 'Flagship Magnetic Hall Effect keyboard with custom rapid trigger actuation.',
      price: 159.99,
      oldPrice: 189.99,
      image: '/hero_keyboard.png',
      badge: '15% OFF'
    },
    {
      id: 'mse-1',
      title: 'ZADA Aerolight X',
      category: 'Mouse',
      desc: 'Esports-grade ultra-lightweight wireless mouse at just 49g, PixArt 3395 sensor.',
      price: 74.99,
      oldPrice: 89.99,
      image: '/gaming_mouse.png',
      badge: '16% OFF'
    },
    {
      id: 'aud-1',
      title: 'ZADA Sonar Pro ANC',
      category: 'Audio',
      desc: 'Wireless headset with hybrid Active Noise Cancellation, low latency 2.4GHz connection.',
      price: 119.99,
      oldPrice: 149.99,
      image: '/gaming_headset.png',
      badge: '20% OFF'
    },
    {
      id: 'mon-1',
      title: 'ZADA Horizon 34" OLED',
      category: 'Monitor',
      desc: 'Curved QD-OLED ultrawide 21:9 monitor, 240Hz refresh rate, 0.03ms response.',
      price: 799.99,
      oldPrice: 899.99,
      image: '/gaming_monitor.png',
      badge: '11% OFF'
    }
  ]

  const handlePosterClick = () => {
    if (promoSectionRef.current) {
      promoSectionRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <div className="promo-page-container">
      {/* Fullscreen Vertical Poster Image with dynamic overlay */}
      <div className="promo-hero-poster" onClick={handlePosterClick}>
        <img 
          src="/super_promo_poster.png" 
          alt="ZADA Cybernetic Hardware Super Promotions Poster" 
          className="promo-poster-img"
        />
        <div className="promo-poster-overlay">
          <div className="promo-poster-content">
            <span className="promo-banner-badge">🔥 LIMITED DROP</span>
            <h1 className="promo-poster-title">CYBER NET DROP</h1>
            <p className="promo-poster-desc">Save up to 20% on ZADA Elite gaming gear setup bundles.</p>
            <div className="promo-scroll-indicator">
              <span className="scroll-pulse-icon">⚡</span>
              <span>CLICK POSTER TO UNLOCK DEALS</span>
              <ChevronRight size={18} style={{ transform: 'rotate(90deg)', marginTop: '5px' }} className="scroll-arrow-bounce" />
            </div>
          </div>
        </div>
      </div>

      {/* Related items list section */}
      <section className="promo-list-section" ref={promoSectionRef}>
        <div className="container">
          <div className="section-header" style={{ textAlign: 'center', marginBottom: '40px' }}>
            <span className="section-tag" style={{ color: 'var(--accent-cyan)' }}>Active Campaigns</span>
            <h2 className="section-title" style={{ fontSize: '32px' }}>Relate Gear Deals</h2>
            <p className="section-desc" style={{ margin: '8px auto 0' }}>Click on product cards to view full specifications or add them directly to your pre-order basket.</p>
          </div>

          <div className="promo-products-grid">
            {promoProducts.map((product) => (
              <div 
                className="promo-product-card" 
                key={product.id}
              >
                <span className="promo-percent-badge">{product.badge}</span>
                <div 
                  className="promo-card-img-box"
                  onClick={() => {
                    navigate(`/product/${product.id}`)
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <img src={product.image} alt={product.title} className="promo-card-img" />
                </div>
                <div className="promo-card-info">
                  <span className="market-card-cat">{product.category}</span>
                  <h3 
                    className="market-card-title" 
                    style={{ fontSize: '18px', cursor: 'pointer' }}
                    onClick={() => {
                      navigate(`/product/${product.id}`)
                      window.scrollTo({ top: 0, behavior: 'smooth' })
                    }}
                  >
                    {product.title}
                  </h3>
                  <p className="market-card-desc" style={{ fontSize: '13px' }}>{product.desc}</p>
                  
                  <div className="promo-price-row">
                    <span className="promo-old-price">${product.oldPrice.toFixed(2)}</span>
                    <span className="promo-new-price">${product.price.toFixed(2)}</span>
                  </div>

                  <button 
                    type="button" 
                    className="confirm-received-btn"
                    onClick={() => addToCart({
                      id: product.id,
                      title: product.title,
                      category: product.category,
                      desc: product.desc,
                      price: product.price,
                      image: product.image
                    })}
                    style={{ marginTop: '10px' }}
                  >
                    Add to Cart +
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

export default App
