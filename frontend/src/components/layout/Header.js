import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { ShoppingCart, User, Menu, Search, LayoutDashboard, Phone, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';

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
      <div className="h-1 gold-border-animate" />
      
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
      
      <div className="bg-navy py-4">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between gap-4">
            <Link to="/" className="flex items-center gap-2" data-testid="logo-link">
              <div className="text-2xl font-bold text-gold">GPGT</div>
              <div className="hidden md:block text-white text-xs leading-tight">
                <div>Grand Palace</div>
                <div className="text-gold/80">General Trading</div>
              </div>
            </Link>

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

      <div className="h-[2px] bg-gold" />
      <nav className="bg-navy-light py-3">
        <div className="container mx-auto px-4">
          <ul className="hidden md:flex items-center justify-center gap-6">
            <li><Link to="/" className="text-white hover:text-gold transition-colors font-medium" data-testid="nav-home">Home</Link></li>
            <li><Link to="/products" className="text-white hover:text-gold transition-colors font-medium" data-testid="nav-products">Products</Link></li>
            {categories.slice(0, 6).map(cat => (
              <li key={cat.id}>
                <Link to={`/products?category=${cat.id}`} className="text-white hover:text-gold transition-colors" data-testid={`nav-category-${cat.name.toLowerCase()}`}>
                  {cat.name}
                </Link>
              </li>
            ))}
            <li><Link to="/contact" className="text-white hover:text-gold transition-colors font-medium" data-testid="nav-contact">Contact</Link></li>
          </ul>
        </div>
      </nav>
      <div className="h-[2px] bg-gold" />

      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="bg-navy border-gold">
          <SheetHeader>
            <SheetTitle className="text-gold text-left">Menu</SheetTitle>
          </SheetHeader>
          <div className="mt-6 space-y-4">
            <form onSubmit={handleSearch} className="relative">
              <Input type="text" placeholder="Search..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="bg-navy-light border-navy-light text-white" />
            </form>
            <nav className="space-y-2">
              <Link to="/" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-white hover:text-gold">Home</Link>
              <Link to="/products" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-white hover:text-gold">All Products</Link>
              {categories.map(cat => (
                <Link key={cat.id} to={`/products?category=${cat.id}`} onClick={() => setMobileMenuOpen(false)} className="block py-2 text-white hover:text-gold pl-4">{cat.name}</Link>
              ))}
              <Separator className="bg-navy-light" />
              {user ? (
                <>
                  <Link to="/account" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-white hover:text-gold">My Account</Link>
                  {user.role === 'admin' && <Link to="/admin" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-gold hover:text-gold-light">Admin Panel</Link>}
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

export default Header;
