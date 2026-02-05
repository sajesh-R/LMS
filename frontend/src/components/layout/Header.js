import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { 
  ShoppingCart, User, Menu, Search, LayoutDashboard, Phone, Mail, 
  ChevronDown, Droplets, Zap, Lightbulb, Shield, Wrench, Pipette, 
  Paintbrush, Hammer, Package, ArrowRight, X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';

const iconMap = {
  Droplets: Droplets, Zap: Zap, Lightbulb: Lightbulb, Shield: Shield,
  Wrench: Wrench, Pipette: Pipette, Paintbrush: Paintbrush, Hammer: Hammer
};

// Mega Menu Component
const MegaMenu = ({ categories, onClose }) => {
  const [activeCategory, setActiveCategory] = useState(categories[0]?.id || null);
  
  const activeCat = categories.find(c => c.id === activeCategory);
  const IconComponent = activeCat ? (iconMap[activeCat.icon] || Package) : Package;

  return (
    <div className="absolute left-0 right-0 top-full bg-white shadow-2xl border-t-4 border-gold z-50" data-testid="mega-menu">
      <div className="container mx-auto">
        <div className="flex">
          {/* Categories List - Left Side */}
          <div className="w-64 bg-navy-dark py-4">
            {categories.map((cat) => {
              const CatIcon = iconMap[cat.icon] || Package;
              return (
                <Link
                  key={cat.id}
                  to={`/products?category=${cat.id}`}
                  onClick={onClose}
                  onMouseEnter={() => setActiveCategory(cat.id)}
                  className={`flex items-center gap-3 px-6 py-3 transition-all ${
                    activeCategory === cat.id 
                      ? 'bg-gold text-navy-dark' 
                      : 'text-white hover:bg-navy-light'
                  }`}
                  data-testid={`mega-menu-category-${cat.name.toLowerCase()}`}
                >
                  <CatIcon className="h-5 w-5" />
                  <span className="font-medium">{cat.name}</span>
                  <ChevronDown className={`h-4 w-4 ml-auto transform -rotate-90 ${activeCategory === cat.id ? 'text-navy-dark' : 'text-gold'}`} />
                </Link>
              );
            })}
          </div>

          {/* Category Details - Right Side */}
          <div className="flex-1 p-8">
            {activeCat && (
              <div className="grid grid-cols-3 gap-8">
                {/* Featured Image */}
                <div className="col-span-1">
                  <div className="relative aspect-square rounded-xl overflow-hidden group">
                    <img 
                      src={activeCat.image || "https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?w=400"} 
                      alt={activeCat.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-dark/80 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4">
                      <div className="flex items-center gap-2 text-gold mb-2">
                        <IconComponent className="h-5 w-5" />
                        <span className="font-arabic text-sm">{activeCat.name_ar || ''}</span>
                      </div>
                      <h3 className="text-xl font-bold text-white">{activeCat.name}</h3>
                      <p className="text-white/80 text-sm mt-1">{activeCat.product_count || 0} Products Available</p>
                    </div>
                  </div>
                </div>

                {/* Subcategories/Features */}
                <div className="col-span-2">
                  <div className="flex items-center gap-3 mb-6">
                    <IconComponent className="h-8 w-8 text-gold" />
                    <div>
                      <h3 className="text-2xl font-bold text-navy">{activeCat.name}</h3>
                      <p className="text-muted-foreground text-sm">Explore our complete range of {activeCat.name.toLowerCase()}</p>
                    </div>
                  </div>
                  
                  {/* Quick Links Grid */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <Link 
                      to={`/products?category=${activeCat.id}`} 
                      onClick={onClose}
                      className="flex items-center gap-3 p-4 rounded-lg border border-border hover:border-gold hover:bg-gold/5 transition-all group"
                    >
                      <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center group-hover:bg-gold/20">
                        <Package className="h-5 w-5 text-gold" />
                      </div>
                      <div>
                        <p className="font-semibold text-navy group-hover:text-gold">All {activeCat.name}</p>
                        <p className="text-xs text-muted-foreground">{activeCat.product_count || 0} items</p>
                      </div>
                    </Link>
                    <Link 
                      to={`/products?category=${activeCat.id}&sort=price_asc`} 
                      onClick={onClose}
                      className="flex items-center gap-3 p-4 rounded-lg border border-border hover:border-gold hover:bg-gold/5 transition-all group"
                    >
                      <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center group-hover:bg-gold/20">
                        <ArrowRight className="h-5 w-5 text-gold" />
                      </div>
                      <div>
                        <p className="font-semibold text-navy group-hover:text-gold">Budget Friendly</p>
                        <p className="text-xs text-muted-foreground">Price: Low to High</p>
                      </div>
                    </Link>
                    <Link 
                      to={`/products?category=${activeCat.id}&sort=created_at`} 
                      onClick={onClose}
                      className="flex items-center gap-3 p-4 rounded-lg border border-border hover:border-gold hover:bg-gold/5 transition-all group"
                    >
                      <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center group-hover:bg-gold/20">
                        <Shield className="h-5 w-5 text-gold" />
                      </div>
                      <div>
                        <p className="font-semibold text-navy group-hover:text-gold">New Arrivals</p>
                        <p className="text-xs text-muted-foreground">Latest products</p>
                      </div>
                    </Link>
                    <Link 
                      to={`/products?category=${activeCat.id}&featured=true`} 
                      onClick={onClose}
                      className="flex items-center gap-3 p-4 rounded-lg border border-border hover:border-gold hover:bg-gold/5 transition-all group"
                    >
                      <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center group-hover:bg-gold/20">
                        <Zap className="h-5 w-5 text-gold" />
                      </div>
                      <div>
                        <p className="font-semibold text-navy group-hover:text-gold">Best Sellers</p>
                        <p className="text-xs text-muted-foreground">Most popular items</p>
                      </div>
                    </Link>
                  </div>

                  {/* View All Button */}
                  <Link 
                    to={`/products?category=${activeCat.id}`}
                    onClick={onClose}
                    className="inline-flex items-center gap-2 bg-gold hover:bg-gold-dark text-navy-dark font-bold px-6 py-3 rounded-lg transition-all"
                  >
                    Shop All {activeCat.name}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            )}
          </div>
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
      <div className="h-1 gold-border-animate" />
      
      {/* Top Bar */}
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
      
      {/* Main Header */}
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

            {/* Search Bar */}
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

            {/* Right Actions */}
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

              <Button variant="ghost" className="md:hidden text-white" onClick={() => setMobileMenuOpen(true)} data-testid="mobile-menu-btn">
                <Menu className="h-6 w-6" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Gold Border */}
      <div className="h-[2px] bg-gold" />
      
      {/* Main Navigation with Mega Menu */}
      <nav className="bg-navy-light relative">
        <div className="container mx-auto px-4">
          <ul className="hidden md:flex items-center justify-center">
            <li>
              <Link 
                to="/" 
                className="text-white hover:text-gold transition-colors font-medium px-4 py-4 inline-block" 
                data-testid="nav-home"
              >
                Home
              </Link>
            </li>
            
            {/* Products with Mega Menu */}
            <li 
              className="relative"
              onMouseEnter={() => setMegaMenuOpen(true)}
              onMouseLeave={() => setMegaMenuOpen(false)}
            >
              <button 
                className={`flex items-center gap-1 text-white hover:text-gold transition-colors font-medium px-4 py-4 ${megaMenuOpen ? 'text-gold' : ''}`}
                data-testid="nav-products-mega"
              >
                Products
                <ChevronDown className={`h-4 w-4 transition-transform ${megaMenuOpen ? 'rotate-180 text-gold' : ''}`} />
              </button>
              
              {/* Mega Menu Dropdown */}
              {megaMenuOpen && categories.length > 0 && (
                <MegaMenu categories={categories} onClose={() => setMegaMenuOpen(false)} />
              )}
            </li>

            {/* Category Quick Links */}
            {categories.slice(0, 4).map(cat => (
              <li key={cat.id}>
                <Link 
                  to={`/products?category=${cat.id}`} 
                  className="text-white hover:text-gold transition-colors px-4 py-4 inline-block" 
                  data-testid={`nav-category-${cat.name.toLowerCase()}`}
                >
                  {cat.name}
                </Link>
              </li>
            ))}

            <li>
              <Link 
                to="/contact" 
                className="text-white hover:text-gold transition-colors font-medium px-4 py-4 inline-block" 
                data-testid="nav-contact"
              >
                Contact
              </Link>
            </li>
          </ul>
        </div>
      </nav>
      
      {/* Bottom Gold Border */}
      <div className="h-[2px] bg-gold" />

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
