import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation, useParams, useSearchParams } from "react-router-dom";
import axios from "axios";
import { Toaster, toast } from "sonner";
import { 
  ShoppingCart, User, Menu, X, Search, ChevronRight, ChevronLeft, Phone, Mail, MapPin,
  Truck, Shield, Headphones, RefreshCw, Award, CreditCard, Star, Quote, ArrowRight,
  MessageCircle, Droplets, Zap, Lightbulb, Wrench, Pipette, Paintbrush, Hammer,
  Heart, Eye, Minus, Plus, Trash2, Package, FileText, Settings, LayoutDashboard,
  Users, LogOut, Filter, Grid, List, Check, AlertCircle, Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// ==================== CONTEXT ====================
const AppContext = createContext();

export const useApp = () => useContext(AppContext);

const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState({ items: [], subtotal: 0, vat: 0, shipping: 0, total: 0 });
  const [settings, setSettings] = useState({});
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sessionId, setSessionId] = useState(() => localStorage.getItem('session_id') || null);

  const getAuthHeaders = useCallback(() => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, []);

  const fetchCart = useCallback(async () => {
    try {
      const params = sessionId ? { session_id: sessionId } : {};
      const res = await axios.get(`${API}/cart`, { headers: getAuthHeaders(), params });
      setCart(res.data);
    } catch (e) {
      console.error('Failed to fetch cart', e);
    }
  }, [getAuthHeaders, sessionId]);

  const fetchSettings = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/settings`);
      setSettings(res.data);
    } catch (e) {
      console.error('Failed to fetch settings', e);
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/categories`);
      setCategories(res.data);
    } catch (e) {
      console.error('Failed to fetch categories', e);
    }
  }, []);

  const checkAuth = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const res = await axios.get(`${API}/auth/me`, { headers: { Authorization: `Bearer ${token}` } });
        setUser(res.data);
      } catch (e) {
        localStorage.removeItem('token');
        setUser(null);
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const init = async () => {
      await Promise.all([checkAuth(), fetchSettings(), fetchCategories()]);
      await fetchCart();
    };
    init();
  }, [checkAuth, fetchSettings, fetchCategories, fetchCart]);

  const login = async (email, password) => {
    const res = await axios.post(`${API}/auth/login`, { email, password });
    localStorage.setItem('token', res.data.token);
    setUser(res.data.user);
    await fetchCart();
    return res.data;
  };

  const register = async (data) => {
    const res = await axios.post(`${API}/auth/register`, data);
    localStorage.setItem('token', res.data.token);
    setUser(res.data.user);
    await fetchCart();
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setCart({ items: [], subtotal: 0, vat: 0, shipping: 0, total: 0 });
  };

  const addToCart = async (productId, quantity = 1) => {
    try {
      const params = sessionId ? { session_id: sessionId } : {};
      const res = await axios.post(`${API}/cart/add`, { product_id: productId, quantity }, { headers: getAuthHeaders(), params });
      if (res.data.session_id && !sessionId) {
        setSessionId(res.data.session_id);
        localStorage.setItem('session_id', res.data.session_id);
      }
      await fetchCart();
      toast.success('Added to cart');
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Failed to add to cart');
    }
  };

  const updateCartItem = async (productId, quantity) => {
    try {
      const params = sessionId ? { session_id: sessionId } : {};
      await axios.put(`${API}/cart/update`, { product_id: productId, quantity }, { headers: getAuthHeaders(), params });
      await fetchCart();
    } catch (e) {
      toast.error('Failed to update cart');
    }
  };

  const removeFromCart = async (productId) => {
    try {
      const params = sessionId ? { session_id: sessionId } : {};
      await axios.delete(`${API}/cart/remove/${productId}`, { headers: getAuthHeaders(), params });
      await fetchCart();
      toast.success('Item removed');
    } catch (e) {
      toast.error('Failed to remove item');
    }
  };

  return (
    <AppContext.Provider value={{
      user, setUser, cart, setCart, settings, categories, loading,
      login, register, logout, addToCart, updateCartItem, removeFromCart,
      fetchCart, getAuthHeaders, sessionId, API
    }}>
      {children}
    </AppContext.Provider>
  );
};

// ==================== ICON MAP ====================
const iconMap = {
  Droplets: Droplets,
  Zap: Zap,
  Lightbulb: Lightbulb,
  Shield: Shield,
  Wrench: Wrench,
  Pipette: Pipette,
  Paintbrush: Paintbrush,
  Hammer: Hammer
};

// ==================== HEADER ====================
const Header = () => {
  const { user, cart, logout, categories } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  const cartItemCount = cart.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  return (
    <header className="sticky top-0 z-50">
      {/* Top gold line */}
      <div className="h-1 gold-border-animate" />
      
      {/* Top bar */}
      <div className="bg-navy-dark text-white py-2">
        <div className="container mx-auto px-4 flex justify-between items-center text-sm">
          <div className="flex items-center gap-4">
            <a href="tel:+97144567890" className="flex items-center gap-1 hover:text-gold transition-colors">
              <Phone className="h-3 w-3" /> +971 4 456 7890
            </a>
            <a href="mailto:info@gpgt.ae" className="hidden md:flex items-center gap-1 hover:text-gold transition-colors">
              <Mail className="h-3 w-3" /> info@gpgt.ae
            </a>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-gold font-arabic text-xs">مواد بناء عالية الجودة</span>
          </div>
        </div>
      </div>
      
      {/* Main header */}
      <div className="bg-navy py-4">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between gap-4">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2" data-testid="logo-link">
              <div className="text-2xl font-bold text-gold">GPGT</div>
              <div className="hidden md:block text-white text-xs leading-tight">
                <div>Grand Palace</div>
                <div className="text-gold/80">General Trading</div>
              </div>
            </Link>

            {/* Search */}
            <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xl mx-4">
              <div className="relative w-full">
                <Input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-navy-light border-navy-light text-white placeholder:text-gray-400 pr-10"
                  data-testid="search-input"
                />
                <Button type="submit" size="sm" className="absolute right-1 top-1/2 -translate-y-1/2 bg-gold hover:bg-gold-dark text-navy-dark">
                  <Search className="h-4 w-4" />
                </Button>
              </div>
            </form>

            {/* Actions */}
            <div className="flex items-center gap-3">
              {user ? (
                <div className="hidden md:flex items-center gap-2">
                  <Link to={user.role === 'admin' ? '/admin' : '/account'}>
                    <Button variant="ghost" className="text-white hover:text-gold hover:bg-navy-light" data-testid="account-btn">
                      <User className="h-5 w-5 mr-1" />
                      <span className="hidden lg:inline">{user.name?.split(' ')[0]}</span>
                    </Button>
                  </Link>
                  {user.role === 'admin' && (
                    <Link to="/admin">
                      <Button variant="ghost" className="text-gold hover:bg-navy-light" data-testid="admin-btn">
                        <LayoutDashboard className="h-5 w-5" />
                      </Button>
                    </Link>
                  )}
                </div>
              ) : (
                <Link to="/login" className="hidden md:block">
                  <Button variant="ghost" className="text-white hover:text-gold hover:bg-navy-light" data-testid="login-btn">
                    <User className="h-5 w-5 mr-1" /> Login
                  </Button>
                </Link>
              )}

              <Link to="/cart" className="relative" data-testid="cart-link">
                <Button variant="ghost" className="text-white hover:text-gold hover:bg-navy-light">
                  <ShoppingCart className="h-5 w-5" />
                  {cartItemCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-gold text-navy-dark text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                      {cartItemCount}
                    </span>
                  )}
                </Button>
              </Link>

              <Button 
                variant="ghost" 
                className="md:hidden text-white"
                onClick={() => setMobileMenuOpen(true)}
                data-testid="mobile-menu-btn"
              >
                <Menu className="h-6 w-6" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation with gold borders */}
      <div className="h-[2px] bg-gold" />
      <nav className="bg-navy-light py-3">
        <div className="container mx-auto px-4">
          <ul className="hidden md:flex items-center justify-center gap-6">
            <li>
              <Link to="/" className="text-white hover:text-gold transition-colors font-medium" data-testid="nav-home">Home</Link>
            </li>
            <li>
              <Link to="/products" className="text-white hover:text-gold transition-colors font-medium" data-testid="nav-products">Products</Link>
            </li>
            {categories.slice(0, 6).map(cat => (
              <li key={cat.id}>
                <Link 
                  to={`/products?category=${cat.id}`} 
                  className="text-white hover:text-gold transition-colors"
                  data-testid={`nav-category-${cat.name.toLowerCase()}`}
                >
                  {cat.name}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/contact" className="text-white hover:text-gold transition-colors font-medium" data-testid="nav-contact">Contact</Link>
            </li>
          </ul>
        </div>
      </nav>
      <div className="h-[2px] bg-gold" />

      {/* Mobile menu */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="bg-navy border-gold">
          <SheetHeader>
            <SheetTitle className="text-gold text-left">Menu</SheetTitle>
          </SheetHeader>
          <div className="mt-6 space-y-4">
            <form onSubmit={handleSearch} className="relative">
              <Input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-navy-light border-navy-light text-white"
              />
            </form>
            <nav className="space-y-2">
              <Link to="/" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-white hover:text-gold">Home</Link>
              <Link to="/products" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-white hover:text-gold">All Products</Link>
              {categories.map(cat => (
                <Link 
                  key={cat.id}
                  to={`/products?category=${cat.id}`} 
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-white hover:text-gold pl-4"
                >
                  {cat.name}
                </Link>
              ))}
              <Separator className="bg-navy-light" />
              {user ? (
                <>
                  <Link to="/account" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-white hover:text-gold">My Account</Link>
                  <Link to="/orders" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-white hover:text-gold">My Orders</Link>
                  {user.role === 'admin' && (
                    <Link to="/admin" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-gold hover:text-gold-light">Admin Panel</Link>
                  )}
                  <button onClick={() => { logout(); setMobileMenuOpen(false); }} className="block py-2 text-red-400 hover:text-red-300">Logout</button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-white hover:text-gold">Login</Link>
                  <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-gold hover:text-gold-light">Register</Link>
                </>
              )}
            </nav>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
};

// ==================== FOOTER ====================
const Footer = () => {
  const { settings, categories } = useApp();

  return (
    <footer className="bg-navy text-white">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            <h3 className="text-2xl font-bold text-gold mb-4">GPGT</h3>
            <p className="text-gray-400 mb-4">Your trusted partner in construction materials and general trading across UAE.</p>
            <p className="text-gold font-arabic text-sm" dir="rtl">شريكك الموثوق في مواد البناء</p>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Categories</h4>
            <ul className="space-y-2">
              {categories.slice(0, 6).map(cat => (
                <li key={cat.id}>
                  <Link to={`/products?category=${cat.id}`} className="text-gray-400 hover:text-gold transition-colors">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li><Link to="/products" className="text-gray-400 hover:text-gold transition-colors">All Products</Link></li>
              <li><Link to="/cart" className="text-gray-400 hover:text-gold transition-colors">Shopping Cart</Link></li>
              <li><Link to="/contact" className="text-gray-400 hover:text-gold transition-colors">Contact Us</Link></li>
              <li><Link to="/login" className="text-gray-400 hover:text-gold transition-colors">My Account</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Contact Us</h4>
            <div className="space-y-3">
              <p className="flex items-center gap-2 text-gray-400">
                <MapPin className="h-4 w-4 text-gold" />
                {settings.company_address || 'Dubai, UAE'}
              </p>
              <a href={`tel:${settings.company_phone}`} className="flex items-center gap-2 text-gray-400 hover:text-gold">
                <Phone className="h-4 w-4 text-gold" />
                {settings.company_phone || '+971 4 456 7890'}
              </a>
              <a href={`mailto:${settings.company_email}`} className="flex items-center gap-2 text-gray-400 hover:text-gold">
                <Mail className="h-4 w-4 text-gold" />
                {settings.company_email || 'info@gpgt.ae'}
              </a>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-navy-light py-6">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-500 text-sm">© 2025 Grand Palace General Trading. All rights reserved.</p>
          <p className="text-gray-500 text-sm">TRN: {settings.company_trn || 'TRN123456789'}</p>
        </div>
      </div>
    </footer>
  );
};

// ==================== WHATSAPP BUTTON ====================
const WhatsAppButton = () => {
  const { settings } = useApp();
  const phone = settings.whatsapp_number?.replace(/[^0-9]/g, '') || '97144567890';

  return (
    <a
      href={`https://wa.me/${phone}`}
      target="_blank"
      rel="noopener noreferrer"
      className="whatsapp-float"
      data-testid="whatsapp-btn"
      aria-label="Chat on WhatsApp"
    >
      <MessageCircle className="h-7 w-7 text-white" />
    </a>
  );
};

// ==================== HOME PAGE ====================
const HomePage = () => {
  const { categories, addToCart } = useApp();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const navigate = useNavigate();

  const heroSlides = [
    {
      image: "https://images.unsplash.com/photo-1707064892275-a3088e8240be?w=1200",
      title: "Quality Building Materials",
      titleAr: "مواد بناء عالية الجودة",
      subtitle: "Your Trusted Partner in Construction & Trading",
      subtitleAr: "شريكك الموثوق في البناء والتجارة"
    },
    {
      image: "https://images.unsplash.com/photo-1745449563046-f75d0bd28f46?w=1200",
      title: "Industrial Tools & Equipment",
      titleAr: "أدوات ومعدات صناعية",
      subtitle: "Professional Grade Tools for Every Project",
      subtitleAr: "أدوات احترافية لكل مشروع"
    },
    {
      image: "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=1200",
      title: "Safety & Security Solutions",
      titleAr: "حلول السلامة والأمان",
      subtitle: "Protect What Matters Most",
      subtitleAr: "احمِ ما يهمك أكثر"
    }
  ];

  const features = [
    { icon: Truck, title: "Free Delivery", desc: "Free shipping on orders above AED 500 across UAE" },
    { icon: Shield, title: "Secure Payment", desc: "Multiple secure payment options for your convenience" },
    { icon: Headphones, title: "24/7 Support", desc: "Dedicated customer support team ready to help" },
    { icon: RefreshCw, title: "Easy Returns", desc: "30-day hassle-free return policy" },
    { icon: Award, title: "Quality Assured", desc: "All products are quality checked and certified" },
    { icon: CreditCard, title: "Flexible Payment", desc: "Pay in installments with 0% interest" }
  ];

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await axios.get(`${API}/products?featured=true&limit=8`);
        setFeaturedProducts(res.data.products);
      } catch (e) {
        console.error('Failed to fetch featured products');
      }
    };
    fetchFeatured();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  return (
    <main className="flex-1">
      {/* Hero Section */}
      <section className="relative h-[500px] md:h-[600px] overflow-hidden" data-testid="hero-section">
        {heroSlides.map((slide, index) => (
          <div
            key={index}
            className={`hero-slide ${index === currentSlide ? 'active' : 'inactive'}`}
          >
            <div className="absolute inset-0">
              <img src={slide.image} alt={slide.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-navy-dark/95 via-navy-dark/70 to-transparent" />
            </div>
            <div className="relative h-full container mx-auto px-4">
              <div className="flex items-center h-full max-w-2xl">
                <div className={`transition-all duration-700 delay-200 ${index === currentSlide ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
                  <p className="text-gold font-arabic text-lg md:text-xl mb-2" dir="rtl">{slide.titleAr}</p>
                  <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 leading-tight">{slide.title}</h1>
                  <p className="text-lg md:text-xl text-white/80 mb-2">{slide.subtitle}</p>
                  <p className="text-base text-gold/80 font-arabic mb-8" dir="rtl">{slide.subtitleAr}</p>
                  <div className="flex flex-wrap gap-4">
                    <Button 
                      onClick={() => navigate('/products')}
                      className="bg-gradient-to-r from-gold via-gold-light to-gold text-navy-dark font-bold h-14 px-10 text-lg hover:scale-[1.02] transition-transform"
                      data-testid="shop-now-btn"
                    >
                      Shop Now <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => navigate('/contact')}
                      className="border-2 border-white/50 text-white h-14 px-10 text-lg hover:bg-white hover:text-navy-dark"
                      data-testid="contact-btn"
                    >
                      Contact Us
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Navigation */}
        <button
          onClick={() => setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)}
          className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-navy-dark/50 backdrop-blur-sm text-white hover:bg-gold hover:text-navy-dark transition-colors flex items-center justify-center"
          aria-label="Previous slide"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
        <button
          onClick={() => setCurrentSlide((prev) => (prev + 1) % heroSlides.length)}
          className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-navy-dark/50 backdrop-blur-sm text-white hover:bg-gold hover:text-navy-dark transition-colors flex items-center justify-center"
          aria-label="Next slide"
        >
          <ChevronRight className="h-6 w-6" />
        </button>

        {/* Dots */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3">
          {heroSlides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`transition-all duration-300 rounded-full ${index === currentSlide ? 'w-8 h-3 bg-gold' : 'w-3 h-3 bg-white/50 hover:bg-white/70'}`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 bg-navy" data-testid="features-section">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="bg-navy-light border-navy-light/50 text-center hover:bg-gold/10 transition-colors animate-fade-in-up" style={{ animationDelay: `${index * 50}ms` }}>
                <CardContent className="p-4 md:p-6">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-gold/20 flex items-center justify-center">
                    <feature.icon className="h-6 w-6 text-gold" />
                  </div>
                  <h3 className="font-semibold text-white mb-1 text-sm md:text-base">{feature.title}</h3>
                  <p className="text-xs md:text-sm text-white/70 line-clamp-2">{feature.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 bg-background" data-testid="categories-section">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <Badge className="mb-3 bg-gold/10 text-gold border-0">Browse Categories</Badge>
              <h2 className="text-3xl md:text-4xl font-bold text-navy">Shop by Category</h2>
              <p className="text-muted-foreground mt-2 max-w-xl">Explore our wide range of quality products across multiple categories</p>
            </div>
            <Link to="/products" className="flex items-center gap-2 text-gold font-semibold hover:text-gold-dark transition-colors group">
              View All Categories <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
            {categories.map((category, index) => {
              const IconComponent = iconMap[category.icon] || Package;
              return (
                <Link
                  key={category.id}
                  to={`/products?category=${category.id}`}
                  className="group relative overflow-hidden rounded-xl bg-card border border-border category-card animate-fade-in-up"
                  style={{ animationDelay: `${index * 50}ms` }}
                  data-testid={`category-${category.name.toLowerCase()}`}
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img
                      src={category.image || "https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?w=400"}
                      alt={category.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-dark/90 via-navy-dark/40 to-transparent" />
                    <div className="absolute top-3 right-3 w-10 h-10 rounded-full bg-gold/20 backdrop-blur-sm flex items-center justify-center">
                      <IconComponent className="h-5 w-5 text-gold" />
                    </div>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <h3 className="text-lg font-bold text-white mb-1">{category.name}</h3>
                    <div className="flex items-center justify-between">
                      <p className="text-gold text-sm">{category.product_count || 0} Products</p>
                      <ArrowRight className="h-4 w-4 text-white opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="py-16 bg-muted/30" data-testid="featured-products-section">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
              <div>
                <Badge className="mb-3 bg-gold/10 text-gold border-0">Featured</Badge>
                <h2 className="text-3xl md:text-4xl font-bold text-navy">Featured Products</h2>
                <p className="text-muted-foreground mt-2">Top picks for construction professionals</p>
              </div>
              <Link to="/products" className="flex items-center gap-2 text-gold font-semibold hover:text-gold-dark transition-colors group">
                View All Products <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {featuredProducts.slice(0, 8).map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-20 relative overflow-hidden" data-testid="cta-section">
        <div className="absolute inset-0 bg-navy" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-dark via-navy to-navy-light opacity-50" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-gold/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-gold/5 rounded-full blur-2xl" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-gold font-arabic text-xl mb-2" dir="rtl">ابدأ مشروعك معنا اليوم</p>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6">Ready to Start Your Project?</h2>
            <p className="text-lg text-white/80 mb-10 max-w-2xl mx-auto">
              Get in touch with our team for personalized quotes, bulk orders, and expert advice on all your construction and industrial supply needs.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button 
                onClick={() => navigate('/products')}
                className="bg-gradient-to-r from-gold via-gold-light to-gold text-navy-dark font-bold h-14 px-10 text-lg hover:scale-[1.02] transition-transform"
              >
                Browse Products <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <a href="tel:+97144567890">
                <Button variant="outline" className="border-white/30 text-white h-14 px-10 text-lg hover:bg-white hover:text-navy-dark">
                  <Phone className="mr-2 h-5 w-5" /> Call Us Now
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

// ==================== PRODUCT CARD ====================
const ProductCard = ({ product, index = 0 }) => {
  const { addToCart } = useApp();
  const navigate = useNavigate();
  const hasOffer = product.offer_price && product.offer_price < product.price;
  const displayPrice = hasOffer ? product.offer_price : product.price;
  const discount = hasOffer ? Math.round((1 - product.offer_price / product.price) * 100) : 0;

  return (
    <Card 
      className="product-card group overflow-hidden animate-fade-in-up cursor-pointer" 
      style={{ animationDelay: `${index * 50}ms` }}
      onClick={() => navigate(`/products/${product.id}`)}
      data-testid={`product-card-${product.id}`}
    >
      <div className="relative aspect-square overflow-hidden">
        <img
          src={product.images?.[0] || "https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?w=400"}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
        {hasOffer && (
          <Badge className="absolute top-2 left-2 badge-sale text-white">{discount}% OFF</Badge>
        )}
        <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            size="sm"
            className="bg-gold hover:bg-gold-dark text-navy-dark"
            onClick={(e) => { e.stopPropagation(); addToCart(product.id); }}
            data-testid={`add-to-cart-${product.id}`}
          >
            <ShoppingCart className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <CardContent className="p-4">
        <p className="text-xs text-muted-foreground mb-1">{product.brand || 'General'}</p>
        <h3 className="font-semibold text-navy line-clamp-2 mb-2 group-hover:text-gold transition-colors">{product.name}</h3>
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-gold">AED {displayPrice?.toFixed(2)}</span>
          {hasOffer && (
            <span className="text-sm text-muted-foreground line-through">AED {product.price?.toFixed(2)}</span>
          )}
        </div>
        {product.stock <= 5 && product.stock > 0 && (
          <p className="text-xs text-orange-500 mt-1">Only {product.stock} left!</p>
        )}
        {product.stock === 0 && (
          <p className="text-xs text-red-500 mt-1">Out of Stock</p>
        )}
      </CardContent>
    </Card>
  );
};

// ==================== PRODUCTS PAGE ====================
const ProductsPage = () => {
  const { categories, addToCart } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState('grid');
  
  const categoryId = searchParams.get('category');
  const search = searchParams.get('search');
  const sortBy = searchParams.get('sort') || 'created_at';

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (categoryId) params.append('category_id', categoryId);
        if (search) params.append('search', search);
        params.append('sort_by', sortBy === 'price_asc' || sortBy === 'price_desc' ? 'price' : sortBy);
        params.append('sort_order', sortBy === 'price_asc' ? 'asc' : 'desc');
        params.append('page', page);
        params.append('limit', 20);
        
        const res = await axios.get(`${API}/products?${params.toString()}`);
        setProducts(res.data.products);
        setTotal(res.data.total);
      } catch (e) {
        toast.error('Failed to load products');
      }
      setLoading(false);
    };
    fetchProducts();
  }, [categoryId, search, sortBy, page]);

  const selectedCategory = categories.find(c => c.id === categoryId);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link to="/" className="hover:text-gold">Home</Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-navy">Products</span>
          {selectedCategory && (
            <>
              <ChevronRight className="h-4 w-4" />
              <span className="text-gold">{selectedCategory.name}</span>
            </>
          )}
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <aside className="w-full lg:w-64 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Categories</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <button
                  onClick={() => setSearchParams({})}
                  className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${!categoryId ? 'bg-gold/10 text-gold font-medium' : 'hover:bg-muted'}`}
                >
                  All Products
                </button>
                {categories.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setSearchParams({ category: cat.id })}
                    className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${categoryId === cat.id ? 'bg-gold/10 text-gold font-medium' : 'hover:bg-muted'}`}
                  >
                    {cat.name} ({cat.product_count || 0})
                  </button>
                ))}
              </CardContent>
            </Card>
          </aside>

          {/* Products */}
          <div className="flex-1">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <div>
                <h1 className="text-2xl font-bold text-navy">
                  {search ? `Search: "${search}"` : selectedCategory?.name || 'All Products'}
                </h1>
                <p className="text-muted-foreground">{total} products found</p>
              </div>
              <div className="flex items-center gap-3">
                <Select value={sortBy} onValueChange={(val) => setSearchParams(prev => { prev.set('sort', val); return prev; })}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="created_at">Newest</SelectItem>
                    <SelectItem value="price_asc">Price: Low to High</SelectItem>
                    <SelectItem value="price_desc">Price: High to Low</SelectItem>
                    <SelectItem value="name">Name</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex border rounded-lg overflow-hidden">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 ${viewMode === 'grid' ? 'bg-gold text-navy-dark' : 'bg-background hover:bg-muted'}`}
                  >
                    <Grid className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 ${viewMode === 'list' ? 'bg-gold text-navy-dark' : 'bg-background hover:bg-muted'}`}
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Products Grid */}
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {[...Array(8)].map((_, i) => (
                  <Card key={i} className="overflow-hidden">
                    <div className="aspect-square skeleton" />
                    <CardContent className="p-4 space-y-2">
                      <div className="h-4 w-20 skeleton rounded" />
                      <div className="h-5 w-full skeleton rounded" />
                      <div className="h-6 w-24 skeleton rounded" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-12">
                <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold text-navy mb-2">No products found</h3>
                <p className="text-muted-foreground">Try adjusting your search or filter criteria</p>
              </div>
            ) : (
              <div className={viewMode === 'grid' ? 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4' : 'space-y-4'}>
                {products.map((product, index) => (
                  viewMode === 'grid' ? (
                    <ProductCard key={product.id} product={product} index={index} />
                  ) : (
                    <ProductListItem key={product.id} product={product} />
                  )
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== PRODUCT LIST ITEM ====================
const ProductListItem = ({ product }) => {
  const { addToCart } = useApp();
  const navigate = useNavigate();
  const hasOffer = product.offer_price && product.offer_price < product.price;
  const displayPrice = hasOffer ? product.offer_price : product.price;

  return (
    <Card className="product-card overflow-hidden cursor-pointer" onClick={() => navigate(`/products/${product.id}`)}>
      <div className="flex gap-4 p-4">
        <div className="w-32 h-32 flex-shrink-0 rounded-lg overflow-hidden">
          <img src={product.images?.[0] || "https://via.placeholder.com/200"} alt={product.name} className="w-full h-full object-cover" />
        </div>
        <div className="flex-1">
          <p className="text-xs text-muted-foreground mb-1">{product.brand || 'General'}</p>
          <h3 className="font-semibold text-navy mb-2">{product.name}</h3>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{product.description}</p>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-gold">AED {displayPrice?.toFixed(2)}</span>
              {hasOffer && <span className="text-sm text-muted-foreground line-through">AED {product.price?.toFixed(2)}</span>}
            </div>
            <Button size="sm" className="bg-gold hover:bg-gold-dark text-navy-dark" onClick={(e) => { e.stopPropagation(); addToCart(product.id); }}>
              <ShoppingCart className="h-4 w-4 mr-1" /> Add
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};

// ==================== PRODUCT DETAIL PAGE ====================
const ProductDetailPage = () => {
  const { id } = useParams();
  const { addToCart } = useApp();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await axios.get(`${API}/products/${id}`);
        setProduct(res.data);
      } catch (e) {
        toast.error('Product not found');
      }
      setLoading(false);
    };
    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 gap-8">
          <div className="aspect-square skeleton rounded-xl" />
          <div className="space-y-4">
            <div className="h-8 w-48 skeleton rounded" />
            <div className="h-6 w-full skeleton rounded" />
            <div className="h-10 w-32 skeleton rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold text-navy mb-2">Product Not Found</h2>
        <Link to="/products"><Button className="bg-gold hover:bg-gold-dark text-navy-dark">Browse Products</Button></Link>
      </div>
    );
  }

  const hasOffer = product.offer_price && product.offer_price < product.price;
  const displayPrice = hasOffer ? product.offer_price : product.price;
  const discount = hasOffer ? Math.round((1 - product.offer_price / product.price) * 100) : 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link to="/" className="hover:text-gold">Home</Link>
          <ChevronRight className="h-4 w-4" />
          <Link to="/products" className="hover:text-gold">Products</Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-navy line-clamp-1">{product.name}</span>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Images */}
          <div className="space-y-4">
            <div className="relative aspect-square rounded-xl overflow-hidden bg-muted">
              <img
                src={product.images?.[selectedImage] || "https://via.placeholder.com/600"}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {hasOffer && (
                <Badge className="absolute top-4 left-4 badge-sale text-white text-lg px-3 py-1">{discount}% OFF</Badge>
              )}
            </div>
            {product.images?.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 border-2 ${idx === selectedImage ? 'border-gold' : 'border-transparent'}`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            <p className="text-sm text-muted-foreground mb-2">{product.brand || 'General'} • SKU: {product.sku}</p>
            <h1 className="text-3xl font-bold text-navy mb-2">{product.name}</h1>
            {product.name_ar && <p className="text-lg text-gold font-arabic mb-4" dir="rtl">{product.name_ar}</p>}
            
            <div className="flex items-center gap-4 mb-6">
              <span className="text-3xl font-bold text-gold">AED {displayPrice?.toFixed(2)}</span>
              {hasOffer && <span className="text-xl text-muted-foreground line-through">AED {product.price?.toFixed(2)}</span>}
            </div>

            <p className="text-muted-foreground mb-6">{product.description}</p>

            {/* Stock */}
            <div className="mb-6">
              {product.stock > 10 ? (
                <p className="text-green-600 flex items-center gap-2"><Check className="h-4 w-4" /> In Stock</p>
              ) : product.stock > 0 ? (
                <p className="text-orange-500 flex items-center gap-2"><AlertCircle className="h-4 w-4" /> Only {product.stock} left!</p>
              ) : (
                <p className="text-red-500 flex items-center gap-2"><X className="h-4 w-4" /> Out of Stock</p>
              )}
            </div>

            {/* Quantity & Add to Cart */}
            {product.stock > 0 && (
              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center border rounded-lg">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-3 hover:bg-muted"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-12 text-center font-medium">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    className="p-3 hover:bg-muted"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <Button
                  size="lg"
                  className="flex-1 bg-gold hover:bg-gold-dark text-navy-dark font-bold"
                  onClick={() => addToCart(product.id, quantity)}
                  data-testid="add-to-cart-btn"
                >
                  <ShoppingCart className="h-5 w-5 mr-2" /> Add to Cart
                </Button>
              </div>
            )}

            {/* Specifications */}
            {Object.keys(product.specifications || {}).length > 0 && (
              <div className="border-t pt-6">
                <h3 className="font-semibold text-navy mb-4">Specifications</h3>
                <dl className="grid grid-cols-2 gap-2">
                  {Object.entries(product.specifications).map(([key, value]) => (
                    <div key={key}>
                      <dt className="text-sm text-muted-foreground">{key}</dt>
                      <dd className="font-medium">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== CART PAGE ====================
const CartPage = () => {
  const { cart, updateCartItem, removeFromCart, settings } = useApp();
  const navigate = useNavigate();

  if (cart.items?.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <ShoppingCart className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold text-navy mb-2">Your Cart is Empty</h2>
        <p className="text-muted-foreground mb-6">Add some products to get started</p>
        <Link to="/products"><Button className="bg-gold hover:bg-gold-dark text-navy-dark">Browse Products</Button></Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-navy mb-8">Shopping Cart</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cart.items?.map((item) => (
              <Card key={item.product_id} className="overflow-hidden">
                <div className="flex gap-4 p-4">
                  <div className="w-24 h-24 rounded-lg overflow-hidden flex-shrink-0">
                    <img src={item.product?.images?.[0] || "https://via.placeholder.com/100"} alt={item.product?.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <Link to={`/products/${item.product_id}`} className="font-semibold text-navy hover:text-gold">{item.product?.name}</Link>
                    <p className="text-sm text-muted-foreground">{item.product?.brand}</p>
                    <p className="text-gold font-bold">AED {item.unit_price?.toFixed(2)}</p>
                  </div>
                  <div className="flex flex-col items-end justify-between">
                    <button onClick={() => removeFromCart(item.product_id)} className="text-red-500 hover:text-red-700">
                      <Trash2 className="h-5 w-5" />
                    </button>
                    <div className="flex items-center border rounded-lg">
                      <button onClick={() => updateCartItem(item.product_id, item.quantity - 1)} className="p-2 hover:bg-muted">
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-8 text-center text-sm">{item.quantity}</span>
                      <button onClick={() => updateCartItem(item.product_id, item.quantity + 1)} className="p-2 hover:bg-muted">
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <p className="font-semibold">AED {item.total_price?.toFixed(2)}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Order Summary */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>AED {cart.subtotal?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">VAT ({settings.vat_percentage || 5}%)</span>
                  <span>AED {cart.vat?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span>{cart.shipping === 0 ? 'FREE' : `AED ${cart.shipping?.toFixed(2)}`}</span>
                </div>
                {cart.subtotal < (settings.free_shipping_threshold || 500) && (
                  <p className="text-sm text-gold">Add AED {((settings.free_shipping_threshold || 500) - cart.subtotal).toFixed(2)} more for free shipping!</p>
                )}
                <Separator />
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-gold">AED {cart.total?.toFixed(2)}</span>
                </div>
                <Button 
                  className="w-full bg-gold hover:bg-gold-dark text-navy-dark font-bold h-12"
                  onClick={() => navigate('/checkout')}
                  data-testid="checkout-btn"
                >
                  Proceed to Checkout
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== CHECKOUT PAGE ====================
const CheckoutPage = () => {
  const { cart, user, settings, API, getAuthHeaders, sessionId } = useApp();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState(settings.payment_enabled ? 'card' : 'cod');
  const [formData, setFormData] = useState({
    full_name: user?.name || '',
    email: user?.email || '',
    phone: '',
    address_line1: '',
    address_line2: '',
    city: 'Dubai',
    emirate: 'Dubai',
    postal_code: '',
    notes: ''
  });

  const emirates = settings.delivery_emirates || ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const orderData = {
        items: cart.items.map(item => ({ product_id: item.product_id, quantity: item.quantity })),
        shipping_address: {
          full_name: formData.full_name,
          phone: formData.phone,
          address_line1: formData.address_line1,
          address_line2: formData.address_line2,
          city: formData.city,
          emirate: formData.emirate,
          postal_code: formData.postal_code
        },
        payment_method: paymentMethod,
        notes: formData.notes
      };

      const params = sessionId ? { session_id: sessionId } : {};
      const res = await axios.post(`${API}/orders`, orderData, { headers: getAuthHeaders(), params });

      if (res.data.requires_payment && paymentMethod === 'card') {
        // Create Stripe checkout session
        const checkoutRes = await axios.post(`${API}/checkout/create-session`, {
          order_id: res.data.order_id,
          origin_url: window.location.origin
        }, { headers: getAuthHeaders() });

        window.location.href = checkoutRes.data.checkout_url;
      } else {
        toast.success('Order placed successfully!');
        navigate(`/order-confirmation/${res.data.order_id}`);
      }
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Failed to place order');
    }
    setLoading(false);
  };

  if (cart.items?.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-navy mb-8">Checkout</h1>

        <form onSubmit={handleSubmit}>
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Checkout Form */}
            <div className="lg:col-span-2 space-y-6">
              {/* Contact Info */}
              <Card>
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Full Name *</Label>
                    <Input
                      required
                      value={formData.full_name}
                      onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                      data-testid="checkout-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      data-testid="checkout-email"
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label>Phone *</Label>
                    <Input
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+971 50 123 4567"
                      data-testid="checkout-phone"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Shipping Address */}
              <Card>
                <CardHeader>
                  <CardTitle>Shipping Address</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Address Line 1 *</Label>
                    <Input
                      required
                      value={formData.address_line1}
                      onChange={(e) => setFormData({ ...formData, address_line1: e.target.value })}
                      placeholder="Building, Street"
                      data-testid="checkout-address1"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Address Line 2</Label>
                    <Input
                      value={formData.address_line2}
                      onChange={(e) => setFormData({ ...formData, address_line2: e.target.value })}
                      placeholder="Apartment, Suite, etc."
                    />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>City *</Label>
                      <Input
                        required
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        data-testid="checkout-city"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Emirate *</Label>
                      <Select value={formData.emirate} onValueChange={(val) => setFormData({ ...formData, emirate: val })}>
                        <SelectTrigger data-testid="checkout-emirate">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {emirates.map(em => (
                            <SelectItem key={em} value={em}>{em}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Order Notes</Label>
                    <Textarea
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      placeholder="Special instructions..."
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Payment Method */}
              <Card>
                <CardHeader>
                  <CardTitle>Payment Method</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {settings.payment_enabled && (
                    <label className={`flex items-center gap-3 p-4 border rounded-lg cursor-pointer ${paymentMethod === 'card' ? 'border-gold bg-gold/5' : ''}`}>
                      <input
                        type="radio"
                        name="payment"
                        value="card"
                        checked={paymentMethod === 'card'}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="accent-gold"
                      />
                      <CreditCard className="h-5 w-5 text-gold" />
                      <div>
                        <p className="font-medium">Credit/Debit Card</p>
                        <p className="text-sm text-muted-foreground">Secure payment via Stripe</p>
                      </div>
                    </label>
                  )}
                  {settings.cod_enabled && (
                    <label className={`flex items-center gap-3 p-4 border rounded-lg cursor-pointer ${paymentMethod === 'cod' ? 'border-gold bg-gold/5' : ''}`}>
                      <input
                        type="radio"
                        name="payment"
                        value="cod"
                        checked={paymentMethod === 'cod'}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="accent-gold"
                      />
                      <Truck className="h-5 w-5 text-gold" />
                      <div>
                        <p className="font-medium">Cash on Delivery</p>
                        <p className="text-sm text-muted-foreground">Pay when you receive your order</p>
                      </div>
                    </label>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Order Summary */}
            <div>
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {cart.items?.map((item) => (
                    <div key={item.product_id} className="flex gap-3">
                      <div className="w-16 h-16 rounded overflow-hidden flex-shrink-0">
                        <img src={item.product?.images?.[0] || "https://via.placeholder.com/60"} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium line-clamp-1">{item.product?.name}</p>
                        <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                        <p className="text-sm font-semibold">AED {item.total_price?.toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                  <Separator />
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Subtotal</span>
                      <span>AED {cart.subtotal?.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>VAT ({settings.vat_percentage || 5}%)</span>
                      <span>AED {cart.vat?.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Shipping</span>
                      <span>{cart.shipping === 0 ? 'FREE' : `AED ${cart.shipping?.toFixed(2)}`}</span>
                    </div>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span className="text-gold">AED {cart.total?.toFixed(2)}</span>
                  </div>
                  <Button 
                    type="submit"
                    className="w-full bg-gold hover:bg-gold-dark text-navy-dark font-bold h-12"
                    disabled={loading}
                    data-testid="place-order-btn"
                  >
                    {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Place Order'}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

// ==================== ORDER CONFIRMATION ====================
const OrderConfirmationPage = () => {
  const { id } = useParams();
  const { getAuthHeaders, API } = useApp();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await axios.get(`${API}/orders/${id}`, { headers: getAuthHeaders() });
        setOrder(res.data);
      } catch (e) {
        console.error('Failed to fetch order');
      }
      setLoading(false);
    };
    fetchOrder();
  }, [id, API, getAuthHeaders]);

  if (loading) {
    return <div className="container mx-auto px-4 py-16 text-center"><Loader2 className="h-8 w-8 animate-spin mx-auto" /></div>;
  }

  if (!order) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold">Order not found</h2>
        <Link to="/"><Button className="mt-4 bg-gold hover:bg-gold-dark text-navy-dark">Go Home</Button></Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto text-center">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
            <Check className="h-10 w-10 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-navy mb-2">Thank You!</h1>
          <p className="text-muted-foreground mb-6">Your order has been placed successfully</p>
          
          <Card className="text-left">
            <CardContent className="p-6 space-y-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Order Number</span>
                <span className="font-bold text-gold">{order.order_number}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <Badge className="bg-gold/10 text-gold">{order.status?.toUpperCase()}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Payment</span>
                <span>{order.payment_method === 'cod' ? 'Cash on Delivery' : order.payment_status}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span className="text-gold">AED {order.total?.toFixed(2)}</span>
              </div>
            </CardContent>
          </Card>

          <div className="mt-6 flex gap-4 justify-center">
            <Link to="/products"><Button variant="outline">Continue Shopping</Button></Link>
            <Link to="/orders"><Button className="bg-gold hover:bg-gold-dark text-navy-dark">View Orders</Button></Link>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== CHECKOUT SUCCESS ====================
const CheckoutSuccessPage = () => {
  const [searchParams] = useSearchParams();
  const { API } = useApp();
  const navigate = useNavigate();
  const [status, setStatus] = useState('checking');
  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    const checkStatus = async () => {
      if (!sessionId) {
        navigate('/');
        return;
      }

      try {
        const res = await axios.get(`${API}/checkout/status/${sessionId}`);
        if (res.data.payment_status === 'paid') {
          setStatus('success');
        } else {
          setStatus('pending');
        }
      } catch (e) {
        setStatus('error');
      }
    };

    checkStatus();
    const interval = setInterval(checkStatus, 2000);
    setTimeout(() => clearInterval(interval), 10000);
    return () => clearInterval(interval);
  }, [sessionId, API, navigate]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        {status === 'checking' && (
          <>
            <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-gold" />
            <h2 className="text-xl font-semibold">Verifying payment...</h2>
          </>
        )}
        {status === 'success' && (
          <>
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
              <Check className="h-10 w-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-navy mb-2">Payment Successful!</h2>
            <p className="text-muted-foreground mb-6">Thank you for your purchase</p>
            <Link to="/orders"><Button className="bg-gold hover:bg-gold-dark text-navy-dark">View Orders</Button></Link>
          </>
        )}
        {status === 'pending' && (
          <>
            <AlertCircle className="h-12 w-12 mx-auto mb-4 text-orange-500" />
            <h2 className="text-xl font-semibold">Payment Pending</h2>
            <p className="text-muted-foreground">Please wait while we confirm your payment</p>
          </>
        )}
        {status === 'error' && (
          <>
            <X className="h-12 w-12 mx-auto mb-4 text-red-500" />
            <h2 className="text-xl font-semibold">Payment Failed</h2>
            <Link to="/cart"><Button className="mt-4">Return to Cart</Button></Link>
          </>
        )}
      </div>
    </div>
  );
};

// ==================== LOGIN PAGE ====================
const LoginPage = () => {
  const { login, user } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) navigate(user.role === 'admin' ? '/admin' : '/');
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await login(email, password);
      toast.success('Welcome back!');
      navigate(res.user.role === 'admin' ? '/admin' : '/');
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Login failed');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl text-navy">Welcome Back</CardTitle>
          <p className="text-muted-foreground">Login to your account</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                data-testid="login-email"
              />
            </div>
            <div className="space-y-2">
              <Label>Password</Label>
              <Input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                data-testid="login-password"
              />
            </div>
            <Button type="submit" className="w-full bg-gold hover:bg-gold-dark text-navy-dark" disabled={loading} data-testid="login-submit">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Login'}
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            <span className="text-muted-foreground">Don't have an account? </span>
            <Link to="/register" className="text-gold hover:underline">Register</Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// ==================== REGISTER PAGE ====================
const RegisterPage = () => {
  const { register, user } = useApp();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: '', email: '', password: '', phone: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) navigate('/');
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(formData);
      toast.success('Account created successfully!');
      navigate('/');
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Registration failed');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl text-navy">Create Account</CardTitle>
          <p className="text-muted-foreground">Join GPGT today</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="John Doe"
                data-testid="register-name"
              />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="your@email.com"
                data-testid="register-email"
              />
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+971 50 123 4567"
              />
            </div>
            <div className="space-y-2">
              <Label>Password</Label>
              <Input
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="••••••••"
                data-testid="register-password"
              />
            </div>
            <Button type="submit" className="w-full bg-gold hover:bg-gold-dark text-navy-dark" disabled={loading} data-testid="register-submit">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Register'}
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            <span className="text-muted-foreground">Already have an account? </span>
            <Link to="/login" className="text-gold hover:underline">Login</Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// ==================== CONTACT PAGE ====================
const ContactPage = () => {
  const { settings } = useApp();

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-navy mb-4">Contact Us</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">Get in touch with our team for quotes, support, or any questions</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <Card className="text-center">
            <CardContent className="p-6">
              <div className="w-14 h-14 rounded-full bg-gold/10 flex items-center justify-center mx-auto mb-4">
                <Phone className="h-6 w-6 text-gold" />
              </div>
              <h3 className="font-semibold text-navy mb-2">Phone</h3>
              <a href={`tel:${settings.company_phone}`} className="text-gold hover:underline">{settings.company_phone || '+971 4 456 7890'}</a>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="p-6">
              <div className="w-14 h-14 rounded-full bg-gold/10 flex items-center justify-center mx-auto mb-4">
                <Mail className="h-6 w-6 text-gold" />
              </div>
              <h3 className="font-semibold text-navy mb-2">Email</h3>
              <a href={`mailto:${settings.company_email}`} className="text-gold hover:underline">{settings.company_email || 'info@gpgt.ae'}</a>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="p-6">
              <div className="w-14 h-14 rounded-full bg-gold/10 flex items-center justify-center mx-auto mb-4">
                <MapPin className="h-6 w-6 text-gold" />
              </div>
              <h3 className="font-semibold text-navy mb-2">Address</h3>
              <p className="text-muted-foreground">{settings.company_address || 'Dubai, UAE'}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

// ==================== ADMIN PANEL (Simplified) ====================
const AdminPage = () => {
  const { user, API, getAuthHeaders } = useApp();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }
    fetchStats();
  }, [user, navigate]);

  const fetchStats = async () => {
    try {
      const res = await axios.get(`${API}/dashboard/stats`, { headers: getAuthHeaders() });
      setStats(res.data);
    } catch (e) {
      console.error('Failed to fetch stats');
    }
  };

  if (!user || user.role !== 'admin') return null;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-navy">Admin Dashboard</h1>
          <Badge className="bg-gold text-navy-dark">Admin</Badge>
        </div>

        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-gold">{stats.total_products}</p>
                <p className="text-sm text-muted-foreground">Products</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-gold">{stats.total_orders}</p>
                <p className="text-sm text-muted-foreground">Orders</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-orange-500">{stats.pending_orders}</p>
                <p className="text-sm text-muted-foreground">Pending</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-gold">{stats.total_customers}</p>
                <p className="text-sm text-muted-foreground">Customers</p>
              </CardContent>
            </Card>
            <Card className="col-span-2">
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-green-600">AED {stats.total_revenue?.toFixed(2)}</p>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
              </CardContent>
            </Card>
          </div>
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link to="/admin/products">
            <Card className="hover:border-gold transition-colors cursor-pointer">
              <CardContent className="p-6 flex items-center gap-4">
                <Package className="h-10 w-10 text-gold" />
                <div>
                  <h3 className="font-semibold">Products</h3>
                  <p className="text-sm text-muted-foreground">Manage products</p>
                </div>
              </CardContent>
            </Card>
          </Link>
          <Link to="/admin/orders">
            <Card className="hover:border-gold transition-colors cursor-pointer">
              <CardContent className="p-6 flex items-center gap-4">
                <FileText className="h-10 w-10 text-gold" />
                <div>
                  <h3 className="font-semibold">Orders</h3>
                  <p className="text-sm text-muted-foreground">Manage orders</p>
                </div>
              </CardContent>
            </Card>
          </Link>
          <Link to="/admin/categories">
            <Card className="hover:border-gold transition-colors cursor-pointer">
              <CardContent className="p-6 flex items-center gap-4">
                <Grid className="h-10 w-10 text-gold" />
                <div>
                  <h3 className="font-semibold">Categories</h3>
                  <p className="text-sm text-muted-foreground">Manage categories</p>
                </div>
              </CardContent>
            </Card>
          </Link>
          <Link to="/admin/settings">
            <Card className="hover:border-gold transition-colors cursor-pointer">
              <CardContent className="p-6 flex items-center gap-4">
                <Settings className="h-10 w-10 text-gold" />
                <div>
                  <h3 className="font-semibold">Settings</h3>
                  <p className="text-sm text-muted-foreground">Store settings</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  );
};

// ==================== MAIN APP ====================
function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <div className="min-h-screen flex flex-col">
          <Header />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/products/:id" element={<ProductDetailPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/checkout/success" element={<CheckoutSuccessPage />} />
            <Route path="/checkout/cancel" element={<CartPage />} />
            <Route path="/order-confirmation/:id" element={<OrderConfirmationPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/admin/*" element={<AdminPage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
          <Footer />
          <WhatsAppButton />
          <Toaster position="top-right" richColors />
        </div>
      </AppProvider>
    </BrowserRouter>
  );
}

export default App;
