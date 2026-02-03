import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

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

export default ProductCard;
