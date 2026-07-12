import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Calendar, DollarSign, ArrowUpRight, CheckCircle, ShieldCheck, HelpCircle, Flame, RefreshCw, AlertCircle } from 'lucide-react';
import { Product, User } from '../types';

interface ProductsProps {
  products: Product[];
  user: User;
  onTriggerRefresh: () => void;
  activityProductsBlocked?: boolean;
}

export default function Products({ products, user, onTriggerRefresh, activityProductsBlocked = false }: ProductsProps) {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [buying, setBuying] = useState(false);
  const [buyError, setBuyError] = useState<string | null>(null);
  const [buySuccess, setBuySuccess] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<'simple' | 'activity'>('simple');

  // Simulated countdown clock tick towards next cycle dividend payout
  const [countdown, setCountdown] = useState({ hours: 23, minutes: 59, seconds: 59 });

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      // compute seconds to next minute / hour or simulate a simple counting clock
      const hours = 23 - now.getHours();
      const minutes = 59 - now.getMinutes();
      const seconds = 59 - now.getSeconds();
      setCountdown({ hours, minutes, seconds });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handlePurchase = async () => {
    if (!selectedProduct) return;
    setBuying(true);
    setBuyError(null);
    setBuySuccess(null);

    try {
      const response = await fetch('/api/products/invest', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gi_session_token')}`
        },
        body: JSON.stringify({ productId: selectedProduct.id })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Impossible d'effectuer la transaction.");
      }

      setBuySuccess(data.message);
      
      // Refresh user balance & active plans list on parent App
      setTimeout(() => {
        onTriggerRefresh();
        setSelectedProduct(null);
        setBuySuccess(null);
      }, 2500);

    } catch (err: any) {
      setBuyError(err.message || 'Liaison réseau au serveur impossible.');
    } finally {
      setBuying(false);
    }
  };

  const simpleProducts = products.filter(p => !p.category || p.category === 'simple');
  const activityProducts = products.filter(p => p.category === 'activity');

  const renderProductCard = (product: Product) => {
    const isBlocked = product.category === 'activity' && activityProductsBlocked;

    return (
      <motion.div
        key={product.id}
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className={`glass-panel p-5 rounded-3xl relative overflow-hidden flex flex-col justify-between glass-panel-hover border ${
          isBlocked 
            ? 'border-rose-500/10 bg-neutral-50/50 opacity-80' 
            : product.category === 'activity' 
              ? 'border-orange-500/15 shadow-orange-500/5' 
              : 'border-blue-500/10 shadow-blue-500/5'
        }`}
        id={`catalog-product-card-${product.id}`}
      >
        {/* Elegant premium corner accent or flag */}
        <div className={`absolute top-0 right-0 border-b border-l px-3 py-1 pb-1.5 text-[9px] uppercase font-mono tracking-widest rounded-bl-xl font-bold ${
          isBlocked
            ? 'bg-rose-500/10 border-rose-500/20 text-rose-600'
            : product.category === 'activity'
              ? 'bg-orange-500/10 border-orange-500/20 text-orange-600'
              : 'bg-blue-500/10 border-blue-500/20 text-blue-600'
        }`}>
          {isBlocked ? '🔒 FERMÉ' : product.badge || (product.category === 'activity' ? 'ACTIVITÉ' : 'SIMPLE')}
        </div>

        <div className="space-y-3">
          <div>
            <h3 className="font-display font-bold text-base text-neutral-900 flex items-center">
              {isBlocked ? (
                <span className="w-2 h-2 rounded-full bg-rose-500 mr-2 inline-block"></span>
              ) : product.category === 'activity' ? (
                <span className="w-2 h-2 rounded-full bg-orange-500 mr-2 inline-block animate-pulse"></span>
              ) : (
                <span className="w-2 h-2 rounded-full bg-blue-500 mr-2 inline-block"></span>
              )}
              {product.name}
            </h3>
            <p className="text-[10px] text-neutral-400 font-mono tracking-wide uppercase mt-0.5">
              {product.category === 'activity' ? 'Plan Activité Spécial' : "Contrat d'annuité simple"} — {product.durationDays} Jours
            </p>
          </div>

          {/* Price Block */}
          <div className={`rounded-2xl p-3 border flex justify-between items-center ${
            isBlocked
              ? 'bg-rose-500/[0.02] border-rose-500/5'
              : product.category === 'activity'
                ? 'bg-orange-500/5 border-orange-500/10'
                : 'bg-blue-500/5 border-blue-500/10'
          }`}>
            <div>
              <span className="block text-[9px] text-neutral-500 uppercase font-mono">Prix d’activation</span>
              <span className="text-sm font-extrabold font-mono text-neutral-900">{product.price.toLocaleString()} F</span>
            </div>
            <div className="text-right">
              <span className="block text-[9px] text-neutral-500 uppercase font-mono">Revenu journalier</span>
              <span className={`text-sm font-extrabold font-mono ${isBlocked ? 'text-neutral-400' : 'text-emerald-600'}`}>
                +{product.dailyRevenue.toLocaleString()} F / J
              </span>
            </div>
          </div>

          {/* Financial metrics list */}
          <div className="space-y-1.5 text-[11px] text-neutral-600 font-mono mt-1">
            <div className="flex justify-between">
              <span className="text-[10px] text-neutral-400">Durée contractuelle</span>
              <span className="font-bold text-neutral-800">{product.durationDays} Jours</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[10px] text-neutral-400">Rendement total</span>
              <span className={isBlocked ? 'font-bold text-neutral-400' : product.category === 'activity' ? 'font-bold text-orange-600' : 'font-bold text-blue-600'}>
                +{product.totalRevenue.toLocaleString()} FCFA
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[10px] text-neutral-400">Paiement Garanti</span>
              <span className="text-neutral-800">Chaque 24 Heures</span>
            </div>
          </div>
        </div>

        <div className="mt-5 pt-3.5 border-t border-neutral-100">
          {isBlocked ? (
            <button
              disabled
              className="w-full py-2 bg-neutral-200 text-neutral-400 font-semibold font-display rounded-xl text-xs cursor-not-allowed flex justify-center items-center space-x-1.5"
            >
              <span>Fermé par l'admin</span>
              <AlertCircle className="h-3.5 w-3.5" />
            </button>
          ) : (
            <motion.button
              id={`btn-buy-${product.id}`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => { setBuyError(null); setBuySuccess(null); setSelectedProduct(product); }}
              className="w-full py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold font-display rounded-xl text-xs shadow-md shadow-orange-500/15 cursor-pointer flex justify-center items-center space-x-1.5"
            >
              <span>Souscrire</span>
              <ArrowUpRight className="h-4 w-4" />
            </motion.button>
          )}
        </div>
      </motion.div>
    );
  };

  return (
    <div className="space-y-6 text-neutral-800 pb-20" id="products-tab-view">
      
      {/* Header with ticking payout counter */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4" id="products-header">
        <div>
          <h2 className="font-display font-extrabold text-2xl tracking-tight text-neutral-900 flex items-center">
            Catalogue VIP <span className="text-orange-500 text-glow-orange ml-2">iAgri INVEST</span>
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">Faites fructifier votre capital grâce à nos contrats d’investissement agricole intelligent.</p>
        </div>

        {/* Real-time Urgency countdown widget */}
        <div className="bg-orange-500/5 border border-orange-500/15 px-3.5 py-2 rounded-2xl flex items-center space-x-2.5 flex-shrink-0" id="dividend-clock">
          <div className="h-2 w-2 bg-emerald-500 rounded-full animate-ping"></div>
          <div>
            <p className="text-[9px] font-mono text-neutral-500 uppercase tracking-widest whitespace-nowrap">Prochain versement automatique dans</p>
            <p className="font-mono font-bold text-xs sm:text-sm text-orange-600 text-glow-orange">
              {String(countdown.hours).padStart(2, '0')}h : {String(countdown.minutes).padStart(2, '0')}m : {String(countdown.seconds).padStart(2, '0')}s
            </p>
          </div>
        </div>
      </div>

      {/* Category Navigation Selector */}
      <div className="flex bg-neutral-100 p-1 rounded-2xl max-w-xs border border-neutral-200/40" id="category-tabs-user">
        <button
          onClick={() => setSelectedCategory('simple')}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-xl cursor-pointer transition-all ${
            selectedCategory === 'simple' ? 'bg-orange-500 text-white shadow-md' : 'text-neutral-500 hover:text-neutral-800'
          }`}
        >
          Produits Simples ({simpleProducts.length})
        </button>
        <button
          onClick={() => setSelectedCategory('activity')}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-xl cursor-pointer transition-all ${
            selectedCategory === 'activity' ? 'bg-orange-500 text-white shadow-md' : 'text-neutral-500 hover:text-neutral-800'
          }`}
        >
          Activités ({activityProducts.length})
        </button>
      </div>

      {/* Grid listing products VIP */}
      <div className="space-y-8" id="vip-products-lists-container">
        
        {/* Simple Products Grid */}
        {selectedCategory === 'simple' && (
          <div className="space-y-3">
            {simpleProducts.length === 0 ? (
              <p className="text-neutral-500 text-xs italic font-mono p-4 bg-neutral-50 border border-dashed border-neutral-200 rounded-3xl text-center">Aucun produit simple disponible actuellement.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {simpleProducts.map(product => renderProductCard(product))}
              </div>
            )}
          </div>
        )}

        {/* Activity Products Grid */}
        {selectedCategory === 'activity' && (
          <div className="space-y-3 pt-2">
            {activityProductsBlocked && (
              <div className="p-4 bg-rose-500/5 border border-rose-500/15 rounded-3xl text-xs text-rose-700 leading-relaxed flex items-start space-x-3 mb-2 animate-fadeIn" id="activities-blocked-banner">
                <AlertCircle className="h-5 w-5 text-rose-600 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-rose-950 block font-bold">Produits d'activités temporairement fermés</strong>
                  L'administration a suspendu temporairement les nouvelles souscriptions sur la gamme d'activités. Les contrats déjà actifs continuent de verser leurs gains normalement.
                </div>
              </div>
            )}
            {activityProducts.length === 0 ? (
              <p className="text-neutral-500 text-xs italic font-mono p-4 bg-neutral-50 border border-dashed border-neutral-200 rounded-3xl text-center">Aucun produit d'activité disponible actuellement.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {activityProducts.map(product => renderProductCard(product))}
              </div>
            )}
          </div>
        )}

      </div>

      {/* CONFIRMATION BUY PLAN TRIGGER POPUP OVERLAY */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/60 backdrop-blur-sm" id="purchase-overlay">
            <motion.div
              initial={{ opacity: 0, scale: 0.93, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.93, y: 15 }}
              className="w-full max-w-sm bg-white border border-orange-500/15 rounded-3xl overflow-hidden p-6 relative shadow-2xl"
              id="purchase-modal-box"
            >
              <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-transparent via-orange-500 to-transparent"></div>

              <div className="text-center mb-5">
                <div className="mx-auto h-12 w-12 rounded-full bg-orange-500/15 border border-orange-500/30 flex items-center justify-center text-orange-500 mb-3 animate-bounce">
                  <Flame className="h-6 w-6" />
                </div>
                <h3 className="font-display font-bold text-lg text-neutral-900">Souscription au {selectedProduct.name}</h3>
                <p className="text-xs text-neutral-500 mt-1">Voulez-vous bloquer en minage le montant demandé ?</p>
              </div>

              {buyError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs mb-4 text-center font-semibold">
                  ⚠️ {buyError}
                </div>
              )}

              {buySuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-600 text-xs mb-4 text-center font-bold">
                  ✅ {buySuccess}
                </div>
              )}

              {/* Purchase balance summary comparison */}
              <div className="bg-neutral-50 border border-orange-500/10 rounded-2xl p-4 text-xs font-mono text-neutral-600 space-y-2 mb-6 shadow-sm">
                <div className="flex justify-between">
                  <span>Votre Solde Disponible :</span>
                  <span className="text-neutral-900 font-bold">{user.balance.toLocaleString()} FCFA</span>
                </div>
                <div className="flex justify-between">
                  <span>Coût d'investissement :</span>
                  <span className="text-red-600 font-bold">-{selectedProduct.price.toLocaleString()} FCFA</span>
                </div>
                <div className="border-t border-orange-500/10 pt-2 flex justify-between font-bold">
                  <span>Solde après validation :</span>
                  <span className={user.balance >= selectedProduct.price ? 'text-emerald-600' : 'text-red-600'}>
                    {(user.balance - selectedProduct.price).toLocaleString()} FCFA
                  </span>
                </div>
              </div>

              <div className="flex space-x-3" id="purchase-modal-actions">
                <button
                  id="btn-cancel-purchase"
                  onClick={() => setSelectedProduct(null)}
                  className="flex-1 py-2.5 bg-neutral-100 border border-neutral-200 hover:bg-neutral-200 rounded-xl text-xs text-neutral-700 font-medium cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  id="btn-confirm-purchase"
                  onClick={handlePurchase}
                  disabled={buying}
                  className="flex-1 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-orange-500/20 cursor-pointer disabled:opacity-50"
                >
                  {buying ? (
                    <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block"></span>
                  ) : (
                    "Confirmer"
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
