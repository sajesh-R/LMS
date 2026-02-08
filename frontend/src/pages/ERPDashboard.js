import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import axios from 'axios';
import { toast } from 'sonner';
import {
  Package, FileText, Users, ShoppingCart, DollarSign, AlertTriangle,
  TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, BarChart3,
  PieChart, Calendar, Download, RefreshCw, ChevronRight, Eye,
  Loader2, CheckCircle, XCircle, Clock, Truck, CreditCard, Building,
  Settings, Grid, Receipt, ClipboardList, UserCheck, Box
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// KPI Card Component
const KPICard = ({ title, value, subtitle, icon: Icon, trend, trendValue, color = "gold", onClick }) => {
  const colorClasses = {
    gold: "bg-gold/10 text-gold border-gold/20",
    green: "bg-green-50 text-green-600 border-green-200",
    red: "bg-red-50 text-red-600 border-red-200",
    blue: "bg-blue-50 text-blue-600 border-blue-200",
    orange: "bg-orange-50 text-orange-600 border-orange-200",
    purple: "bg-purple-50 text-purple-600 border-purple-200"
  };

  return (
    <Card 
      className={`border-2 ${colorClasses[color]} cursor-pointer hover:shadow-lg transition-all`}
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground font-medium">{title}</p>
            <p className="text-2xl font-bold mt-1">{value}</p>
            {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
          </div>
          <div className={`p-2 rounded-lg ${colorClasses[color]}`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
        {trend && (
          <div className={`flex items-center mt-2 text-xs ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
            {trend === 'up' ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            <span className="ml-1">{trendValue}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// Simple Bar Chart Component
const SimpleBarChart = ({ data, height = 200 }) => {
  if (!data || data.length === 0) return <div className="text-center py-8 text-muted-foreground">No data available</div>;
  
  const maxValue = Math.max(...data.map(d => d.revenue || 0));
  
  return (
    <div className="flex items-end justify-between gap-2" style={{ height }}>
      {data.map((item, index) => {
        const barHeight = maxValue > 0 ? ((item.revenue || 0) / maxValue) * (height - 40) : 0;
        return (
          <div key={index} className="flex flex-col items-center flex-1">
            <div 
              className="w-full bg-gradient-to-t from-gold to-gold-light rounded-t-md transition-all hover:opacity-80"
              style={{ height: Math.max(barHeight, 4) }}
              title={`AED ${(item.revenue || 0).toLocaleString()}`}
            />
            <span className="text-xs text-muted-foreground mt-2 truncate w-full text-center">
              {item.month?.split(' ')[0] || ''}
            </span>
          </div>
        );
      })}
    </div>
  );
};

// Simple Pie Chart Component (using CSS)
const SimplePieChart = ({ data }) => {
  if (!data || data.length === 0) return <div className="text-center py-8 text-muted-foreground">No data available</div>;
  
  const total = data.reduce((sum, item) => sum + item.count, 0);
  const colors = {
    new: '#3b82f6',
    confirmed: '#22c55e',
    processing: '#a855f7',
    ready_to_ship: '#f59e0b',
    shipped: '#6366f1',
    delivered: '#10b981',
    invoiced: '#14b8a6',
    closed: '#64748b',
    cancelled: '#ef4444',
    pending: '#f59e0b'
  };

  return (
    <div className="flex items-center gap-4">
      <div className="relative w-32 h-32">
        <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
          {data.reduce((acc, item, index) => {
            const percentage = (item.count / total) * 100;
            const offset = acc.offset;
            acc.elements.push(
              <circle
                key={index}
                cx="50"
                cy="50"
                r="40"
                fill="transparent"
                stroke={colors[item.status] || '#94a3b8'}
                strokeWidth="20"
                strokeDasharray={`${percentage * 2.51} 251`}
                strokeDashoffset={-offset * 2.51}
                className="transition-all hover:opacity-80"
              />
            );
            acc.offset += percentage;
            return acc;
          }, { elements: [], offset: 0 }).elements}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-lg font-bold">{total}</span>
        </div>
      </div>
      <div className="flex flex-col gap-1 text-xs">
        {data.map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: colors[item.status] || '#94a3b8' }}
            />
            <span className="capitalize">{item.status}</span>
            <span className="text-muted-foreground">({item.count})</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// Main ERP Dashboard Component
const ERPDashboard = () => {
  const { user, getAuthHeaders } = useApp();
  const navigate = useNavigate();
  const [kpis, setKpis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recentOrders, setRecentOrders] = useState([]);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }
    fetchDashboardData();
  }, [user, navigate]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [kpisRes, ordersRes] = await Promise.all([
        axios.get(`${API}/erp/dashboard/kpis`, { headers: getAuthHeaders() }),
        axios.get(`${API}/dashboard/recent-orders?limit=5`, { headers: getAuthHeaders() })
      ]);
      setKpis(kpisRes.data);
      setRecentOrders(ordersRes.data);
    } catch (e) {
      toast.error('Failed to load dashboard data');
    }
    setLoading(false);
  };

  if (loading || !kpis) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gold" />
      </div>
    );
  }

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-blue-100 text-blue-800',
    processing: 'bg-purple-100 text-purple-800',
    shipped: 'bg-indigo-100 text-indigo-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800'
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-navy">ERP Dashboard</h1>
            <p className="text-muted-foreground">Overview of your business performance</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={fetchDashboardData}>
              <RefreshCw className="h-4 w-4 mr-2" /> Refresh
            </Button>
            <Badge className="bg-gold text-navy-dark">Admin</Badge>
          </div>
        </div>

        {/* KPI Grid - Row 1: Orders */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <KPICard
            title="Total Orders"
            value={kpis.total_orders}
            icon={ShoppingCart}
            color="blue"
            onClick={() => navigate('/admin/orders')}
          />
          <KPICard
            title="Pending Orders"
            value={kpis.pending_orders}
            icon={Clock}
            color="orange"
            onClick={() => navigate('/admin/orders?status=pending')}
          />
          <KPICard
            title="Completed"
            value={kpis.completed_orders}
            icon={CheckCircle}
            color="green"
          />
          <KPICard
            title="Cancelled"
            value={kpis.cancelled_orders}
            icon={XCircle}
            color="red"
          />
        </div>

        {/* KPI Grid - Row 2: Financial */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <KPICard
            title="Total Revenue"
            value={`AED ${kpis.total_revenue?.toLocaleString()}`}
            subtitle="From completed orders"
            icon={DollarSign}
            color="gold"
          />
          <KPICard
            title="Paid Amount"
            value={`AED ${kpis.paid_amount?.toLocaleString()}`}
            icon={CreditCard}
            color="green"
          />
          <KPICard
            title="Outstanding"
            value={`AED ${kpis.unpaid_amount?.toLocaleString()}`}
            subtitle="Unpaid / Pending"
            icon={AlertTriangle}
            color={kpis.unpaid_amount > 0 ? "red" : "green"}
          />
        </div>

        {/* KPI Grid - Row 3: Products & Customers */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <KPICard
            title="Total Products"
            value={kpis.total_products}
            icon={Package}
            color="blue"
            onClick={() => navigate('/admin/products')}
          />
          <KPICard
            title="Low Stock"
            value={kpis.low_stock_products}
            icon={AlertTriangle}
            color={kpis.low_stock_products > 0 ? "orange" : "green"}
            onClick={() => navigate('/admin/erp/reports?type=stock')}
          />
          <KPICard
            title="Total Customers"
            value={kpis.total_customers}
            icon={Users}
            color="purple"
            onClick={() => navigate('/admin/customers')}
          />
          <KPICard
            title="New (30 days)"
            value={kpis.new_customers_30_days}
            icon={UserCheck}
            color="green"
          />
        </div>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          {/* Monthly Revenue Chart */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-gold" />
                Monthly Revenue
              </CardTitle>
              <CardDescription>Last 6 months</CardDescription>
            </CardHeader>
            <CardContent>
              <SimpleBarChart data={kpis.monthly_revenue} height={180} />
            </CardContent>
          </Card>

          {/* Order Status Distribution */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <PieChart className="h-5 w-5 text-gold" />
                Order Status Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <SimplePieChart data={kpis.order_status_distribution} />
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions & Recent Orders */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link to="/admin/products" className="block">
                <Button variant="outline" className="w-full justify-start">
                  <Package className="h-4 w-4 mr-3" /> Manage Products
                </Button>
              </Link>
              <Link to="/admin/orders" className="block">
                <Button variant="outline" className="w-full justify-start">
                  <ShoppingCart className="h-4 w-4 mr-3" /> View Orders
                </Button>
              </Link>
              <Link to="/admin/erp/invoices" className="block">
                <Button variant="outline" className="w-full justify-start">
                  <Receipt className="h-4 w-4 mr-3" /> Invoice Management
                </Button>
              </Link>
              <Link to="/admin/erp/customers" className="block">
                <Button variant="outline" className="w-full justify-start">
                  <Users className="h-4 w-4 mr-3" /> Customer ERP View
                </Button>
              </Link>
              <Link to="/admin/erp/reports" className="block">
                <Button variant="outline" className="w-full justify-start">
                  <ClipboardList className="h-4 w-4 mr-3" /> Reports
                </Button>
              </Link>
              <Link to="/admin/erp/settings" className="block">
                <Button variant="outline" className="w-full justify-start">
                  <Settings className="h-4 w-4 mr-3" /> ERP Settings
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Recent Orders */}
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Recent Orders</CardTitle>
              <Link to="/admin/orders">
                <Button variant="ghost" size="sm">
                  View All <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentOrders.slice(0, 5).map((order) => (
                  <div key={order.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-sm">{order.order_number}</p>
                      <p className="text-xs text-muted-foreground">
                        {order.shipping_address?.full_name} • {new Date(order.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge className={statusColors[order.status] || 'bg-gray-100'}>
                        {order.status}
                      </Badge>
                      <span className="font-semibold text-gold">AED {order.total?.toFixed(2)}</span>
                    </div>
                  </div>
                ))}
                {recentOrders.length === 0 && (
                  <p className="text-center py-8 text-muted-foreground">No recent orders</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Invoice & Stock Alerts Row */}
        <div className="grid md:grid-cols-2 gap-6 mt-6">
          {/* Invoice Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Receipt className="h-5 w-5 text-gold" />
                Invoice Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <p className="text-2xl font-bold text-blue-600">{kpis.total_invoices}</p>
                  <p className="text-xs text-muted-foreground">Total</p>
                </div>
                <div className="text-center p-4 bg-orange-50 rounded-lg">
                  <p className="text-2xl font-bold text-orange-600">{kpis.unpaid_invoices}</p>
                  <p className="text-xs text-muted-foreground">Unpaid</p>
                </div>
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <p className="text-2xl font-bold text-red-600">{kpis.overdue_invoices}</p>
                  <p className="text-xs text-muted-foreground">Overdue</p>
                </div>
              </div>
              <Link to="/admin/erp/invoices" className="block mt-4">
                <Button className="w-full bg-gold hover:bg-gold-dark text-navy-dark">
                  Manage Invoices
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Stock Value & Alerts */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Box className="h-5 w-5 text-gold" />
                Inventory Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Stock Value</p>
                    <p className="text-xl font-bold text-green-600">AED {kpis.total_stock_value?.toLocaleString()}</p>
                  </div>
                  <DollarSign className="h-8 w-8 text-green-400" />
                </div>
                
                {kpis.low_stock_products > 0 || kpis.out_of_stock_products > 0 ? (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-center gap-2 text-red-600 mb-2">
                      <AlertTriangle className="h-4 w-4" />
                      <span className="font-medium">Stock Alerts</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Low Stock Items: <strong>{kpis.low_stock_products}</strong></span>
                      <span>Out of Stock: <strong>{kpis.out_of_stock_products}</strong></span>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center gap-2 text-green-600">
                      <CheckCircle className="h-4 w-4" />
                      <span className="font-medium">All products well stocked</span>
                    </div>
                  </div>
                )}

                <Link to="/admin/erp/reports?type=stock">
                  <Button variant="outline" className="w-full">
                    View Stock Report
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ERPDashboard;
