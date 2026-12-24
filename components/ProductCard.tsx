
import React, { useState } from 'react';
import { Product, SwaddleDiscountConfig } from '../types';
import { ShoppingBag, Sparkles, Loader2, Check, Clock } from 'lucide-react';
import { usesSeparateBlanketStock, getBlanketVariantStock, getBlanketTotalDisplayStock, getSwaddlePricing, formatRMPrice, getBirthdayEditionCountdown } from '../constants';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product, quantity: number) => void;
  onClick: (product: Product) => void;
  index?: number;
  swaddleDiscountConfig?: SwaddleDiscountConfig;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart, onClick, swaddleDiscountConfig }) => {
  const swaddlePricing = getSwaddlePricing(product, swaddleDiscountConfig);
  const birthdayCountdown = getBirthdayEditionCountdown(product);
  const [addState, setAddState] = useState<'idle' | 'loading' | 'success'>('idle');

  const separateBlanket = usesSeparateBlanketStock(product);
  const babyStock = separateBlanket ? getBlanketVariantStock(product, 'baby') : 0;
  const adultStock = separateBlanket ? getBlanketVariantStock(product, 'adult') : 0;
  const stock = separateBlanket ? getBlanketTotalDisplayStock(product) : (product.stock || 0);
  const isLuggage = Boolean((product.collection && product.collection.toLowerCase().includes('luggage')) || (product.category && product.category.toLowerCase().includes('luggage')));
  const isBlanket = !isLuggage && (!product.collection || product.collection === 'Blankets' || product.collection.toLowerCase().includes('blanket') || (product.category && product.category.toLowerCase().includes('blanket')));
  
  const isPreOrder = isLuggage || (stock <= 0 && isBlanket) || Boolean((product as any).isPreOrder) || (product.badge || '').toLowerCase().includes('pre-order');
  const isSoldOut = stock <= 0 && !isBlanket && !isLuggage && !isPreOrder;
  const isLowStock = !isPreOrder && stock > 0 && stock <= 5;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (addState !== 'idle') return;
    if (product.hasSizes) {
      onClick(product);
      return;
    }
    
    setAddState('loading');
    setTimeout(() => {
      onAddToCart(product, 1);
      setAddState('success');
      setTimeout(() => setAddState('idle'), 2000);
    }, 600);
  };

  const descriptionPreview = product.description 
    ? product.description.split('.')[0] + '.' 
    : '';

  return (
    <div className="group relative w-full flex flex-col items-center">
      <div onClick={() => onClick(product)} className="relative w-full aspect-[3/4] mx-auto max-w-sm transition-transform duration-500 hover:-translate-y-2 cursor-pointer">
        <div className="absolute top-4 -right-4 w-full h-full bg-brand-latte/20 rounded-[30px] -rotate-2 transition-transform duration-500 group-hover:rotate-0 group-hover:translate-x-2 group-hover:translate-y-2"></div>
        <div className="absolute -bottom-4 -left-4 w-full h-full bg-brand-pink/10 rounded-[30px] rotate-2 transition-transform duration-500 group-hover:rotate-0 group-hover:-translate-x-2 group-hover:-translate-y-2"></div>
        <div className="relative w-full h-full bg-white rounded-[24px] overflow-hidden shadow-2xl shadow-brand-latte/10 ring-1 ring-black/5 flex flex-col">
           <div className="w-full h-full overflow-hidden p-3 bg-white relative">
              <div className="w-full h-full overflow-hidden rounded-[16px] relative">
                {/* Removed grayscale and opacity logic to make product clear */}
                {product.image ? (
                  <img src={product.image} alt={product.name} loading="lazy" className="w-full h-full object-cover transition-transform duration-[1.5s] ease-in-out group-hover:scale-110" />
                ) : (
                  <div className="w-full h-full bg-brand-pink/5 flex flex-col items-center justify-center text-gray-400 p-4 text-center border border-brand-latte/20">
                    <Sparkles size={24} className="text-brand-gold/60 mb-2 animate-pulse" />
                    <span className="font-serif text-xs text-gray-500 font-medium">Photo Coming Soon</span>
                  </div>
                )}
                
                {swaddlePricing.hasDiscount && !isSoldOut && (
                  <div className="absolute top-3 left-3 z-20 pointer-events-none">
                    <span className="inline-block px-2.5 py-1 bg-brand-flamingo text-white text-[9px] font-bold uppercase tracking-wider rounded-full shadow-md">
                      {swaddlePricing.label}
                    </span>
                  </div>
                )}

                {birthdayCountdown && !isSoldOut && (
                  <div className="absolute top-3 left-3 z-20 pointer-events-none">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-brand-gold text-white text-[9px] font-bold uppercase tracking-wider rounded-full shadow-md">
                      <Clock size={10} />
                      {birthdayCountdown.label}
                    </span>
                  </div>
                )}
                
                {isPreOrder ? (
                  // Center position. Restored to text-[10px] for better visibility as requested.
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none">
                    <div className="px-3 py-1.5 bg-white/90 backdrop-blur-[2px] border border-brand-gold/30 rounded-full shadow-sm">
                      <span className="font-serif text-[10px] text-brand-gold font-bold uppercase tracking-widest flex items-center gap-1.5 whitespace-nowrap">
                         <Clock size={12} /> Pre-order
                      </span>
                    </div>
                  </div>
                ) : isSoldOut ? (
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none">
                    <div className="px-3 py-1.5 bg-white/90 backdrop-blur-[2px] border border-red-200 rounded-full shadow-sm">
                      <span className="font-serif text-[10px] text-red-500 font-bold uppercase tracking-widest flex items-center gap-1.5 whitespace-nowrap">
                         Sold Out
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
                )}
              </div>
           </div>
           
           <div className="absolute bottom-3 right-3 md:bottom-5 md:right-5 z-30 transform transition-all duration-300 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100">
             <button onClick={handleAddToCart} disabled={addState !== 'idle' || isSoldOut} className={`p-3 md:p-4 rounded-full shadow-lg transition-all active:scale-95 flex items-center justify-center group/btn ${addState === 'success' ? 'bg-brand-green text-white' : isPreOrder ? 'bg-brand-gold text-white hover:bg-brand-flamingo' : isSoldOut ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-brand-flamingo text-white md:hover:bg-brand-gold'}`} aria-label={isPreOrder ? "Pre-order now" : isSoldOut ? "Sold out" : "Add to cart"}>
               {addState === 'loading' ? (<Loader2 size={18} className="animate-spin" />) : addState === 'success' ? (<Check size={18} strokeWidth={2} />) : isSoldOut ? (<span className="text-[10px] font-bold px-1 text-gray-400">SOLD OUT</span>) : (<ShoppingBag size={18} strokeWidth={1.5} className="md:group-hover/btn:animate-bounce" />)}
             </button>
           </div>
        </div>
      </div>
      <div className="mt-6 md:mt-10 text-center px-4 relative z-10 cursor-pointer" onClick={() => onClick(product)}>
        <h3 className="font-serif text-3xl text-gray-900 mb-2 group-hover:text-brand-flamingo transition-colors duration-300">{product.name}</h3>
        <p className="font-script text-2xl text-brand-gold mb-3 -mt-1 flex items-center justify-center gap-2">
          <Sparkles size={12} className="opacity-50" />
          {(!product.collection || product.collection === 'Blankets') 
            ? 'Blanket Collection' 
            : product.collection.toLowerCase().includes('luggage') 
            ? 'Luggage Cover Collection' 
            : product.collection}
          <Sparkles size={12} className="opacity-50" />
        </p>
        <p className="font-serif text-gray-500 mb-4 max-w-[250px] mx-auto text-sm leading-relaxed line-clamp-2 opacity-80">{descriptionPreview}</p>
        <div className="flex flex-col items-center gap-2">
          <div className={`inline-flex items-center gap-2 px-5 py-1.5 rounded-full border bg-white shadow-sm transition-colors ${swaddlePricing.hasDiscount ? 'border-brand-flamingo/40' : 'border-brand-latte/30 group-hover:border-brand-flamingo/30'}`}>
            {swaddlePricing.hasDiscount ? (
              <>
                <span className="font-sans text-xs text-gray-400 line-through tracking-wide">
                  RM {formatRMPrice(swaddlePricing.originalPrice)}
                </span>
                <span className="font-sans font-bold text-sm tracking-widest text-brand-flamingo">
                  RM {formatRMPrice(swaddlePricing.finalPrice)}
                </span>
              </>
            ) : (
              <span className="font-sans font-bold text-sm tracking-widest text-gray-900">
                {product.hasSizes && (product.babyPrice || product.adultPrice)
                  ? (product.babyPrice && product.adultPrice && product.babyPrice !== product.adultPrice
                      ? `RM ${product.babyPrice} – RM ${product.adultPrice}`
                      : `RM ${product.babyPrice || product.adultPrice || product.price}`)
                  : `RM ${product.price}`}
              </span>
            )}
          </div>
          
          {/* Birthday Edition December Countdown Caption */}
          {birthdayCountdown && (
            <span className="inline-flex items-center gap-1 font-serif italic text-[11px] text-brand-gold mt-0.5 font-medium">
              <Clock size={10} />
              Birthday Edition • Ends 31 Dec
            </span>
          )}

          {/* Updated Text Description for Pre-orders */}
          {isPreOrder ? (
            <span className="font-serif italic text-[10px] md:text-xs text-brand-gold mt-1 font-medium">
              {isLuggage ? 'Pre-Order Open' : 'Sold Out • Pre-order ships in 2 weeks'}
            </span>
          ) : isSoldOut ? (
            <span className="font-serif italic text-[10px] md:text-xs text-red-500 mt-1 font-medium">
              Temporarily Sold Out
            </span>
          ) : separateBlanket && (babyStock <= 0 || adultStock <= 0 || babyStock <= 5 || adultStock <= 5) ? (
            <span className="font-serif italic text-[11px] text-brand-flamingo mt-1">
              Baby: {babyStock <= 0 ? 'Pre-order' : `${babyStock} left`} • Adult: {adultStock <= 0 ? 'Pre-order' : `${adultStock} left`}
            </span>
          ) : isLowStock && (
            <span className="font-serif italic text-xs text-brand-flamingo mt-1 animate-pulse">
              Only {stock} left
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
