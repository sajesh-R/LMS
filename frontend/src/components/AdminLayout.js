import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard, Package, ShoppingCart, Users, FolderTree, Settings,
  Receipt, ClipboardList, UserCog, ChevronLeft, ChevronRight, LogOut,
  Menu, X, Building, Bell, Search, Box
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const menuConfig = [
  {
    section: 'Main',
    items: [
      { icon: LayoutDashboard, label: 'Dashboard', path: '/admin', exact: true },
    ]
  },
  {
    section: 'Shop Management',
    items: [
      { icon: ShoppingCart, label: 'Orders', path: '/admin/orders' },
      { icon: Package, label: 'Products', path: '/admin/products' },
      { icon: FolderTree, label: 'Categories', path: '/admin/categories' },
    ]
  },
  {
    section: 'ERP / Finance',
    items: [
      { icon: Receipt, label: 'Invoices', path: '/admin/erp/invoices' },
      { icon: ClipboardList, label: 'Reports', path: '/admin/erp/reports' },
      { icon: UserCog, label: 'Customers', path: '/admin/erp/customers' },
    ]
  },
  {
    section: 'Settings',
    items: [
      { icon: Settings, label: 'General Settings', path: '/admin/settings' },
      { icon: Building, label: 'ERP Settings', path: '/admin/erp/settings' },
    ]
  }
];

function getInitial(user) {
  if (user && user.name && user.name.length > 0) {
    return user.name.charAt(0);
  }
  return 'A';
}

function getName(user) {
  if (user && user.name) {
    return user.name;
  }
  return 'Admin';
}

function getEmail(user) {
  if (user && user.email) {
    return user.email;
  }
  return '';
}

function MenuItem({ item, isActive, collapsed, onNavigate }) {
  const Icon = item.icon;
  
  return (
    <Link
      to={item.path}
      onClick={onNavigate}
      className={cn(
        'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200',
        isActive ? 'bg-gold/20 text-gold border-l-4 border-gold -ml-0.5 pl-3' : 'text-gray-300 hover:text-white hover:bg-white/10',
        collapsed && 'justify-center px-2'
      )}
      title={collapsed ? item.label : undefined}
    >
      <Icon className={cn('h-5 w-5 flex-shrink-0', isActive && 'text-gold')} />
      {!collapsed && <span className="flex-1 font-medium">{item.label}</span>}
    </Link>
  );
}

function SidebarSection({ section, collapsed, currentPath, onNavigate }) {
  return (
    <div className="mb-6">
      {!collapsed && (
        <h3 className="px-3 mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
          {section.section}
        </h3>
      )}
      <ul className="space-y-1">
        {section.items.map((item, idx) => {
          const isActive = item.exact 
            ? currentPath === item.path 
            : currentPath.startsWith(item.path);
          return (
            <li key={idx}>
              <MenuItem 
                item={item} 
                isActive={isActive} 
                collapsed={collapsed}
                onNavigate={onNavigate}
              />
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function AdminLayout({ children, title, subtitle }) {
  const { user, logout } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Desktop Sidebar */}
      <aside className={cn(
        'hidden lg:block fixed left-0 top-0 bottom-0 bg-navy z-40 transition-all duration-300 shadow-xl',
        sidebarCollapsed ? 'w-20' : 'w-64'
      )}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className={cn(
            'flex items-center gap-3 px-4 py-5 border-b border-navy-light/20',
            sidebarCollapsed && 'justify-center px-2'
          )}>
            <div className="w-10 h-10 bg-gold rounded-lg flex items-center justify-center">
              <Building className="h-6 w-6 text-navy-dark" />
            </div>
            {!sidebarCollapsed && (
              <div>
                <h1 className="font-bold text-white text-lg leading-tight">GPGT</h1>
                <p className="text-xs text-gray-400">Admin Panel</p>
              </div>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto py-4 px-3">
            {menuConfig.map((section, idx) => (
              <SidebarSection 
                key={idx} 
                section={section} 
                collapsed={sidebarCollapsed}
                currentPath={location.pathname}
                onNavigate={closeMobileMenu}
              />
            ))}
          </nav>

          {/* User Section */}
          <div className={cn(
            'border-t border-navy-light/20 p-4',
            sidebarCollapsed && 'px-2'
          )}>
            {!sidebarCollapsed ? (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gold/20 rounded-full flex items-center justify-center">
                  <span className="text-gold font-semibold">{getInitial(user)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{getName(user)}</p>
                  <p className="text-xs text-gray-400 truncate">{getEmail(user)}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-gray-400 hover:text-white hover:bg-white/10"
                  onClick={handleLogout}
                  title="Logout"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <Button
                variant="ghost"
                size="icon"
                className="w-full text-gray-400 hover:text-white hover:bg-white/10"
                onClick={handleLogout}
                title="Logout"
              >
                <LogOut className="h-5 w-5" />
              </Button>
            )}
          </div>

          {/* Collapse Toggle */}
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="absolute -right-3 top-20 w-6 h-6 bg-navy border border-navy-light/30 rounded-full flex items-center justify-center text-gray-400 hover:text-white hover:bg-navy-light transition-colors"
          >
            {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={closeMobileMenu}
        />
      )}

      {/* Mobile Sidebar */}
      <aside className={cn(
        'lg:hidden fixed left-0 top-0 bottom-0 w-64 bg-navy z-50 transform transition-transform duration-300 shadow-xl',
        mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between px-4 py-5 border-b border-navy-light/20">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gold rounded-lg flex items-center justify-center">
                <Building className="h-6 w-6 text-navy-dark" />
              </div>
              <div>
                <h1 className="font-bold text-white text-lg">GPGT</h1>
                <p className="text-xs text-gray-400">Admin Panel</p>
              </div>
            </div>
            <button onClick={closeMobileMenu} className="text-gray-400 hover:text-white">
              <X className="h-6 w-6" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto py-4 px-3">
            {menuConfig.map((section, idx) => (
              <SidebarSection 
                key={idx} 
                section={section} 
                collapsed={false}
                currentPath={location.pathname}
                onNavigate={closeMobileMenu}
              />
            ))}
          </nav>

          <div className="border-t border-navy-light/20 p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gold/20 rounded-full flex items-center justify-center">
                <span className="text-gold font-semibold">{getInitial(user)}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{getName(user)}</p>
                <p className="text-xs text-gray-400 truncate">{getEmail(user)}</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="text-gray-400 hover:text-white"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className={cn(
        'flex-1 transition-all duration-300',
        sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-64'
      )}>
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 px-4 lg:px-6 py-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                onClick={() => setMobileMenuOpen(true)}
              >
                <Menu className="h-6 w-6" />
              </Button>
              
              <div>
                {title && <h1 className="text-xl font-bold text-navy">{title}</h1>}
                {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden md:flex relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search..." className="pl-10 w-64 bg-gray-50 border-gray-200" />
              </div>
              
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </Button>

              <Link to="/">
                <Button variant="outline" size="sm" className="hidden sm:flex">
                  <Box className="h-4 w-4 mr-2" />
                  View Store
                </Button>
              </Link>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-4 lg:p-6">
          {children}
        </div>
      </main>
    </div>
  );
}

export default AdminLayout;
