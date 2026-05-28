import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Calendar, DollarSign, ArrowUpRight, CheckCircle, ShieldCheck, HelpCircle, Flame, RefreshCw, AlertCircle } from 'lucide-react';
import { Product, User } from '../types';

interface ProductsProps {
  products: Product[];
  user: User;
  onTriggerRefresh: () => void;
}

export default function Products({ products, user, onTriggerRefresh }: ProductsProps) {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [buying, setBuying] = useState(false);
  const [buyError, setBuyError] = useState<string | null>(null);
  const [buySuccess, setBuySuccess] = useState<string | null>(null);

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

  return (
    <div className="space-y-6 text-white pb-20" id="products-tab-view">
      
      {/* Header with ticking payout counter */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4" id="products-header">
        <div>
          <h2 className="font-display font-extrabold text-2xl tracking-tight text-white flex items-center">
            Catalogue VIP <span className="text-blue-500 text-glow-blue ml-2">GLOBAL INVEST</span>
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">Faites fructifier votre capital grâce à nos contrats de minage d’annuités intelligentes.</p>
        </div>

        {/* Real-time Urgency countdown widget */}
        <div className="bg-blue-950/40 border border-blue-500/20 px-3.5 py-2 rounded-2xl flex items-center space-x-2.5 flex-shrink-0" id="dividend-clock">
          <div className="h-2 w-2 bg-emerald-500 rounded-full animate-ping"></div>
          <div>
            <p className="text-[9px] font-mono text-gray-400 uppercase tracking-widest whitespace-nowrap">Prochain versement automatique dans</p>
            <p className="font-mono font-bold text-xs sm:text-sm text-blue-400 text-glow-blue">
              {String(countdown.hours).padStart(2, '0')}h : {String(countdown.minutes).padStart(2, '0')}m : {String(countdown.seconds).padStart(2, '0')}s
            </p>
          </div>
        </div>
      </div>

      {/* Grid listing products VIP */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" id="vip-products-grid">
        {products.map((product) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-panel p-5 rounded-3xl relative overflow-hidden flex flex-col justify-between glass-panel-hover"
            id={`catalog-product-card-${product.id}`}
          >
            {/* Elegant premium corner accent or flag */}
            <div className="absolute top-0 right-0 bg-blue-600/10 border-b border-l border-blue-500/20 px-3 py-1 pb-1.5 text-[10px] uppercase font-mono tracking-widest text-blue-400 rounded-bl-xl font-bold">
              {product.badge || 'VIP CLASSIQUE'}
            </div>

            <div className="space-y-3">
              <div>
                <h3 className="font-display font-bold text-lg text-white">{product.name}</h3>
                <p className="text-[10px] text-gray-500 font-mono tracking-wide uppercase mt-0.5">Contrat d'annuité bloqué — 30 Jours</p>
              </div>

              {/* Price Block */}
              <div className="bg-white/5 rounded-2xl p-3 border border-white/5 flex justify-between items-center">
                <div>
                  <span className="block text-[9px] text-gray-400 uppercase font-mono">Prix d’activation</span>
                  <span className="text-base font-extrabold font-mono text-white">{product.price.toLocaleString()} FCFA</span>
                </div>
                <div>
                  <span className="block text-[9px] text-gray-400 uppercase font-mono text-right">Revenus journaliers</span>
                  <span className="text-base font-extrabold font-mono text-emerald-400 text-right">+{product.dailyRevenue.toLocaleString()} FCFA / J</span>
                </div>
              </div>

              {/* Financial metrics list */}
              <div className="space-y-1.5 text-xs text-slate-300 font-mono mt-1">
                <div className="flex justify-between">
                  <span className="text-[10px] text-gray-400">Durée contractuelle</span>
                  <span className="font-bold text-white uppercase">{product.durationDays} Jours de minage</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[10px] text-gray-400">Rendement cumulé</span>
                  <span className="font-bold text-blue-400">+{product.totalRevenue.toLocaleString()} FCFA</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[10px] text-gray-400">Paiements garantis</span>
                  <span className="text-white">Oui, chaque 24 Heures</span>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3.5 border-t border-white/5">
              <motion.button
                id={`btn-buy-${product.id}`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => { setBuyError(null); setBuySuccess(null); setSelectedProduct(product); }}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-medium font-display rounded-xl text-xs sm:text-sm shadow-md shadow-blue-600/10 cursor-pointer flex justify-center items-center space-x-1.5"
              >
                <span>Investir dans {product.name}</span>
                <ArrowUpRight className="h-4 w-4" />
              </motion.button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* CONFIRMATION BUY PLAN TRIGGER POPUP OVERLAY */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0a0a0c]/85 backdrop-blur-sm" id="purchase-overlay">
            <motion.div
              initial={{ opacity: 0, scale: 0.93, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.93, y: 15 }}
              className="w-full max-w-sm glass-panel rounded-3xl overflow-hidden p-6 relative"
              id="purchase-modal-box"
            >
              <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-transparent via-blue-500 to-transparent"></div>

              <div className="text-center mb-5">
                <div className="mx-auto h-12 w-12 rounded-full bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400 mb-3 animate-bounce">
                  <Flame className="h-6 w-6" />
                </div>
                <h3 className="font-display font-bold text-lg text-white">Souscription au {selectedProduct.name}</h3>
                <p className="text-xs text-gray-400 mt-1">Voulez-vous bloquer en minage le montant demandé ?</p>
              </div>

              {buyError && (
                <div className="p-3 bg-red-950/40 border border-red-500/30 rounded-xl text-red-400 text-xs mb-4 text-center">
                  {buyError}
                </div>
              )}

              {buySuccess && (
                <div className="p-3 bg-blue-950/40 border border-blue-500/30 rounded-xl text-blue-400 text-xs mb-4 text-center font-bold">
                  {buySuccess}
                </div>
              )}

              {/* Purchase balance summary comparison */}
              <div className="bg-white/5 border border-white/5 rounded-2xl p-4 text-xs font-mono text-slate-300 space-y-2 mb-6">
                <div className="flex justify-between">
                  <span>Votre Solde Disponible :</span>
                  <span className="text-white font-bold">{user.balance.toLocaleString()} FCFA</span>
                </div>
                <div className="flex justify-between">
                  <span>Coût d'investissement :</span>
                  <span className="text-red-400 font-bold">-{selectedProduct.price.toLocaleString()} FCFA</span>
                </div>
                <div className="border-t border-white/5 pt-2 flex justify-between font-bold">
                  <span>Solde après validation :</span>
                  <span className={user.balance >= selectedProduct.price ? 'text-emerald-400' : 'text-rose-400'}>
                    {(user.balance - selectedProduct.price).toLocaleString()} FCFA
                  </span>
                </div>
              </div>

              <div className="flex space-x-3" id="purchase-modal-actions">
                <button
                  id="btn-cancel-purchase"
                  onClick={() => setSelectedProduct(null)}
                  className="flex-1 py-2.5 bg-slate-900 border border-white/5 hover:border-white/10 rounded-xl text-xs text-slate-300 font-medium cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  id="btn-confirm-purchase"
                  onClick={handlePurchase}
                  disabled={buying}
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-600/20 cursor-pointer disabled:opacity-50"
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
