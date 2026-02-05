import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { 
  ShoppingCart, User, Menu, Search, LayoutDashboard, Phone, Mail, MapPin,
  ChevronDown, Droplets, Zap, Lightbulb, Shield, Wrench, Pipette, 
  Paintbrush, Hammer, Package, ArrowRight, X, Home, Settings, Tag
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';

const iconMap = {
  Droplets: Droplets, Zap: Zap, Lightbulb: Lightbulb, Shield: Shield,
  Wrench: Wrench, Pipette: Pipette, Paintbrush: Paintbrush, Hammer: Hammer,
  Home: Home, Settings: Settings, Tag: Tag
};

// Mega Menu Component - Full size with hover category details
const MegaMenu = ({ categories, onClose }) => {
  const [activeCategory, setActiveCategory] = useState(categories[0]?.id || null);
  
  const activeCat = categories.find(c => c.id === activeCategory);
  const IconComponent = activeCat ? (iconMap[activeCat.icon] || Package) : Package;

  return (
    <div 
      className="absolute left-0 top-full w-screen bg-white shadow-2xl z-50"
      style={{ animation: 'megaMenuFadeIn 0.2s ease-out' }}
      data-testid="mega-menu"
    >
      <div className="container mx-auto flex">
        {/* Categories List - Left Side */}
        <div className="w-52 bg-white border-r border-gray-200 py-4 flex-shrink-0">
          {categories.map((cat) => {
            const CatIcon = iconMap[cat.icon] || Package;
            return (
              <Link
                key={cat.id}
                to={`/products?category=${cat.id}`}
                onClick={onClose}
                onMouseEnter={() => setActiveCategory(cat.id)}
                className={`flex items-center gap-3 px-4 py-3 transition-all ${
                  activeCategory === cat.id 
                    ? 'bg-navy text-white' 
                    : 'text-navy hover:bg-gray-50'
                }`}
                data-testid={`mega-menu-category-${cat.name.toLowerCase()}`}
              >
                <CatIcon className={`h-4 w-4 flex-shrink-0 ${activeCategory === cat.id ? 'text-gold' : 'text-gold'}`} />
                <span className="text-sm font-medium">{cat.name}</span>
              </Link>
            );
          })}
          <div className="mt-4 px-4 space-y-2">
            <Link 
              to="/products" 
              onClick={onClose}
              className="flex items-center gap-2 bg-gold hover:bg-gold-dark text-navy-dark font-semibold px-4 py-2.5 rounded text-sm transition-all w-full"
            >
              Explore Tools <ArrowRight className="h-4 w-4" />
            </Link>
            <Link 
              to="/contact" 
              onClick={onClose}
              className="flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-navy font-semibold px-4 py-2.5 rounded text-sm transition-all w-full"
            >
              Contact Us
            </Link>
          </div>
        </div>

        {/* Category Details - Right Side (Changes on hover) */}
        <div className="flex-1 p-6">
          <h3 className="text-lg font-bold text-navy mb-4">Popular Categories</h3>
          
          {activeCat && (
            <div className="grid grid-cols-4 gap-4">
              {/* Active Category - Large Featured Card */}
              <div className="col-span-1">
                <Link
                  to={`/products?category=${activeCat.id}`}
                  onClick={onClose}
                  className="group relative aspect-square rounded-xl overflow-hidden block"
                >
                  <img 
                    src={activeCat.image || "https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?w=400"} 
                    alt={activeCat.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-dark/90 via-navy-dark/40 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <div className="flex items-center gap-2 text-gold mb-1">
                      <IconComponent className="h-5 w-5" />
                    </div>
                    <h4 className="text-white font-bold text-lg">{activeCat.name}</h4>
                    <p className="text-gold text-sm">{activeCat.product_count || 0} Products</p>
                  </div>
                </Link>
              </div>

              {/* Other Categories Grid */}
              <div className="col-span-3 grid grid-cols-3 gap-4">
                {categories.filter(c => c.id !== activeCat.id).slice(0, 6).map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/products?category=${cat.id}`}
                    onClick={onClose}
                    onMouseEnter={() => setActiveCategory(cat.id)}
                    className="group relative aspect-[4/3] rounded-lg overflow-hidden"
                  >
                    <img 
                      src={cat.image || "https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?w=400"} 
                      alt={cat.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-dark/80 via-navy-dark/20 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3">
                      <h4 className="text-white font-semibold text-sm">{cat.name}</h4>
                      <p className="text-gold text-xs">{cat.product_count || 0} Products</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const Header = () => {
  const { user, cart, logout, categories } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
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
      {/* Top Bar - Navy with contact info */}
      <div className="bg-navy text-white py-2">
        <div className="container mx-auto px-4 flex justify-between items-center text-sm">
          <div className="flex items-center gap-6">
            <a href="tel:+97144567890" className="flex items-center gap-1.5 hover:text-gold transition-colors">
              <Phone className="h-3.5 w-3.5" /> +971 4 456 7890
            </a>
            <a href="mailto:info@grandpalace.ae" className="hidden md:flex items-center gap-1.5 hover:text-gold transition-colors">
              <Mail className="h-3.5 w-3.5" /> info@grandpalace.ae
            </a>
          </div>
          <div className="hidden md:flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-gold" />
            <span>Dubai, United Arab Emirates</span>
          </div>
          <div className="flex items-center">
            <span className="text-gold text-sm">Free Delivery on Orders Above AED 500</span>
          </div>
        </div>
      </div>
      
      {/* Main Header - White background */}
      <div className="bg-white py-4 shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between gap-6">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3" data-testid="logo-link">
              <div className="flex flex-col items-center">
                <div className="text-navy text-3xl font-bold tracking-tight">
                  <span className="text-gold">G</span>RAND <span className="text-gold">P</span>ALACE
                </div>
                <div className="text-navy text-xs tracking-[0.3em] -mt-1">GENERAL TRADING L.L.C</div>
              </div>
            </Link>

            {/* Search Bar - White with border */}
            <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-2xl mx-6">
              <div className="relative w-full">
                <Input
                  type="text"
                  placeholder="Search products, categories, brands..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white border-2 border-gray-200 rounded-lg pr-12 h-12 text-navy placeholder:text-gray-400 focus:border-gold"
                  data-testid="search-input"
                />
                <Button type="submit" className="absolute right-0 top-0 h-full bg-gold hover:bg-gold-dark text-navy-dark rounded-l-none rounded-r-lg px-4">
                  <Search className="h-5 w-5" />
                </Button>
              </div>
            </form>

            {/* Right Actions */}
            <div className="flex items-center gap-4">
              {user ? (
                <div className="hidden md:flex items-center gap-3">
                  <Link to={user.role === 'admin' ? '/admin' : '/account'}>
                    <Button variant="ghost" className="text-navy hover:text-gold" data-testid="account-btn">
                      <User className="h-5 w-5" />
                    </Button>
                  </Link>
                  {user.role === 'admin' && (
                    <Link to="/admin">
                      <Button variant="ghost" className="text-navy hover:text-gold" data-testid="admin-btn">
                        <LayoutDashboard className="h-5 w-5" />
                      </Button>
                    </Link>
                  )}
                </div>
              ) : (
                <Link to="/login" className="hidden md:block">
                  <Button variant="ghost" className="text-navy hover:text-gold" data-testid="login-btn">
                    <User className="h-5 w-5" />
                  </Button>
                </Link>
              )}

              <Link to="/cart" className="relative" data-testid="cart-link">
                <Button variant="ghost" className="text-navy hover:text-gold">
                  <ShoppingCart className="h-5 w-5" />
                  {cartItemCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-gold text-navy-dark text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                      {cartItemCount}
                    </span>
                  )}
                </Button>
              </Link>

              {/* Get Quote Button */}
              <Link to="/contact" className="hidden md:block">
                <Button className="bg-gold hover:bg-gold-dark text-navy-dark font-bold px-6 h-11 rounded shadow-lg">
                  Get Quote
                </Button>
              </Link>

              <Button variant="ghost" className="md:hidden text-navy" onClick={() => setMobileMenuOpen(true)} data-testid="mobile-menu-btn">
                <Menu className="h-6 w-6" />
              </Button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Main Navigation - Navy background */}
      <nav className="bg-navy relative">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            <ul className="hidden md:flex items-center">
              {/* All Categories with Mega Menu */}
              <li 
                className="relative"
                onMouseEnter={() => setMegaMenuOpen(true)}
                onMouseLeave={() => setMegaMenuOpen(false)}
              >
                <button 
                  className={`flex items-center gap-2 text-white hover:text-gold transition-colors font-medium px-4 py-4 ${megaMenuOpen ? 'text-gold bg-navy-dark' : ''}`}
                  data-testid="nav-all-categories"
                >
                  <Menu className="h-4 w-4" />
                  All Categories
                  <ChevronDown className={`h-4 w-4 transition-transform ${megaMenuOpen ? 'rotate-180' : ''}`} />
                </button>
                
                {/* Mega Menu Dropdown */}
                {megaMenuOpen && categories.length > 0 && (
                  <MegaMenu categories={categories} onClose={() => setMegaMenuOpen(false)} />
                )}
              </li>

              {/* Category Quick Links */}
              {categories.slice(0, 6).map(cat => (
                <li key={cat.id}>
                  <Link 
                    to={`/products?category=${cat.id}`} 
                    className="flex items-center gap-1 text-white hover:text-gold transition-colors px-3 py-4 text-sm" 
                    data-testid={`nav-category-${cat.name.toLowerCase()}`}
                  >
                    {cat.name}
                    <ChevronDown className="h-3 w-3 opacity-60" />
                  </Link>
                </li>
              ))}

              <li>
                <Link 
                  to="/products" 
                  className="text-gold hover:text-gold-light transition-colors font-medium px-3 py-4 inline-flex items-center gap-1 text-sm" 
                  data-testid="nav-more"
                >
                  More <ChevronDown className="h-3 w-3" />
                </Link>
              </li>
            </ul>

            {/* Special Offers Button */}
            <Link to="/products?offers=true" className="hidden md:block">
              <Button className="bg-gold hover:bg-gold-dark text-navy-dark font-bold px-6 my-2 rounded shadow-lg transform hover:scale-105 transition-transform">
                Special Offers
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="bg-navy border-gold w-[300px]">
          <SheetHeader>
            <SheetTitle className="text-gold text-left flex items-center justify-between">
              <span>Menu</span>
            </SheetTitle>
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
            <nav className="space-y-1">
              <Link 
                to="/" 
                onClick={() => setMobileMenuOpen(false)} 
                className="block py-3 px-3 text-white hover:text-gold hover:bg-navy-light rounded-lg transition-colors"
              >
                Home
              </Link>
              <Link 
                to="/products" 
                onClick={() => setMobileMenuOpen(false)} 
                className="block py-3 px-3 text-white hover:text-gold hover:bg-navy-light rounded-lg transition-colors"
              >
                All Products
              </Link>
              
              <div className="pt-2">
                <p className="text-gold text-xs font-semibold uppercase tracking-wide px-3 pb-2">Categories</p>
                {categories.map(cat => {
                  const CatIcon = iconMap[cat.icon] || Package;
                  return (
                    <Link 
                      key={cat.id} 
                      to={`/products?category=${cat.id}`} 
                      onClick={() => setMobileMenuOpen(false)} 
                      className="flex items-center gap-3 py-3 px-3 text-white hover:text-gold hover:bg-navy-light rounded-lg transition-colors"
                    >
                      <CatIcon className="h-4 w-4 text-gold" />
                      {cat.name}
                    </Link>
                  );
                })}
              </div>
              
              <Separator className="bg-navy-light my-4" />

              <Link 
                to="/products?offers=true" 
                onClick={() => setMobileMenuOpen(false)} 
                className="block py-3 px-3 text-gold hover:text-gold-light hover:bg-navy-light rounded-lg transition-colors font-semibold"
              >
                Special Offers
              </Link>
              
              <Link 
                to="/contact" 
                onClick={() => setMobileMenuOpen(false)} 
                className="block py-3 px-3 text-white hover:text-gold hover:bg-navy-light rounded-lg transition-colors"
              >
                Contact Us
              </Link>
              
              {user ? (
                <>
                  <Link 
                    to="/account" 
                    onClick={() => setMobileMenuOpen(false)} 
                    className="block py-3 px-3 text-white hover:text-gold hover:bg-navy-light rounded-lg transition-colors"
                  >
                    My Account
                  </Link>
                  {user.role === 'admin' && (
                    <Link 
                      to="/admin" 
                      onClick={() => setMobileMenuOpen(false)} 
                      className="block py-3 px-3 text-gold hover:text-gold-light hover:bg-navy-light rounded-lg transition-colors font-semibold"
                    >
                      Admin Panel
                    </Link>
                  )}
                  <button 
                    onClick={() => { logout(); setMobileMenuOpen(false); }} 
                    className="block w-full text-left py-3 px-3 text-red-400 hover:text-red-300 hover:bg-navy-light rounded-lg transition-colors"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link 
                    to="/login" 
                    onClick={() => setMobileMenuOpen(false)} 
                    className="block py-3 px-3 text-white hover:text-gold hover:bg-navy-light rounded-lg transition-colors"
                  >
                    Login
                  </Link>
                  <Link 
                    to="/register" 
                    onClick={() => setMobileMenuOpen(false)} 
                    className="block py-3 px-3 text-gold hover:text-gold-light hover:bg-navy-light rounded-lg transition-colors font-semibold"
                  >
                    Register
                  </Link>
                </>
              )}
            </nav>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
};

export default Header;
