import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { useApp } from '@/context/AppContext';
import { 
  ShoppingCart, ChevronRight, ChevronLeft, Check, AlertCircle, X,
  Minus, Plus, Package, Truck, Shield, Award, RefreshCw, Phone,
  Star, Heart, Share2, ZoomIn, Play, Info, FileText, Wrench,
  Box, Clock, MapPin, CreditCard, Headphones, CheckCircle2,
  ChevronDown, ChevronUp, HelpCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import ProductCard from '@/components/ProductCard';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Generate SEO-friendly product data
const generateProductMeta = (product) => {
  const brand = product.brand || 'Grand Palace';
  const category = product.category_name || 'Building Materials';
  
  return {
    metaTitle: `${product.name} | ${brand} - Buy Online UAE | Grand Palace`,
    metaDescription: `Buy ${product.name} from ${brand}. ${product.description?.slice(0, 100)}. Free delivery on orders above AED 500. Shop now!`,
    highlights: [
      'Premium quality materials for long-lasting durability',
      'Easy installation with standard UAE plumbing fittings',
      'Modern design suitable for residential & commercial use',
      'Water-efficient design helps reduce utility bills',
      'Backed by manufacturer warranty and after-sales support',
      'Fast delivery across all UAE Emirates'
    ],
    specifications: {
      'Brand': brand,
      'Model / SKU': product.sku || 'N/A',
      'Material': 'Premium Grade',
      'Color': 'White / Chrome',
      'Dimensions': 'Standard Size',
      'Installation Type': 'Floor Mounted / Wall Mounted',
      'Water Efficiency': 'Low Flow Technology',
      'Country of Origin': 'Imported'
    },
    boxContents: [
      'Main Product Unit',
      'Mounting Hardware & Fixtures',
      'Installation Manual',
      'Warranty Card'
    ],
    faqs: [
      { q: 'Is installation included with the purchase?', a: 'Installation service is available at an additional cost. Contact our team for professional installation support across UAE.' },
      { q: 'What is the warranty period?', a: 'This product comes with a 1-year manufacturer warranty covering manufacturing defects. Extended warranty options are available.' },
      { q: 'Is this compatible with UAE plumbing standards?', a: 'Yes, this product is fully compatible with standard UAE plumbing connections and fittings.' },
      { q: 'What is the delivery time?', a: 'Standard delivery takes 2-5 business days within UAE. Express delivery options are available for urgent orders.' },
      { q: 'Can I return the product if it does not fit?', a: 'Yes, we offer a 7-day return policy for unused products in original packaging. Please check dimensions before ordering.' }
    ]
  };
};

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, categories } = useApp();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [imageZoom, setImageZoom] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await axios.get(`${API}/products/${id}`);
        setProduct(res.data);
        
        // Fetch related products
        if (res.data.category) {
          const relatedRes = await axios.get(`${API}/products?category=${res.data.category}&limit=4`);
          setRelatedProducts(relatedRes.data.products?.filter(p => p.id !== id) || []);
        }
      } catch (e) {
        toast.error('Product not found');
      }
      setLoading(false);
    };
    fetchProduct();
    window.scrollTo(0, 0);
  }, [id]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="aspect-square skeleton rounded-xl" />
          <div className="space-y-4">
            <div className="h-8 w-48 skeleton rounded" />
            <div className="h-12 w-full skeleton rounded" />
            <div className="h-6 w-32 skeleton rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold">Product Not Found</h2>
        <Link to="/products">
          <Button className="mt-4 bg-gold text-navy-dark">Browse Products</Button>
        </Link>
      </div>
    );
  }

  const hasOffer = product.offer_price && product.offer_price < product.price;
  const displayPrice = hasOffer ? product.offer_price : product.price;
  const discount = hasOffer ? Math.round((1 - product.offer_price / product.price) * 100) : 0;
  const productMeta = generateProductMeta(product);
  
  // Generate multiple image views if only one exists
  const productImages = product.images?.length > 0 
    ? product.images 
    : ["https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?w=600"];

  const handleAddToCart = () => {
    addToCart(product.id, quantity);
    toast.success('Added to cart successfully!');
  };

  const handleBuyNow = () => {
    addToCart(product.id, quantity);
    navigate('/cart');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Breadcrumb */}
      <div className="bg-gray-50 border-b">
        <div className="container mx-auto px-4 py-3">
          <nav className="flex items-center gap-2 text-sm text-muted-foreground" data-testid="breadcrumb">
            <Link to="/" className="hover:text-gold transition-colors">Home</Link>
            <ChevronRight className="h-4 w-4" />
            <Link to="/products" className="hover:text-gold transition-colors">Products</Link>
            {product.category_name && (
              <>
                <ChevronRight className="h-4 w-4" />
                <Link to={`/products?category=${product.category}`} className="hover:text-gold transition-colors">
                  {product.category_name}
                </Link>
              </>
            )}
            <ChevronRight className="h-4 w-4" />
            <span className="text-navy font-medium line-clamp-1">{product.name}</span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Main Product Section */}
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          
          {/* PRODUCT MEDIA SECTION */}
          <div className="space-y-4">
            {/* Main Image */}
            <div 
              className="relative aspect-square rounded-xl overflow-hidden bg-white border cursor-zoom-in group"
              onClick={() => setImageZoom(true)}
            >
              <img 
                src={productImages[selectedImage]} 
                alt={product.name} 
                className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105" 
              />
              {hasOffer && (
                <Badge className="absolute top-4 left-4 bg-red-500 text-white text-lg px-4 py-2 font-bold">
                  {discount}% OFF
                </Badge>
              )}
              <div className="absolute top-4 right-4 flex flex-col gap-2">
                <button 
                  onClick={(e) => { e.stopPropagation(); setIsWishlisted(!isWishlisted); }}
                  className={`p-2 rounded-full bg-white shadow-md transition-colors ${isWishlisted ? 'text-red-500' : 'text-gray-400 hover:text-red-500'}`}
                >
                  <Heart className={`h-5 w-5 ${isWishlisted ? 'fill-current' : ''}`} />
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); navigator.share?.({ title: product.name, url: window.location.href }); }}
                  className="p-2 rounded-full bg-white shadow-md text-gray-400 hover:text-navy transition-colors"
                >
                  <Share2 className="h-5 w-5" />
                </button>
              </div>
              <div className="absolute bottom-4 right-4 p-2 rounded-full bg-white/80 text-gray-500">
                <ZoomIn className="h-5 w-5" />
              </div>
            </div>

            {/* Thumbnail Gallery */}
            {productImages.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {productImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                      selectedImage === idx ? 'border-gold ring-2 ring-gold/30' : 'border-gray-200 hover:border-gold'
                    }`}
                  >
                    <img src={img} alt={`View ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Image View Options */}
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><ZoomIn className="h-4 w-4" /> Click image to zoom</span>
            </div>
          </div>

          {/* PRODUCT INFO SECTION */}
          <div className="space-y-6">
            {/* Brand & SKU */}
            <div className="flex items-center gap-3 text-sm">
              <span className="text-navy font-medium">{product.brand || 'Grand Palace'}</span>
              <span className="text-muted-foreground">|</span>
              <span className="text-muted-foreground">SKU: {product.sku}</span>
            </div>

            {/* Product Title */}
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-navy leading-tight" data-testid="product-title">
                {product.name}
              </h1>
              {product.name_ar && (
                <p className="text-lg text-gold font-arabic mt-2" dir="rtl">{product.name_ar}</p>
              )}
            </div>

            {/* Rating Placeholder */}
            <div className="flex items-center gap-2">
              <div className="flex items-center">
                {[1,2,3,4,5].map(i => (
                  <Star key={i} className={`h-5 w-5 ${i <= 4 ? 'text-gold fill-gold' : 'text-gray-300'}`} />
                ))}
              </div>
              <span className="text-sm text-muted-foreground">(4.0) • 12 Reviews</span>
            </div>

            {/* PRICE & PURCHASE AREA */}
            <div className="bg-gray-50 rounded-xl p-6 space-y-4">
              <div className="flex items-end gap-4">
                <span className="text-4xl font-bold text-navy">AED {displayPrice?.toFixed(2)}</span>
                {hasOffer && (
                  <>
                    <span className="text-xl text-muted-foreground line-through">AED {product.price?.toFixed(2)}</span>
                    <Badge className="bg-green-500 text-white">Save AED {(product.price - product.offer_price).toFixed(2)}</Badge>
                  </>
                )}
              </div>
              <p className="text-sm text-muted-foreground">Inclusive of VAT</p>

              {/* Stock Status */}
              <div className="flex items-center gap-2">
                {product.stock > 10 ? (
                  <span className="flex items-center gap-2 text-green-600 font-medium">
                    <CheckCircle2 className="h-5 w-5" /> In Stock - Ready to Ship
                  </span>
                ) : product.stock > 0 ? (
                  <span className="flex items-center gap-2 text-orange-500 font-medium">
                    <AlertCircle className="h-5 w-5" /> Only {product.stock} left - Order soon!
                  </span>
                ) : (
                  <span className="flex items-center gap-2 text-red-500 font-medium">
                    <X className="h-5 w-5" /> Out of Stock
                  </span>
                )}
              </div>

              {/* Quantity Selector & Add to Cart */}
              {product.stock > 0 && (
                <div className="space-y-4 pt-4">
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-medium">Quantity:</span>
                    <div className="flex items-center border-2 border-gray-200 rounded-lg">
                      <button 
                        onClick={() => setQuantity(Math.max(1, quantity - 1))} 
                        className="p-3 hover:bg-gray-100 transition-colors"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-16 text-center font-bold text-lg">{quantity}</span>
                      <button 
                        onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} 
                        className="p-3 hover:bg-gray-100 transition-colors"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button 
                      size="lg" 
                      className="flex-1 bg-gold hover:bg-gold-dark text-navy-dark font-bold h-14 text-lg"
                      onClick={handleAddToCart}
                      data-testid="add-to-cart-btn"
                    >
                      <ShoppingCart className="h-5 w-5 mr-2" /> Add to Cart
                    </Button>
                    <Button 
                      size="lg" 
                      variant="outline"
                      className="flex-1 border-2 border-navy text-navy hover:bg-navy hover:text-white font-bold h-14 text-lg"
                      onClick={handleBuyNow}
                      data-testid="buy-now-btn"
                    >
                      Buy Now
                    </Button>
                  </div>

                  {/* CTA Microcopy */}
                  <p className="text-center text-sm text-green-600 font-medium">
                    Order within 2 hours for same-day dispatch
                  </p>
                </div>
              )}
            </div>

            {/* TRUST & CONVERSION ELEMENTS */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Truck className="h-5 w-5 text-gold" />
                <div className="text-sm">
                  <p className="font-medium text-navy">Free Delivery</p>
                  <p className="text-muted-foreground">Orders above AED 500</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Shield className="h-5 w-5 text-gold" />
                <div className="text-sm">
                  <p className="font-medium text-navy">Secure Payment</p>
                  <p className="text-muted-foreground">100% Protected</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Award className="h-5 w-5 text-gold" />
                <div className="text-sm">
                  <p className="font-medium text-navy">Authentic Product</p>
                  <p className="text-muted-foreground">Brand Warranty</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Headphones className="h-5 w-5 text-gold" />
                <div className="text-sm">
                  <p className="font-medium text-navy">After-Sales Support</p>
                  <p className="text-muted-foreground">Expert Assistance</p>
                </div>
              </div>
            </div>

            {/* PRODUCT HIGHLIGHTS */}
            <div className="border rounded-xl p-6">
              <h3 className="font-bold text-navy mb-4 flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-gold" /> Product Highlights
              </h3>
              <ul className="space-y-3">
                {productMeta.highlights.map((highlight, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm">
                    <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* DETAILED PRODUCT TABS */}
        <div className="mt-12">
          <Tabs defaultValue="description" className="w-full">
            <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent">
              <TabsTrigger value="description" className="rounded-none border-b-2 border-transparent data-[state=active]:border-gold data-[state=active]:text-gold px-6 py-4">
                Description
              </TabsTrigger>
              <TabsTrigger value="specifications" className="rounded-none border-b-2 border-transparent data-[state=active]:border-gold data-[state=active]:text-gold px-6 py-4">
                Specifications
              </TabsTrigger>
              <TabsTrigger value="delivery" className="rounded-none border-b-2 border-transparent data-[state=active]:border-gold data-[state=active]:text-gold px-6 py-4">
                Delivery & Returns
              </TabsTrigger>
              <TabsTrigger value="warranty" className="rounded-none border-b-2 border-transparent data-[state=active]:border-gold data-[state=active]:text-gold px-6 py-4">
                Warranty
              </TabsTrigger>
            </TabsList>

            {/* DETAILED PRODUCT DESCRIPTION */}
            <TabsContent value="description" className="mt-6">
              <div className="grid lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                  <div>
                    <h3 className="text-xl font-bold text-navy mb-4">Product Description</h3>
                    <div className="prose prose-gray max-w-none">
                      <p className="text-muted-foreground leading-relaxed">
                        {product.description || `Experience premium quality with the ${product.name}. Designed for the modern UAE home and commercial spaces, this product combines durability with elegant aesthetics. Crafted from high-grade materials, it ensures long-lasting performance even in demanding conditions.`}
                      </p>
                      <p className="text-muted-foreground leading-relaxed mt-4">
                        The thoughtful design makes installation straightforward, compatible with standard UAE plumbing systems. Whether you are renovating your bathroom, upgrading your kitchen, or working on a new construction project, this product delivers exceptional value and reliability.
                      </p>
                    </div>
                  </div>

                  {/* WHAT'S INCLUDED */}
                  <div>
                    <h3 className="text-xl font-bold text-navy mb-4 flex items-center gap-2">
                      <Box className="h-5 w-5 text-gold" /> What is Included in the Box
                    </h3>
                    <ul className="grid grid-cols-2 gap-3">
                      {productMeta.boxContents.map((item, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-sm">
                          <Check className="h-4 w-4 text-green-500" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* INSTALLATION & COMPATIBILITY */}
                  <div>
                    <h3 className="text-xl font-bold text-navy mb-4 flex items-center gap-2">
                      <Wrench className="h-5 w-5 text-gold" /> Installation & Compatibility
                    </h3>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <ul className="space-y-2 text-sm">
                        <li className="flex items-start gap-2">
                          <Check className="h-4 w-4 text-blue-500 mt-0.5" />
                          <span>Compatible with standard UAE plumbing connections</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Check className="h-4 w-4 text-blue-500 mt-0.5" />
                          <span>Professional installation service available upon request</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Check className="h-4 w-4 text-blue-500 mt-0.5" />
                          <span>Detailed installation manual included</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Info className="h-4 w-4 text-blue-500 mt-0.5" />
                          <span>For installation support, contact our team at +971 4 456 7890</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* SIDEBAR INFO */}
                <div className="space-y-6">
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Phone className="h-5 w-5 text-gold" /> Need Help?
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm">
                      <p className="text-muted-foreground">Our product experts are here to assist you.</p>
                      <Button variant="outline" className="w-full">
                        <Phone className="h-4 w-4 mr-2" /> Call +971 4 456 7890
                      </Button>
                      <Button variant="outline" className="w-full">
                        <Headphones className="h-4 w-4 mr-2" /> Request Callback
                      </Button>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <FileText className="h-5 w-5 text-gold" /> Documents
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                      <button className="w-full text-left p-2 hover:bg-gray-50 rounded flex items-center gap-2 text-navy">
                        <FileText className="h-4 w-4" /> Product Datasheet
                      </button>
                      <button className="w-full text-left p-2 hover:bg-gray-50 rounded flex items-center gap-2 text-navy">
                        <FileText className="h-4 w-4" /> Installation Guide
                      </button>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            {/* TECHNICAL SPECIFICATIONS */}
            <TabsContent value="specifications" className="mt-6">
              <div className="max-w-2xl">
                <h3 className="text-xl font-bold text-navy mb-6">Technical Specifications</h3>
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full">
                    <tbody>
                      {Object.entries(productMeta.specifications).map(([key, value], idx) => (
                        <tr key={key} className={idx % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                          <td className="px-4 py-3 font-medium text-navy w-1/3">{key}</td>
                          <td className="px-4 py-3 text-muted-foreground">{value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </TabsContent>

            {/* DELIVERY & RETURNS */}
            <TabsContent value="delivery" className="mt-6">
              <div className="max-w-2xl space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-navy mb-4 flex items-center gap-2">
                    <Truck className="h-5 w-5 text-gold" /> Delivery Information
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                      <MapPin className="h-5 w-5 text-gold mt-0.5" />
                      <div>
                        <p className="font-medium text-navy">Delivery Across UAE</p>
                        <p className="text-sm text-muted-foreground">Dubai, Abu Dhabi, Sharjah, Ajman, RAK, Fujairah, UAQ</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                      <Clock className="h-5 w-5 text-gold mt-0.5" />
                      <div>
                        <p className="font-medium text-navy">Estimated Delivery Time</p>
                        <p className="text-sm text-muted-foreground">2-5 business days (Express delivery available)</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                      <CreditCard className="h-5 w-5 text-gold mt-0.5" />
                      <div>
                        <p className="font-medium text-navy">Payment Options</p>
                        <p className="text-sm text-muted-foreground">Credit/Debit Card, Cash on Delivery (COD), Bank Transfer</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-navy mb-4 flex items-center gap-2">
                    <RefreshCw className="h-5 w-5 text-gold" /> Return Policy
                  </h3>
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-green-500" />
                        <span>7-day return window for unused products</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-green-500" />
                        <span>Product must be in original packaging</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-green-500" />
                        <span>Free returns for defective items</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-green-500" />
                        <span>Refund processed within 5-7 business days</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* WARRANTY & SUPPORT */}
            <TabsContent value="warranty" className="mt-6">
              <div className="max-w-2xl space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-navy mb-4 flex items-center gap-2">
                    <Shield className="h-5 w-5 text-gold" /> Warranty Coverage
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                      <Award className="h-5 w-5 text-gold mt-0.5" />
                      <div>
                        <p className="font-medium text-navy">1 Year Manufacturer Warranty</p>
                        <p className="text-sm text-muted-foreground">Covers manufacturing defects and material failures</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                      <Wrench className="h-5 w-5 text-gold mt-0.5" />
                      <div>
                        <p className="font-medium text-navy">Spare Parts Availability</p>
                        <p className="text-sm text-muted-foreground">Genuine spare parts available for 5+ years</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                      <MapPin className="h-5 w-5 text-gold mt-0.5" />
                      <div>
                        <p className="font-medium text-navy">Service Coverage</p>
                        <p className="text-sm text-muted-foreground">After-sales service available across all UAE Emirates</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* FAQ SECTION */}
        <div className="mt-12">
          <h3 className="text-xl font-bold text-navy mb-6 flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-gold" /> Frequently Asked Questions
          </h3>
          <Accordion type="single" collapsible className="w-full max-w-3xl">
            {productMeta.faqs.map((faq, idx) => (
              <AccordionItem key={idx} value={`faq-${idx}`}>
                <AccordionTrigger className="text-left text-navy hover:text-gold">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        {/* RELATED PRODUCTS */}
        {relatedProducts.length > 0 && (
          <div className="mt-12">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-navy">Related Products</h3>
              <Link to={`/products?category=${product.category}`} className="text-gold hover:text-gold-dark font-medium flex items-center gap-1">
                View All <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {relatedProducts.slice(0, 4).map(p => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Image Zoom Modal */}
      {imageZoom && (
        <div 
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setImageZoom(false)}
        >
          <button 
            className="absolute top-4 right-4 text-white hover:text-gold"
            onClick={() => setImageZoom(false)}
          >
            <X className="h-8 w-8" />
          </button>
          <img 
            src={productImages[selectedImage]} 
            alt={product.name} 
            className="max-w-full max-h-full object-contain"
          />
          {productImages.length > 1 && (
            <>
              <button 
                className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-white/20 rounded-full hover:bg-white/40"
                onClick={(e) => { e.stopPropagation(); setSelectedImage((selectedImage - 1 + productImages.length) % productImages.length); }}
              >
                <ChevronLeft className="h-8 w-8 text-white" />
              </button>
              <button 
                className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white/20 rounded-full hover:bg-white/40"
                onClick={(e) => { e.stopPropagation(); setSelectedImage((selectedImage + 1) % productImages.length); }}
              >
                <ChevronRight className="h-8 w-8 text-white" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default ProductDetailPage;
