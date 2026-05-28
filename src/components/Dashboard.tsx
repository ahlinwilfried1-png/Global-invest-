import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Wallet, TrendingUp, TrendingDown, Users, ArrowUpRight, ArrowDownLeft, 
  History, CreditCard, ChevronRight, Copy, Check, CopyCheck, AlertCircle, 
  HelpCircle, Sparkles, Send, RefreshCw, Smartphone, Award, Calendar, DollarSign
} from 'lucide-react';
import { User, Transaction, Investment, Product } from '../types';

interface DashboardProps {
  user: User;
  investments: Investment[];
  transactions: Transaction[];
  products: Product[];
  onTriggerRefresh: () => void;
}

export default function Dashboard({ user, investments, transactions, products, onTriggerRefresh }: DashboardProps) {
  const [modalType, setModalType] = useState<'none' | 'deposit' | 'withdraw' | 'history'>('none');
  const [copiedText, setCopiedText] = useState(false);
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('T-Money 🇹🇬 (+228 90 99 00 11)');
  const [senderPhone, setSenderPhone] = useState('');
  const [txHash, setTxHash] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  
  // Realtime micro-ticking balance simulation
  const [liveBalance, setLiveBalance] = useState(user.balance);

  // Synchronise dashboard state on active balance changes
  useEffect(() => {
    setLiveBalance(user.balance);
  }, [user.balance]);

  // Micro-accumulations triggers each 2 seconds to simulate active dividends
  useEffect(() => {
    const activeInvs = investments.filter(inv => inv.daysRemaining > 0);
    if (activeInvs.length === 0) return;

    // Calculate sum rewards per second
    const totalDailyRevenue = activeInvs.reduce((sum, inv) => sum + inv.dailyRevenue, 0);
    const revenuePerSecond = totalDailyRevenue / 86400;

    const interval = setInterval(() => {
      setLiveBalance(prev => prev + (revenuePerSecond * 2));
    }, 2000);

    return () => clearInterval(interval);
  }, [investments]);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(user.referralCode);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const handleCreateTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) {
      setFormError('Veuillez spécifier un montant valide supérieur à 0 FCFA.');
      return;
    }

    const minAmount = modalType === 'deposit' ? 1000 : 500;
    if (parseFloat(amount) < minAmount) {
      setFormError(`Le montant minimum autorisé est de ${minAmount} FCFA.`);
      return;
    }

    if (modalType === 'withdraw' && parseFloat(amount) > user.balance) {
      setFormError('Votre solde disponible est insuffisant.');
      return;
    }

    setProcessing(true);
    setFormError(null);
    setFormSuccess(null);

    const fullDetails = modalType === 'deposit'
      ? `Recharge via ${paymentMethod}. Expéditeur: ${senderPhone || 'Inconnu'}. Réf: ${txHash || 'SANS-REF'}`
      : `Retrait Mobile Money vers ${paymentMethod}. Numéro: ${senderPhone}. Titulaire: ${user.fullName}`;

    try {
      const response = await fetch('/api/transactions/create', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gi_session_token')}`
        },
        body: JSON.stringify({
          type: modalType,
          amount: parseFloat(amount),
          paymentMethod: fullDetails,
          txHash: txHash || `MUT-${Math.random().toString(36).substring(2, 7).toUpperCase()}`
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Une erreur est survenue.');
      }

      setFormSuccess(data.message);
      // Clean up fields
      setAmount('');
      setSenderPhone('');
      setTxHash('');
      
      setTimeout(() => {
        onTriggerRefresh();
        setModalType('none');
        setFormSuccess(null);
      }, 2500);

    } catch (err: any) {
      setFormError(err.message || 'Liaison réseau au serveur impossible.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6 text-white pb-20" id="dashboard-tab-view">
      
      {/* Dynamic Animated Platform Promo Banner */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative rounded-3xl overflow-hidden p-6 bg-gradient-to-br from-blue-900 via-indigo-950 to-slate-950 border border-blue-500/20 shadow-xl"
        id="promo-billboard"
      >
        <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/15 rounded-full blur-3xl -mr-12 -mt-12"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-400/10 rounded-full blur-2xl -ml-12 -mb-12"></div>
        
        <div className="relative z-10 flex flex-col justify-between h-full space-y-4">
          <div>
            <span className="bg-blue-500/10 border border-blue-400/30 text-blue-400 font-mono text-[10px] uppercase tracking-widest px-2.5 py-1 rounded-full font-bold inline-flex items-center space-x-1">
              <Sparkles className="h-3 w-3 mr-1 text-yellow-400" /> Promotion Active
            </span>
            <h2 className="text-xl sm:text-2xl font-bold font-display tracking-tight text-white mt-3">
              Doublez vos gains d'équipe !
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1.5 max-w-sm">
              Gagnez des commissions directes de <span className="text-blue-400 font-bold font-mono">10%</span> au Niveau 1, <span className="text-blue-400 font-bold font-mono">5%</span> au Niveau 2, et <span className="text-blue-400 font-bold font-mono">2%</span> au Niveau 3 sur chaque dépôt de vos filleuls !
            </p>
          </div>
          
          <div className="flex items-center space-x-4 border-t border-white/5 pt-3">
            <div className="text-xs font-mono text-slate-400">
              Votre parrain / inviteur d'équipe :{' '}
              <span className="text-white font-bold">{user.referredBy ? 'GI AFFILIÉ' : 'CONSEILLER DIRECT'}</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Primary Balance Section (Visual App Banking look) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Total Wallet Balance Card */}
        <div className="glass-panel p-6 rounded-3xl shadow-xl relative overflow-hidden flex flex-col justify-between" id="solde-total-card">
          <div className="absolute top-3 right-3 bg-blue-500/5 border border-blue-500/10 h-10 w-10 flex items-center justify-center rounded-2xl">
            <Wallet className="h-5 w-5 text-blue-500" />
          </div>
          <p className="text-xs font-mono uppercase tracking-widest text-slate-400">Solde Total Disponible</p>
          <div className="my-3 flex items-baseline space-x-2">
            <span className="font-display text-3xl font-extrabold tracking-tight text-white transition-all duration-300">
              {liveBalance.toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 1 })}
            </span>
            <span className="text-xs font-mono text-blue-500">FCFA</span>
          </div>
          <div className="border-t border-white/5 pt-3 flex justify-between items-center text-[11px] text-slate-400">
            <span>Bonus d’inscription initial</span>
            <span className="font-mono font-bold text-emerald-400">+200 FCFA</span>
          </div>
        </div>

        {/* Real-time Earnings stats block */}
        <div className="glass-panel p-6 rounded-3xl shadow-xl flex flex-col justify-between" id="financial-statistics">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <span className="flex items-center space-x-1">
                <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-[10px] font-mono uppercase text-slate-400 tracking-wider">Revenus Jour</span>
              </span>
              <p className="font-display text-lg font-bold">
                {user.dailyEarnings.toLocaleString('fr-FR')} <span className="text-[10px] text-blue-500 uppercase font-mono">F</span>
              </p>
            </div>

            <div className="space-y-1 border-l border-white/5 pl-4">
              <span className="flex items-center space-x-1 text-blue-400">
                <Award className="h-3.5 w-3.5" />
                <span className="text-[10px] font-mono uppercase text-slate-400 tracking-wider">Revenus Cumulés</span>
              </span>
              <p className="font-display text-lg font-bold text-blue-400 text-glow-blue">
                {user.totalEarnings.toLocaleString('fr-FR')} <span className="text-[10px] uppercase font-mono">F</span>
              </p>
            </div>
          </div>

          <div className="border-t border-white/5 pt-3 mt-4 flex justify-between items-center text-[11px] text-slate-400">
            <span className="flex items-center space-x-1">
              <Users className="h-3.5 w-3.5 text-indigo-400" />
              <span>Filleuls enregistrés</span>
            </span>
            <span className="font-mono font-bold text-white bg-indigo-500/10 px-2 py-0.5 rounded-full border border-indigo-500/20">
              {user.referralsCount} Membres
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Quick Actions Buttons */}
      <div className="grid grid-cols-4 gap-2.5 sm:gap-4" id="quick-action-dock">
        <motion.button 
          id="btn-trigger-deposit"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => { setFormError(null); setModalType('deposit'); }}
          className="flex flex-col items-center bg-blue-600 hover:bg-blue-500 py-3 sm:py-4 px-2 rounded-2xl shadow-lg shadow-blue-600/15 cursor-pointer text-center"
        >
          <ArrowUpRight className="h-5 w-5 mb-1 text-white" />
          <span className="text-[11px] sm:text-xs font-medium">Décocher Dépôt</span>
        </motion.button>

        <motion.button 
          id="btn-trigger-withdraw"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => { setFormError(null); setModalType('withdraw'); }}
          className="flex flex-col items-center bg-slate-900 border border-white/10 hover:border-blue-500/30 py-3 sm:py-4 px-2 rounded-2xl cursor-pointer text-center"
        >
          <ArrowDownLeft className="h-5 w-5 mb-1 text-blue-400" />
          <span className="text-[11px] sm:text-xs font-medium text-slate-300">Retrait</span>
        </motion.button>

        <motion.button 
          id="btn-trigger-recharge"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => { setFormError(null); setModalType('deposit'); }}
          className="flex flex-col items-center bg-slate-900 border border-white/10 hover:border-indigo-500/30 py-3 sm:py-4 px-2 rounded-2xl cursor-pointer text-center"
        >
          <CreditCard className="h-5 w-5 mb-1 text-indigo-400" />
          <span className="text-[11px] sm:text-xs font-medium text-slate-300">Recharger</span>
        </motion.button>

        <motion.button 
          id="btn-trigger-history"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => setModalType('history')}
          className="flex flex-col items-center bg-slate-900 border border-white/10 hover:border-purple-500/30 py-3 sm:py-4 px-2 rounded-2xl cursor-pointer text-center"
        >
          <History className="h-5 w-5 mb-1 text-purple-400" />
          <span className="text-[11px] sm:text-xs font-medium text-slate-300">Historique</span>
        </motion.button>
      </div>

      {/* Active VIP Investments and Sparkline Section */}
      <div className="mt-8 space-y-4" id="active-investments-section">
        <h3 className="font-display font-medium text-sm text-gray-400 tracking-wider uppercase">
          Vos plans VIP Actifs ({investments.length})
        </h3>

        {investments.length === 0 ? (
          <div className="glass-panel p-6 rounded-2xl text-center text-gray-500 text-xs">
            Vous n'avez aucun investissement actif pour le moment. Accédez à l'onglet "Produit" pour activer un plan VIP et générer des revenus immédiats.
          </div>
        ) : (
          <div className="space-y-3">
            {investments.map((inv) => (
              <div 
                key={inv.id} 
                className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 flex flex-col justify-between space-y-3 relative overflow-hidden"
                id={`active-plan-${inv.id}`}
              >
                {/* Visual subtle progress background indicating plan remaining life */}
                <div 
                  className="absolute bottom-0 left-0 bg-blue-500/5 h-1 transition-all duration-500" 
                  style={{ width: `${(inv.daysRemaining / 30) * 100}%` }}
                ></div>

                <div className="flex justify-between items-start">
                  <div>
                    <span className="bg-blue-500/10 border border-blue-500/30 text-blue-400 text-[10px] px-2 py-0.5 rounded-full font-mono font-bold uppercase">
                      VIP ACTIF
                    </span>
                    <h4 className="font-display font-bold text-sm text-white mt-1.5">{inv.productName}</h4>
                  </div>

                  <div className="text-right">
                    <p className="text-[10px] text-gray-400 font-mono">Revenu Journalier</p>
                    <p className="text-sm font-bold font-mono text-emerald-400">+{inv.dailyRevenue} FCFA</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs font-mono text-gray-400 border-t border-white/5 pt-2">
                  <div>
                    <span className="block text-[9px] text-gray-500 uppercase">Achat</span>
                    <span className="text-slate-200 text-[10px]">{new Date(inv.purchasedAt).toLocaleDateString('fr-FR')}</span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[9px] text-gray-500 uppercase">Date d'échéance</span>
                    <span className="text-slate-200 text-[10px]">{new Date(inv.expiresAt).toLocaleDateString('fr-FR')}</span>
                  </div>
                </div>

                <div className="flex justify-between items-center text-[10px] bg-white/5 p-2 rounded-xl border border-white/5">
                  <div className="flex items-center space-x-1.5 text-blue-400">
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" style={{ animationDuration: '4s' }} />
                    <span className="font-bold uppercase tracking-wider">Accumulation continue</span>
                  </div>
                  <div className="font-mono text-gray-300">
                    Jours restants : <span className="font-bold text-white text-glow-blue">{inv.daysRemaining.toFixed(1)}j / 30j</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Copy invitation link direct access */}
      <div className="glass-panel p-4 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-3">
        <div className="space-y-0.5 text-center sm:text-left">
          <p className="text-[10px] font-mono text-blue-400 tracking-wider font-bold">Lien d'invitation direct</p>
          <p className="text-xs text-gray-400">Parrainez vos contacts et encaissez vos commissions.</p>
        </div>

        <button 
          id="btn-copy-code"
          onClick={handleCopyCode}
          className="flex items-center space-x-2 bg-blue-600/10 border border-blue-500/20 px-3.5 py-1.5 rounded-xl text-xs hover:bg-blue-600/20 text-blue-400 transition-all font-mono cursor-pointer"
        >
          {copiedText ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-emerald-400">Code Copié !</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>{user.referralCode}</span>
            </>
          )}
        </button>
      </div>

      {/* SYSTEM TRANSACTION POPUP MODALS (DEPOSIT, WITHDRAWAL AND HISTORY) */}
      <AnimatePresence>
        {modalType !== 'none' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0a0a0c]/80 backdrop-blur-sm" id="dashboard-modal-overlay">
            <motion.div 
              initial={{ opacity: 0, scale: 0.92, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 15 }}
              className="w-full max-w-md glass-panel rounded-3xl overflow-hidden p-6 relative flex flex-col"
              id="dashboard-modal-content"
            >
              <div className="flex justify-between items-center border-b border-white/5 pb-3.5 mb-4">
                <h4 className="font-display font-bold text-base text-white">
                  {modalType === 'deposit' ? 'Formulaire de Dépôt / Recharge' : modalType === 'withdraw' ? 'Créer une demande de Retrait' : 'Historique des Mouvements'}
                </h4>
                <button 
                  id="btn-close-modal"
                  onClick={() => setModalType('none')} 
                  className="p-1 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors cursor-pointer text-sm font-bold font-mono"
                >
                  [ Fermer ]
                </button>
              </div>

              {/* Deposit Form View */}
              {(modalType === 'deposit' || modalType === 'withdraw') && (
                <form onSubmit={handleCreateTransaction} className="space-y-4" id="modal-operations-form">
                  
                  {formError && (
                    <div className="p-3 bg-red-950/40 border border-red-500/30 rounded-xl text-red-400 text-xs text-center">
                      {formError}
                    </div>
                  )}

                  {formSuccess && (
                    <div className="p-3 bg-blue-950/40 border border-blue-500/30 rounded-xl text-blue-400 text-xs text-center font-bold">
                      {formSuccess}
                    </div>
                  )}

                  {modalType === 'deposit' && (
                    <div className="p-3 bg-[#0a0f20]/90 border border-blue-500/10 rounded-2xl text-xs space-y-1.5 text-gray-300">
                      <p className="font-bold text-white uppercase text-[10px] tracking-wider text-blue-400">Consignes de versement :</p>
                      <p>1. Effectuez d'abord le transfert d'argent (Mobile Money) vers un de nos numéros officiels :</p>
                      <ul className="list-disc pl-4 space-y-1 font-mono text-white text-[11px]">
                        <li>🇹🇬 T-Money : <span className="font-bold text-blue-400">+228 90 99 00 11</span></li>
                        <li>🇨🇮 🇸🇳 Wave (Sénégal/C.I) : <span className="font-bold text-blue-400">+225 07 11 22 33 44</span></li>
                        <li>🇧🇯 🇳🇪 🇨🇲 MTN MoMo : <span className="font-bold text-blue-400">+229 61 88 77 99</span></li>
                      </ul>
                      <p className="mt-1 text-[10px] text-gray-400 italic">2. Renseignez ensuite le formulaire ci-dessous avec le montant et le numéro de l'expéditeur.</p>
                    </div>
                  )}

                  {modalType === 'withdraw' && (
                    <div className="p-3 bg-red-950/20 border border-red-500/10 rounded-2xl text-xs text-gray-300">
                      <p className="font-bold text-white text-[10px] tracking-wider text-red-400 uppercase">Attention (Retrait financier) :</p>
                      <p>Les frais de retrait sont de <span className="font-bold text-white">0%</span>. Le temps moyen de traitement manuel est de 15 minutes. Vos fonds sont virés sur le compte spécifié ci-dessous.</p>
                      <p className="font-bold mt-1.5 text-white">Solde Actuel : {liveBalance.toLocaleString()} FCFA</p>
                    </div>
                  )}

                  {/* Operator Switch */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block">Sélectionnez l'opérateur local</label>
                    <select
                      id="tx-operator"
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full px-3 py-2.5 bg-[#0a0f20]/90 border border-white/10 rounded-xl text-xs sm:text-sm focus:outline-none focus:border-blue-500 text-white cursor-pointer"
                    >
                      {modalType === 'deposit' ? (
                        <>
                          <option value="T-Money 🇹🇬 (+228 90 99 00 11)">T-Money Togo (+228 90 99 00 11)</option>
                          <option value="Wave 🇨🇮 🇸🇳 (+225 07 11 22 33 44)">Wave (Sénégal/Ivory Coast) (+225 07 11 22 33 44)</option>
                          <option value="MTN MoMo 🇧🇯 🇳🇪 (+229 61 88 77 99)">MTN Benin / Niger (+229 61 88 77 99)</option>
                          <option value="Flooz Moov 🇹🇬 (+228 95 00 11 22)">Moov Flooz Togo (+228 95 00 11 22)</option>
                        </>
                      ) : (
                        <>
                          <option value="T-Money 🇹🇬">T-Money (Togo)</option>
                          <option value="Wave 🇨🇮 🇸🇳">Wave (Sénégal/Côte d’Ivoire)</option>
                          <option value="MTN MoMo 🇧🇯 🇳🇪 🇨🇲">MTN Mobile Money</option>
                          <option value="Orange Money 🇨🇲 🇸🇳 🇨🇮">Orange Money</option>
                          <option value="Moov Flooz 🇹🇬 🇧🇯 🇳🇪">Flooz (Moov)</option>
                        </>
                      )}
                    </select>
                  </div>

                  {/* Input Amount */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block">Montant en FCFA</label>
                    <input
                      id="tx-amount"
                      type="number"
                      required
                      placeholder="Ex: 5000"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full px-3 py-2.5 bg-[#0a0f20]/50 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-blue-500 text-white font-mono"
                    />
                  </div>

                  {/* Sender Phone Number */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block">
                      {modalType === 'deposit' ? 'Votre Numéro expéditeur (Mobile Money)' : 'Votre Numéro récepteur (Retrait)'}
                    </label>
                    <input
                      id="tx-phone"
                      type="tel"
                      required
                      placeholder="Ex: 99123456"
                      value={senderPhone}
                      onChange={(e) => setSenderPhone(e.target.value.replace(/\D/g, ''))}
                      className="w-full px-3 py-2.5 bg-[#0a0f20]/50 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-blue-500 text-white font-mono"
                    />
                  </div>

                  {/* TX Block Reference (Deposits only) */}
                  {modalType === 'deposit' && (
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block">Numéro de transaction / Référence de paiement</label>
                      <input
                        id="tx-ref"
                        type="text"
                        required
                        placeholder="Ex: Ref Tmoney / ID Wave"
                        value={txHash}
                        onChange={(e) => setTxHash(e.target.value)}
                        className="w-full px-3 py-2.5 bg-[#0a0f20]/50 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-blue-500 text-white font-mono"
                      />
                    </div>
                  )}

                  <motion.button
                    id="btn-submit-tx"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={processing}
                    className={`w-full py-3 ${modalType === 'deposit' ? 'bg-blue-600 hover:bg-blue-500 shadow-blue-600/25' : 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/25'} font-medium text-white rounded-xl text-xs sm:text-sm shadow-md flex justify-center items-center cursor-pointer transition-all disabled:opacity-50 mt-4`}
                  >
                    {processing ? (
                      <span className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    ) : (
                      <span>{modalType === 'deposit' ? 'Soumettre la recharge d’argent' : 'Confirmer la demande de retrait'}</span>
                    )}
                  </motion.button>
                </form>
              )}

              {/* Transactions History View */}
              {modalType === 'history' && (
                <div className="flex-1 overflow-y-auto max-h-[350px] space-y-2 pr-1" id="history-box-scroll">
                  {transactions.length === 0 ? (
                    <p className="text-gray-500 text-center text-xs py-10 font-mono">Aucun mouvement enregistré à ce jour.</p>
                  ) : (
                    transactions.map((tx) => (
                      <div 
                        key={tx.id} 
                        className="p-3 rounded-xl bg-slate-900/60 border border-white/5 text-xs flex justify-between items-center"
                        id={`tx-historic-node-${tx.id}`}
                      >
                        <div>
                          <p className="font-bold text-white uppercase text-[10px] tracking-wider font-mono flex items-center">
                            {tx.type === 'deposit' && <span className="text-emerald-400 mr-1">● DÉPÔT</span>}
                            {tx.type === 'withdrawal' && <span className="text-rose-400 mr-1">● RETRAIT</span>}
                            {tx.type === 'commission' && <span className="text-blue-400 mr-1">● COMMISSION PARRAINAGE</span>}
                            {tx.type === 'daily_claim' && <span className="text-indigo-400 mr-1">● INTÉRÊTS VIP</span>}
                            {tx.type === 'bonus_code' && <span className="text-amber-400 mr-1">● BONUS</span>}
                          </p>
                          <p className="text-[10px] text-gray-400 mt-1">{tx.paymentMethod || tx.details || 'Aucune description fournie'}</p>
                          <span className="text-[9px] text-gray-500 font-mono block mt-0.5">{new Date(tx.createdAt).toLocaleString('fr-FR')}</span>
                        </div>

                        <div className="text-right flex-shrink-0 ml-3">
                          <p className={`font-mono font-bold text-sm ${tx.type === 'withdrawal' || tx.amount < 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                            {tx.amount > 0 ? `+${tx.amount.toLocaleString()}` : tx.amount.toLocaleString()} F
                          </p>
                          <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded-full border ${
                            tx.status === 'approved' || tx.status === 'completed' 
                              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                              : tx.status === 'rejected' 
                                ? 'bg-red-500/10 border-red-500/20 text-red-400' 
                                : 'bg-amber-500/10 border-amber-500/20 text-amber-400 animate-pulse'
                          }`}>
                            {tx.status === 'approved' || tx.status === 'completed' ? 'Validé' : tx.status === 'rejected' ? 'Refusé' : 'En attente'}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
