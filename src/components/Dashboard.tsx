import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Wallet, TrendingUp, TrendingDown, Users, ArrowUpRight, ArrowDownLeft, 
  History, CreditCard, ChevronRight, Copy, Check, CopyCheck, AlertCircle, 
  HelpCircle, Sparkles, Send, RefreshCw, Smartphone, Award, Calendar, DollarSign,
  Info, ShieldCheck, BookOpen, Coins, Tractor, LogOut, Headphones, Download, Lock, Gift, CalendarCheck
} from 'lucide-react';
import { User, Transaction, Investment, Product } from '../types';

interface DashboardProps {
  user: User;
  investments: Investment[];
  transactions: Transaction[];
  products: Product[];
  onTriggerRefresh: () => void;
  onLogout: () => void;
  onTabChange: (tab: 'home' | 'products' | 'referrals' | 'profile') => void;
}

export default function Dashboard({ 
  user, 
  investments, 
  transactions, 
  products, 
  onTriggerRefresh, 
  onLogout, 
  onTabChange 
}: DashboardProps) {
  // Modal states for Recharge & Retrait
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

  // NEW INTERACTIVE OPTIONS GRID STATES (Plus section, matching the screenshot)
  const [activeOptionModal, setActiveOptionModal] = useState<'none' | 'about' | 'rules' | 'history' | 'support' | 'download' | 'bank' | 'security' | 'promo'>('none');
  const [historyTab, setHistoryTab] = useState<'deposits' | 'withdrawals' | 'earnings'>('deposits');
  
  // States for Promo Code modal
  const [promoCode, setPromoCode] = useState('');
  const [promoProcessing, setPromoProcessing] = useState(false);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [promoSuccess, setPromoSuccess] = useState<string | null>(null);

  // States for Password update modal
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [secProcessing, setSecProcessing] = useState(false);
  const [secError, setSecError] = useState<string | null>(null);
  const [secSuccess, setSecSuccess] = useState<string | null>(null);

  // States for Bank account link modal
  const [bankPhone, setBankPhone] = useState(user.phone || '');
  const [bankOperator, setBankOperator] = useState('T-Money 🇹🇬');
  const [bankAccountName, setBankAccountName] = useState(user.fullName || '');
  const [bankSavedMsg, setBankSavedMsg] = useState<string | null>(null);
  const [bankProcessing, setBankProcessing] = useState(false);

  // State for Download simulate progress
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);

  // Pointage (daily check-in) states
  const [pointageProcessing, setPointageProcessing] = useState(false);
  const [pointageSuccessMsg, setPointageSuccessMsg] = useState<string | null>(null);
  const [pointageErrorMsg, setPointageErrorMsg] = useState<string | null>(null);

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

  // TRIGGER DAILY CHECK-IN (POINTAGE)
  const handleDailyCheckin = async () => {
    setPointageProcessing(true);
    setPointageErrorMsg(null);
    setPointageSuccessMsg(null);

    try {
      const response = await fetch('/api/daily-checkin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gi_session_token')}`
        }
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Une erreur est survenue lors du pointage.");
      }

      setPointageSuccessMsg(data.message);
      onTriggerRefresh(); // dynamically updates balance!
    } catch (err: any) {
      setPointageErrorMsg(err.message || "Impossible de joindre le serveur de pointage.");
    } finally {
      setPointageProcessing(false);
    }
  };

  // REDEEM PROMO CODE (Cadeaux)
  const handleRedeemPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoCode.trim()) return;

    setPromoProcessing(true);
    setPromoError(null);
    setPromoSuccess(null);

    try {
      const response = await fetch('/api/bonus/redeem', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gi_session_token')}`
        },
        body: JSON.stringify({ code: promoCode.trim() })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Ce code bonus est invalide.");
      }

      setPromoSuccess(data.message);
      setPromoCode('');
      onTriggerRefresh(); // refresh balance!
    } catch (err: any) {
      setPromoError(err.message || 'Impossible de se connecter au serveur.');
    } finally {
      setPromoProcessing(false);
    }
  };

  // UPDATE PASSWORD SECURELY
  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPassword || !newPassword) {
      setSecError("Tous les champs sont obligatoires.");
      return;
    }

    setSecProcessing(true);
    setSecError(null);
    setSecSuccess(null);

    try {
      const response = await fetch('/api/profile/update-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gi_session_token')}`
        },
        body: JSON.stringify({ oldPassword, newPassword })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Modification impossible.");
      }

      setSecSuccess(data.message);
      setOldPassword('');
      setNewPassword('');
    } catch (err: any) {
      setSecError(err.message || "Erreur de communication.");
    } finally {
      setSecProcessing(false);
    }
  };

  // SAVE BANK WALLET SETTINGS
  const handleSaveBankDetails = (e: React.FormEvent) => {
    e.preventDefault();
    setBankProcessing(true);
    setBankSavedMsg(null);
    setTimeout(() => {
      setBankProcessing(false);
      setBankSavedMsg("Compte mobile money lié avec succès pour vos retraits !");
      setTimeout(() => setBankSavedMsg(null), 3000);
    }, 1200);
  };

  // SIMULATE APK / APP DOWNLOAD
  const handleSimulatedDownload = () => {
    if (isDownloading) return;
    setIsDownloading(true);
    setDownloadProgress(0);
    const interval = setInterval(() => {
      setDownloadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsDownloading(false);
          }, 600);
          return 100;
        }
        return prev + 10;
      });
    }, 150);
  };

  const depositTx = transactions.filter(tx => tx.type === 'deposit');
  const withdrawTx = transactions.filter(tx => tx.type === 'withdrawal');
  const earningsTx = transactions.filter(tx => tx.type === 'daily_claim' || tx.type === 'commission' || tx.type === 'bonus_code');

  // Calculates stats
  const totalApprovedRevenues = earningsTx.reduce((sum, tx) => sum + tx.amount, 0);
  const totalApprovedWithdrawals = withdrawTx.filter(tx => tx.status === 'approved' || tx.status === 'completed').reduce((sum, tx) => sum + tx.amount, 0);
  const totalTerrains = investments.length;

  return (
    <div className="space-y-5 text-neutral-800 pb-20 max-w-md mx-auto" id="dashboard-tab-view">
      
      {/* 1. APP HEADER WITH AVATAR, LEVEL BUBBLE */}
      <div className="flex items-center justify-between py-2 border-b border-orange-500/10" id="dashboard-interactive-header">
        <div className="flex items-center space-x-3">
          {/* Green avatar with tractor icon, surrounded by an animated progress ring */}
          <div className="relative">
            <div className="h-14 w-14 rounded-full bg-emerald-600 flex items-center justify-center border-2 border-emerald-500 shadow-md relative overflow-hidden ring-4 ring-cyan-500/30">
              <Tractor className="h-7 w-7 text-white" />
            </div>
            {/* Level bubble */}
            <div className="absolute -bottom-1 -right-1 bg-cyan-500 text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full border border-cyan-400 shadow-sm">
              Lv0
            </div>
          </div>
          
          <div>
            <p className="font-mono text-sm font-bold text-neutral-100 tracking-wide text-glow-light selection:bg-orange-500/20">
              {user.phone ? (user.phone.startsWith('+') ? user.phone : `+228 ${user.phone}`) : '+228 90 99 00 11'}
            </p>
          </div>
        </div>
      </div>

      {/* 3. CARD 2: SOLDE DE RETRAIT (White background) */}
      <div 
        className="bg-white border border-neutral-200/80 p-5 rounded-3xl shadow-sm space-y-4" 
        id="solde-de-retrait-white-card"
      >
        <div className="flex justify-between items-center">
          <div className="space-y-0.5">
            <p className="text-xs text-neutral-500 font-medium">Solde de retrait</p>
            <p className="font-display text-2xl font-extrabold text-sky-600 font-mono">
              {liveBalance.toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} FCFA
            </p>
          </div>

          <motion.button 
            id="btn-retirer-top"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { setFormError(null); setModalType('withdraw'); }}
            className="bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs px-4 py-2 rounded-full flex items-center space-x-1 cursor-pointer transition-all shadow-md shadow-sky-600/10"
          >
            <span>Retirer</span>
            <ChevronRight className="h-3.5 w-3.5 text-white" />
          </motion.button>
        </div>

        {/* 3 interactive block columns */}
        <div className="grid grid-cols-3 gap-2 pt-2 text-center">
          <div className="p-2.5 bg-neutral-50 rounded-2xl border border-neutral-100 flex flex-col items-center justify-center space-y-1">
            <span className="text-xl">🤝</span>
            <span className="text-[9px] text-neutral-500 font-extrabold uppercase">Commissions</span>
          </div>

          <div className="p-2.5 bg-neutral-50 rounded-2xl border border-neutral-100 flex flex-col items-center justify-center space-y-1">
            <span className="text-xl">🎁</span>
            <span className="text-[9px] text-neutral-500 font-extrabold uppercase">Bonus</span>
          </div>

          <div className="p-2.5 bg-neutral-50 rounded-2xl border border-neutral-100 flex flex-col items-center justify-center space-y-1">
            <span className="text-xl">⚡</span>
            <span className="text-[9px] text-neutral-500 font-extrabold uppercase">Revenus/jour</span>
          </div>
        </div>
      </div>

      {/* 4. CARD 3: ACTION GRID (Recharge, Retrait, Code bonus, Pointage, Historique in a single clean card) */}
      <div className="bg-white border border-neutral-200/80 p-4 rounded-3xl shadow-sm" id="main-actions-grid-card">
        <div className="grid grid-cols-5 gap-1 text-center justify-items-center" id="main-actions-grid-icons">
          {/* Action 1: Recharge */}
          <button
            id="action-btn-recharge"
            onClick={() => { setFormError(null); setModalType('deposit'); }}
            className="flex flex-col items-center justify-center space-y-1.5 cursor-pointer focus:outline-none group select-none w-full"
          >
            <div className="w-12 h-12 rounded-2xl bg-sky-100/70 text-sky-600 flex items-center justify-center shadow-sm transition-transform group-hover:scale-105">
              <Wallet className="h-5 w-5" />
            </div>
            <span className="text-[10px] font-bold text-neutral-500 group-hover:text-neutral-800 transition-colors truncate w-full text-center">
              Recharge
            </span>
          </button>

          {/* Action 2: Retrait */}
          <button
            id="action-btn-retrait"
            onClick={() => { setFormError(null); setModalType('withdraw'); }}
            className="flex flex-col items-center justify-center space-y-1.5 cursor-pointer focus:outline-none group select-none w-full"
          >
            <div className="w-12 h-12 rounded-2xl bg-sky-100/70 text-sky-500 flex items-center justify-center shadow-sm transition-transform group-hover:scale-105">
              <Download className="h-5 w-5" />
            </div>
            <span className="text-[10px] font-bold text-neutral-500 group-hover:text-neutral-800 transition-colors truncate w-full text-center">
              Retrait
            </span>
          </button>

          {/* Action 3: Code bonus */}
          <button
            id="action-btn-bonus-code"
            onClick={() => setActiveOptionModal('promo')}
            className="flex flex-col items-center justify-center space-y-1.5 cursor-pointer focus:outline-none group select-none w-full"
          >
            <div className="w-12 h-12 rounded-2xl bg-pink-100/70 text-pink-500 flex items-center justify-center shadow-sm transition-transform group-hover:scale-105">
              <Gift className="h-5 w-5" />
            </div>
            <span className="text-[10px] font-bold text-neutral-500 group-hover:text-neutral-800 transition-colors truncate w-full text-center">
              Code bonus
            </span>
          </button>

          {/* Action 4: Pointage */}
          <button
            id="action-btn-pointage"
            onClick={handleDailyCheckin}
            disabled={pointageProcessing}
            className="flex flex-col items-center justify-center space-y-1.5 cursor-pointer focus:outline-none group disabled:opacity-50 select-none w-full"
          >
            <div className="w-12 h-12 rounded-2xl bg-emerald-100/70 text-emerald-500 flex items-center justify-center shadow-sm transition-transform group-hover:scale-105">
              {pointageProcessing ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <CalendarCheck className="h-5 w-5" />
              )}
            </div>
            <span className="text-[10px] font-bold text-neutral-500 group-hover:text-neutral-800 transition-colors truncate w-full text-center">
              Pointage
            </span>
          </button>

          {/* Action 5: Historique */}
          <button
            id="action-btn-historique"
            onClick={() => setModalType('history')}
            className="flex flex-col items-center justify-center space-y-1.5 cursor-pointer focus:outline-none group select-none w-full"
          >
            <div className="w-12 h-12 rounded-2xl bg-purple-100/70 text-purple-500 flex items-center justify-center shadow-sm transition-transform group-hover:scale-105">
              <History className="h-5 w-5" />
            </div>
            <span className="text-[10px] font-bold text-neutral-500 group-hover:text-neutral-800 transition-colors truncate w-full text-center">
              Historique
            </span>
          </button>
        </div>
      </div>

      {/* Pointage Feedbacks inside the main flow */}
      <AnimatePresence>
        {(pointageSuccessMsg || pointageErrorMsg) && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-2"
          >
            {pointageSuccessMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-2xl text-xs flex items-center space-x-2 font-semibold">
                <Check className="h-4 w-4 shrink-0" />
                <span>{pointageSuccessMsg}</span>
              </div>
            )}
            {pointageErrorMsg && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-600 rounded-2xl text-xs flex items-center space-x-2 font-semibold">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{pointageErrorMsg}</span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 5. MES PRODUITS SECTION (Banner image link and Active VIP Plans) */}
      <div className="space-y-3" id="mes-produits-home-section">
        <div className="flex justify-between items-center">
          <h3 className="font-display font-extrabold text-sm text-neutral-800 uppercase tracking-tight">
            Mes produits
          </h3>
          <button 
            id="btn-goto-products-tab"
            onClick={() => onTabChange('products')}
            className="text-xs font-bold text-sky-600 flex items-center space-x-0.5 hover:underline cursor-pointer"
          >
            <span>Voir boutique</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Promo banner container pointing to Products Tab */}
        <motion.div
          whileHover={{ scale: 1.01 }}
          onClick={() => onTabChange('products')}
          className="relative rounded-3xl overflow-hidden cursor-pointer shadow-sm border border-orange-500/10 h-32 group flex items-center p-6 bg-gradient-to-r from-emerald-800 to-teal-950 text-white"
        >
          {/* Subtle patterns overlay */}
          <div className="absolute inset-0 bg-black/10 mix-blend-overlay"></div>
          <div className="absolute -right-10 -bottom-10 opacity-15 text-white transform rotate-12">
            <Tractor className="w-40 h-40" />
          </div>

          <div className="relative z-10 space-y-1.5 max-w-[80%]">
            <span className="bg-amber-500 text-neutral-900 text-[8px] font-extrabold uppercase px-2 py-0.5 rounded-full tracking-wider">
              VIP Agriculture
            </span>
            <h4 className="font-display font-bold text-sm sm:text-base leading-tight">
              Achetez plus d'appareils, gagnez plus de revenus
            </h4>
            <p className="text-[10px] text-neutral-300">
              Rentabilisez vos cultures et récoltez des bénéfices automatiques.
            </p>
          </div>
          
          <div className="absolute right-4 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center transition-transform group-hover:translate-x-1">
            <ChevronRight className="h-5 w-5 text-white" />
          </div>
        </motion.div>

        {/* Active Plans list ("Mes terrains") */}
        {investments.length > 0 && (
          <div className="space-y-2 mt-2">
            <p className="text-[11px] text-neutral-500 font-mono uppercase tracking-widest font-bold pl-1">Mes Terrains Actifs ({investments.length})</p>
            {investments.map((inv) => (
              <div 
                key={inv.id} 
                className="p-3 bg-neutral-50 border border-neutral-200/60 rounded-2xl flex justify-between items-center text-xs"
              >
                <div className="flex items-center space-x-3">
                  <div className="h-10 w-10 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center">
                    <Tractor className="h-5 w-5" />
                  </div>
                  <div>
                    <h5 className="font-bold text-neutral-900">{inv.productName}</h5>
                    <p className="text-[10px] text-neutral-500 font-mono">Délai restant : {inv.daysRemaining.toFixed(1)}j / 30j</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[9px] bg-emerald-500/10 text-emerald-600 font-extrabold px-2 py-0.5 rounded-full block w-fit ml-auto">VIP ACTIF</span>
                  <span className="font-mono font-bold text-emerald-600 text-xs mt-1 block">+{inv.dailyRevenue} F/j</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 6. 🌱 CULTURES & ENTREPRISES PARTENAIRES (Dynamic scrolling va-et-vient system with grand layouts) */}
      <div className="bg-white border border-neutral-200/80 p-5 rounded-3xl shadow-sm space-y-6 overflow-hidden" id="dashboard-partners-scroll-section">
        <div className="space-y-1">
          <h3 className="font-display font-extrabold text-sm text-neutral-800 uppercase tracking-tight flex items-center gap-1.5">
            <span className="text-emerald-500 animate-pulse">🌱</span> Exploitations & Partenaires
          </h3>
          <p className="text-[11px] text-neutral-500">
            Suivi visuel immersif de nos fermes pilotes et distributeurs agréés
          </p>
        </div>

        {/* Lane 1: Cultures (Slides Left to Right, then back) - GRAND DISPLAY */}
        <div className="space-y-2">
          <div className="flex justify-between items-center px-1">
            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider font-mono">Cultures en cours d'exploitation</span>
            <span className="text-[9px] bg-emerald-500/10 text-emerald-600 px-2 py-0.5 rounded-full font-mono font-bold animate-pulse flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> PRODUCTION LIVE
            </span>
          </div>

          <div className="relative overflow-hidden w-full h-52 rounded-2xl bg-neutral-50 border border-neutral-100 flex items-center">
            <motion.div 
              className="flex space-x-4 px-4 shrink-0"
              animate={{ x: [0, -960, 0] }}
              transition={{
                repeat: Infinity,
                duration: 22,
                ease: "easeInOut"
              }}
            >
              {[
                { name: "Manioc local", region: "Région des Plateaux", img: "https://picsum.photos/seed/manioc3/500/350", cap: "145 t / cycle", fallbackGradient: "from-amber-700 to-yellow-600" },
                { name: "Maïs Doux", region: "Région Maritime", img: "https://picsum.photos/seed/corn5/500/350", cap: "320 t / cycle", fallbackGradient: "from-yellow-600 to-amber-500" },
                { name: "Riz irrigué", region: "Vallée de l'Oti", img: "https://picsum.photos/seed/rice2/500/350", cap: "410 t / cycle", fallbackGradient: "from-emerald-700 to-green-600" },
                { name: "Cacao Premium", region: "Kloto / Kpalimé", img: "https://picsum.photos/seed/cocoa1/500/350", cap: "95 t / cycle", fallbackGradient: "from-amber-900 to-yellow-800" },
                { name: "Palmier à huile", region: "Région Centrale", img: "https://picsum.photos/seed/palm4/500/350", cap: "280 t / cycle", fallbackGradient: "from-orange-700 to-yellow-600" },
                { name: "Anacarde Bio", region: "Région de la Kara", img: "https://picsum.photos/seed/cashew2/500/350", cap: "185 t / cycle", fallbackGradient: "from-yellow-700 to-amber-600" }
              ].map((item, idx) => (
                <div key={idx} className="relative w-64 h-44 rounded-2xl overflow-hidden border border-neutral-200/80 shadow-md shrink-0 bg-neutral-900 group">
                  {/* Backdrop gradient in case of image loading failure */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${item.fallbackGradient} opacity-90`} />
                  
                  <img 
                    src={item.img} 
                    alt={item.name} 
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-85 transition-transform duration-500 group-hover:scale-110" 
                    onError={(e) => {
                      // fallback to gradient only
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                  {/* High contrast dark gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-900/40 to-transparent"></div>
                  
                  {/* Card Content Overlay */}
                  <div className="absolute inset-x-3.5 bottom-3 flex flex-col justify-end text-white space-y-1 z-10">
                    <div className="flex items-center justify-between">
                      <span className="text-[8px] font-mono font-bold bg-emerald-500 text-white px-1.5 py-0.5 rounded-md uppercase tracking-wider">
                        Actif ✔
                      </span>
                      <span className="text-[9px] font-mono text-emerald-300 font-bold bg-emerald-950/70 px-1.5 py-0.5 rounded-md">
                        {item.cap}
                      </span>
                    </div>
                    <div>
                      <p className="font-extrabold text-sm tracking-tight text-white">{item.name}</p>
                      <p className="text-[10px] text-neutral-300 font-medium">{item.region}</p>
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* Lane 2: Entreprises (Counter movement, Slides Right to Left, then back) - GRAND DISPLAY */}
        <div className="space-y-2">
          <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider font-mono px-1 block">
            Réseau d'Entreprises Partenaires
          </span>
          
          <div className="relative overflow-hidden w-full h-52 rounded-2xl bg-neutral-50 border border-neutral-100 flex items-center">
            <motion.div 
              className="flex space-x-4 px-4 shrink-0"
              animate={{ x: [-960, 0, -960] }}
              transition={{
                repeat: Infinity,
                duration: 24,
                ease: "easeInOut"
              }}
            >
              {[
                { name: "Togo Bio-Farm", icon: "🚜", badge: "Production", img: "https://picsum.photos/seed/farm1/500/350", info: "Contrats d'achats signés", fallbackGradient: "from-sky-700 to-blue-600" },
                { name: "AgroSika Corp", icon: "🌱", badge: "Semences", img: "https://picsum.photos/seed/seeds2/500/350", info: "Fournisseur Certifié", fallbackGradient: "from-green-700 to-emerald-600" },
                { name: "West Africa Green", icon: "🌾", badge: "Distribution", img: "https://picsum.photos/seed/harvest3/500/350", info: "Chaîne logistique globale", fallbackGradient: "from-teal-700 to-green-600" },
                { name: "Sahel Agritech", icon: "🌽", badge: "Technologie", img: "https://picsum.photos/seed/tech5/500/350", info: "Irrigation solaire", fallbackGradient: "from-amber-700 to-yellow-600" },
                { name: "Benin Gold Seed", icon: "🥑", badge: "Exportation", img: "https://picsum.photos/seed/export4/500/350", info: "Liaison ports maritimes", fallbackGradient: "from-purple-700 to-indigo-600" },
                { name: "iAgri Capital", icon: "💰", badge: "Financement", img: "https://picsum.photos/seed/finance3/500/350", info: "Fonds de Garantie Souverain", fallbackGradient: "from-orange-700 to-red-600" }
              ].map((ent, idx) => (
                <div key={idx} className="relative w-64 h-44 rounded-2xl overflow-hidden border border-neutral-200/80 shadow-md shrink-0 bg-neutral-900 group">
                  {/* Backdrop gradient in case of image loading failure */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${ent.fallbackGradient} opacity-90`} />

                  <img 
                    src={ent.img} 
                    alt={ent.name} 
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-85 transition-transform duration-500 group-hover:scale-110" 
                    onError={(e) => {
                      // fallback to gradient only
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                  {/* High contrast dark gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-900/40 to-transparent"></div>
                  
                  {/* Card Content Overlay */}
                  <div className="absolute inset-x-3.5 bottom-3 flex flex-col justify-end text-white space-y-1 z-10">
                    <div className="flex items-center justify-between">
                      <span className="text-[8px] font-mono font-bold bg-sky-500 text-white px-1.5 py-0.5 rounded-md uppercase tracking-wider">
                        {ent.badge}
                      </span>
                      <span className="text-sm bg-black/40 p-1 rounded-md shrink-0">{ent.icon}</span>
                    </div>
                    <div>
                      <p className="font-extrabold text-sm tracking-tight text-white">{ent.name}</p>
                      <p className="text-[10px] text-neutral-300 font-medium">{ent.info}</p>
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </div>



      {/* RECHARGE, RETRAIT, HISTORY SYSTEM POPUP MODALS */}
      <AnimatePresence>
        {modalType !== 'none' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/60 backdrop-blur-sm animate-fadeIn" id="dashboard-modal-overlay">
            <motion.div 
              initial={{ opacity: 0, scale: 0.92, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 15 }}
              className="w-full max-w-sm bg-white border border-neutral-200 rounded-3xl overflow-hidden p-6 relative flex flex-col shadow-2xl max-h-[90vh] overflow-y-auto"
              id="dashboard-modal-content"
            >
              <div className="flex justify-between items-center border-b border-orange-500/10 pb-3 mb-4">
                <h4 className="font-display font-bold text-sm text-neutral-900 uppercase">
                  {modalType === 'deposit' ? 'Formulaire de Recharge' : modalType === 'withdraw' ? 'Créer une demande de Retrait' : 'Historique des Mouvements'}
                </h4>
                <button 
                  id="btn-close-modal"
                  onClick={() => setModalType('none')} 
                  className="p-1.5 hover:bg-neutral-100 rounded-lg text-neutral-500 hover:text-neutral-800 transition-colors cursor-pointer text-xs font-bold"
                >
                  ✕
                </button>
              </div>

              {/* Deposit & Withdraw Form View */}
              {(modalType === 'deposit' || modalType === 'withdraw') && (
                <form onSubmit={handleCreateTransaction} className="space-y-4" id="modal-operations-form">
                  
                  {formError && (
                    <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-rose-600 text-xs text-center font-semibold flex items-center space-x-1.5 justify-center">
                      <span>⚠️ {formError}</span>
                    </div>
                  )}

                  {formSuccess && (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-600 text-xs text-center font-bold flex items-center space-x-1.5 justify-center">
                      <span>✅ {formSuccess}</span>
                    </div>
                  )}

                  {modalType === 'deposit' && (
                    <div className="p-3.5 bg-orange-500/5 border border-orange-500/10 rounded-2xl text-xs space-y-1.5 text-neutral-700 leading-relaxed">
                      <p className="font-bold text-orange-600 uppercase text-[10px] tracking-wider">Consignes de versement :</p>
                      <p>1. Effectuez le transfert Mobile Money vers notre numéro officiel :</p>
                      <div className="bg-white p-2 rounded-lg border border-orange-500/5 font-mono text-center font-bold text-neutral-800 tracking-wide">
                        +228 90 99 00 11 (T-Money/WAVE)
                      </div>
                      <p className="text-[10px] text-neutral-500 italic mt-1">2. Soumettez ensuite ce formulaire avec votre numéro expéditeur et la référence.</p>
                    </div>
                  )}

                  {modalType === 'withdraw' && (
                    <div className="p-3.5 bg-neutral-50 border border-neutral-100 rounded-2xl text-xs text-neutral-700 space-y-1 leading-relaxed">
                      <p className="font-bold text-neutral-800 text-[10px] tracking-wider uppercase">Frais de retrait : 0%</p>
                      <p>Temps moyen de traitement : <span className="font-bold text-neutral-900">15 minutes</span>. Les fonds seront transférés sur le numéro ci-dessous.</p>
                      <p className="font-bold text-sky-600 mt-1 font-mono text-center bg-white p-2 rounded-lg border border-neutral-200/50">Solde disponible : {liveBalance.toLocaleString()} FCFA</p>
                    </div>
                  )}

                  {/* Operator Switch */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest block font-bold">Réseau Local</label>
                    <select
                      id="tx-operator"
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 cursor-pointer"
                    >
                      <option value="T-Money 🇹🇬 (+228 90 99 00 11)">T-Money Togo 🇹🇬 (+228 90 99 00 11)</option>
                      <option value="Moov Flooz 🇹🇬 (+228 99 11 00 22)">Moov Flooz Togo 🇹🇬 (+228 99 11 00 22)</option>
                      <option value="Wave Bénin/Sénégal 🇸🇳🇧🇯">Wave Money 🇸🇳🇧🇯</option>
                      <option value="MTN Mobile Money 🇨🇮🇧🇯">MTN Mobile Money 🇨🇮🇧🇯</option>
                      <option value="Orange Money 🇨🇮🇳🇪">Orange Money 🇨🇮🇳🇪</option>
                    </select>
                  </div>

                  {/* Input Amount */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest block font-bold">Montant en FCFA</label>
                    <input
                      id="tx-amount"
                      type="number"
                      required
                      placeholder={modalType === 'deposit' ? "Min. 1 000 FCFA" : "Min. 500 FCFA"}
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:outline-none focus:border-sky-500 font-mono font-bold"
                    />
                  </div>

                  {/* Sender Phone Number */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest block font-bold">
                      {modalType === 'deposit' ? 'Numéro de l’expéditeur' : 'Votre Numéro de Retrait'}
                    </label>
                    <input
                      id="tx-phone"
                      type="tel"
                      required
                      placeholder="Ex: 90123456"
                      value={senderPhone}
                      onChange={(e) => setSenderPhone(e.target.value.replace(/\D/g, ''))}
                      className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:outline-none focus:border-sky-500 font-mono"
                    />
                  </div>

                  {/* TX Block Reference (Deposits only) */}
                  {modalType === 'deposit' && (
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest block font-bold">ID / Référence de paiement</label>
                      <input
                        id="tx-ref"
                        type="text"
                        required
                        placeholder="Ex: Ref Tmoney / ID Wave"
                        value={txHash}
                        onChange={(e) => setTxHash(e.target.value)}
                        className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:outline-none focus:border-sky-500 font-mono"
                      />
                    </div>
                  )}

                  <motion.button
                    id="btn-submit-tx"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={processing}
                    className="w-full py-3 bg-sky-600 hover:bg-sky-700 font-bold text-white rounded-xl text-xs shadow-md flex justify-center items-center cursor-pointer transition-all disabled:opacity-50 mt-4 uppercase"
                  >
                    {processing ? (
                      <span className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    ) : (
                      <span>{modalType === 'deposit' ? 'Soumettre la recharge d’argent' : 'Confirmer la demande de retrait'}</span>
                    )}
                  </motion.button>
                </form>
              )}

              {/* Transactions History View inside Modal */}
              {modalType === 'history' && (
                <div className="flex-1 overflow-y-auto max-h-[350px] space-y-2 pr-1" id="history-box-scroll">
                  {transactions.length === 0 ? (
                    <p className="text-neutral-500 text-center text-xs py-10 font-mono">Aucun mouvement enregistré à ce jour.</p>
                  ) : (
                    transactions.map((tx) => (
                      <div 
                        key={tx.id} 
                        className="p-3 rounded-xl bg-neutral-50 border border-neutral-100 text-xs flex justify-between items-center shadow-sm"
                        id={`tx-historic-node-${tx.id}`}
                      >
                        <div>
                          <p className="font-bold uppercase text-[9px] tracking-wider font-mono flex items-center">
                            {tx.type === 'deposit' && <span className="text-emerald-600">● RECHARGE</span>}
                            {tx.type === 'withdrawal' && <span className="text-rose-600">● RETRAIT</span>}
                            {tx.type === 'commission' && <span className="text-orange-600">● COMMISSION PARRAINAGE</span>}
                            {tx.type === 'daily_claim' && <span className="text-amber-600">● INTÉRÊTS VIP</span>}
                            {tx.type === 'bonus_code' && <span className="text-yellow-600">● BONUS</span>}
                          </p>
                          <p className="text-[10px] text-neutral-600 mt-1 leading-normal">{tx.paymentMethod || tx.details || 'Aucune description'}</p>
                          <span className="text-[9px] text-neutral-400 font-mono block mt-1">{new Date(tx.createdAt).toLocaleString('fr-FR')}</span>
                        </div>

                        <div className="text-right flex-shrink-0 ml-3">
                          <p className={`font-mono font-bold text-xs ${tx.type === 'withdrawal' || tx.amount < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                            {tx.amount > 0 ? `+${tx.amount.toLocaleString()}` : tx.amount.toLocaleString()} F
                          </p>
                          <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded-full border block w-fit ml-auto mt-1 ${
                            tx.status === 'approved' || tx.status === 'completed' 
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-600 font-bold' 
                              : tx.status === 'rejected' 
                                ? 'bg-red-50 border-red-200 text-red-600 font-bold' 
                                : 'bg-amber-50 border-amber-200 text-amber-600 animate-pulse font-bold'
                          }`}>
                            {tx.status === 'approved' || tx.status === 'completed' ? 'Validé' : tx.status === 'rejected' ? 'Refusé' : 'Attente'}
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

      {/* 8 INTERACTIVE OPTIONS MODALS FOR THE "PLUS" SECTION */}
      <AnimatePresence>
        {activeOptionModal !== 'none' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-neutral-950/60 backdrop-blur-md z-50 flex items-center justify-center p-4"
            id="plus-option-modal-overlay"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white border border-neutral-200 w-full max-w-sm rounded-3xl p-6 shadow-2xl relative overflow-hidden max-h-[85vh] overflow-y-auto flex flex-col"
            >
              {/* Decorative top background blur */}
              <div className="absolute -top-24 w-48 h-48 bg-orange-500/5 rounded-full blur-3xl pointer-events-none"></div>

              {/* Modal Header */}
              <div className="flex justify-between items-center border-b border-neutral-150 pb-3 mb-4 shrink-0">
                <div className="flex items-center space-x-2">
                  {activeOptionModal === 'about' && <Info className="h-5 w-5 text-sky-600" />}
                  {activeOptionModal === 'rules' && <BookOpen className="h-5 w-5 text-indigo-600" />}
                  {activeOptionModal === 'history' && <History className="h-5 w-5 text-teal-600" />}
                  {activeOptionModal === 'support' && <Headphones className="h-5 w-5 text-emerald-600" />}
                  {activeOptionModal === 'download' && <Download className="h-5 w-5 text-amber-600 animate-pulse" />}
                  {activeOptionModal === 'bank' && <CreditCard className="h-5 w-5 text-rose-600" />}
                  {activeOptionModal === 'security' && <Lock className="h-5 w-5 text-neutral-600" />}
                  {activeOptionModal === 'promo' && <Gift className="h-5 w-5 text-pink-600" />}
                  
                  <h4 className="font-display font-bold text-sm text-neutral-900 uppercase tracking-tight">
                    {activeOptionModal === 'about' && 'À Propos de nous'}
                    {activeOptionModal === 'rules' && 'Règlement d\'iAgri'}
                    {activeOptionModal === 'history' && 'Historique de Compte'}
                    {activeOptionModal === 'support' && 'Service Clientèle'}
                    {activeOptionModal === 'download' && 'Télécharger l\'APK'}
                    {activeOptionModal === 'bank' && 'Compte Mobile Money'}
                    {activeOptionModal === 'security' && 'Modifier MDP'}
                    {activeOptionModal === 'promo' && 'Cadeaux'}
                  </h4>
                </div>
                
                <button
                  id="plus-modal-close-btn"
                  onClick={() => {
                    setActiveOptionModal('none');
                    setPromoError(null);
                    setPromoSuccess(null);
                    setSecError(null);
                    setSecSuccess(null);
                    setBankSavedMsg(null);
                  }}
                  className="p-1 hover:bg-neutral-100 rounded-lg text-neutral-500 font-bold"
                >
                  ✕
                </button>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto space-y-4">
                
                {/* 1. À PROPOS */}
                {activeOptionModal === 'about' && (
                  <div className="space-y-3.5 text-xs text-neutral-600 leading-relaxed" id="modal-content-about">
                    <div className="bg-emerald-500/5 p-4 rounded-2xl border border-emerald-500/10 space-y-2">
                      <h5 className="font-bold text-neutral-950 flex items-center">
                        <Award className="h-4 w-4 mr-1.5 text-emerald-600 animate-pulse" /> iAgri Investissement agricole
                      </h5>
                      <p className="text-[11px]">
                        <strong>iAgri Invest</strong> est le leader ouest-africain de l'agriculture numérique participative. Nous permettons aux investisseurs de parrainer des projets de culture et d'élevage rentables et sécurisés.
                      </p>
                    </div>

                    <p>
                      Notre mission est de démocratiser le financement de l'agriculture locale en canalisant l'épargne vers les coopératives rurales. En combinant la transparence technologique et l'expertise agronomique, nous assurons des rendements stables et garantis.
                    </p>

                    <div className="grid grid-cols-2 gap-2 text-center pt-2">
                      <div className="p-3 bg-neutral-50 rounded-2xl border border-neutral-100">
                        <p className="font-mono font-extrabold text-sm text-emerald-600">+10,000</p>
                        <p className="text-[9px] text-neutral-500 uppercase mt-0.5">Membres Actifs</p>
                      </div>
                      <div className="p-3 bg-neutral-50 rounded-2xl border border-neutral-100">
                        <p className="font-mono font-extrabold text-sm text-sky-600">100%</p>
                        <p className="text-[9px] text-neutral-500 uppercase mt-0.5">Rendement Garanti</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. RÈGLEMENT */}
                {activeOptionModal === 'rules' && (
                  <div className="space-y-3.5 text-xs text-neutral-600 leading-relaxed" id="modal-content-rules">
                    <p>
                      Bienvenue sur la charte contractuelle d'<strong>iAgri</strong>. Pour garantir une sécurité absolue des fonds de notre communauté, chaque membre accepte les conditions suivantes :
                    </p>

                    <div className="space-y-3">
                      <div className="flex items-start space-x-2.5">
                        <span className="h-5 w-5 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[10px] font-bold text-indigo-600 shrink-0 mt-0.5">1</span>
                        <div>
                          <h5 className="font-bold text-neutral-900 text-[11px]">Achat de VIP unique ou multiple</h5>
                          <p className="text-[10px] text-neutral-500 leading-normal">Vous pouvez souscrire à plusieurs plans de cultures ou d'élevages simultanément pour cumuler vos intérêts journaliers.</p>
                        </div>
                      </div>

                      <div className="flex items-start space-x-2.5">
                        <span className="h-5 w-5 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[10px] font-bold text-indigo-600 shrink-0 mt-0.5">2</span>
                        <div>
                          <h5 className="font-bold text-neutral-900 text-[11px]">Dépôts et validation de transaction</h5>
                          <p className="text-[10px] text-neutral-500 leading-normal">Toute tentative de fraude avec une fausse référence de paiement entraînera la suspension immédiate du compte.</p>
                        </div>
                      </div>

                      <div className="flex items-start space-x-2.5">
                        <span className="h-5 w-5 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[10px] font-bold text-indigo-600 shrink-0 mt-0.5">3</span>
                        <div>
                          <h5 className="font-bold text-neutral-900 text-[11px]">Processus de retrait automatique</h5>
                          <p className="text-[10px] text-neutral-500 leading-normal">Les retraits sont libres de frais et sont reversés sous 15 minutes sur le réseau Mobile Money sélectionné.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. HISTORIQUE */}
                {activeOptionModal === 'history' && (
                  <div className="space-y-3" id="modal-content-history">
                    {/* Tabs switcher inside the historical modal */}
                    <div className="flex border-b border-neutral-100 p-0.5 bg-neutral-100 rounded-2xl">
                      <button
                        onClick={() => setHistoryTab('deposits')}
                        className={`flex-1 py-1.5 rounded-xl text-[10px] font-bold uppercase transition-colors cursor-pointer text-center ${
                          historyTab === 'deposits' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-800'
                        }`}
                      >
                        Dépôts
                      </button>
                      <button
                        onClick={() => setHistoryTab('withdrawals')}
                        className={`flex-1 py-1.5 rounded-xl text-[10px] font-bold uppercase transition-colors cursor-pointer text-center ${
                          historyTab === 'withdrawals' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-800'
                        }`}
                      >
                        Retraits
                      </button>
                      <button
                        onClick={() => setHistoryTab('earnings')}
                        className={`flex-1 py-1.5 rounded-xl text-[10px] font-bold uppercase transition-colors cursor-pointer text-center ${
                          historyTab === 'earnings' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-800'
                        }`}
                      >
                        Gains
                      </button>
                    </div>

                    <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1 pt-1">
                      {historyTab === 'deposits' && (
                        depositTx.length === 0 ? (
                          <p className="text-neutral-400 italic text-center py-6 text-[10px]">Aucune recharge de fonds.</p>
                        ) : (
                          depositTx.map(tx => (
                            <div key={tx.id} className="p-2.5 bg-neutral-50 rounded-xl border border-neutral-150 flex justify-between items-center text-[11px]">
                              <div>
                                <p className="font-bold text-neutral-800 uppercase text-[9px]">{tx.paymentMethod}</p>
                                <p className="text-[9px] text-neutral-400 font-mono mt-0.5">{new Date(tx.createdAt).toLocaleString('fr-FR')}</p>
                              </div>
                              <span className="font-mono font-bold text-emerald-600">+{tx.amount} F</span>
                            </div>
                          ))
                        )
                      )}

                      {historyTab === 'withdrawals' && (
                        withdrawTx.length === 0 ? (
                          <p className="text-neutral-400 italic text-center py-6 text-[10px]">Aucun retrait enregistré.</p>
                        ) : (
                          withdrawTx.map(tx => (
                            <div key={tx.id} className="p-2.5 bg-neutral-50 rounded-xl border border-neutral-150 flex justify-between items-center text-[11px]">
                              <div>
                                <p className="font-bold text-neutral-800 uppercase text-[9px]">{tx.paymentMethod}</p>
                                <p className="text-[9px] text-neutral-400 font-mono mt-0.5">{new Date(tx.createdAt).toLocaleString('fr-FR')}</p>
                              </div>
                              <span className="font-mono font-bold text-rose-600">-{tx.amount} F</span>
                            </div>
                          ))
                        )
                      )}

                      {historyTab === 'earnings' && (
                        earningsTx.length === 0 ? (
                          <p className="text-neutral-400 italic text-center py-6 text-[10px]">Aucun gain contractuel.</p>
                        ) : (
                          earningsTx.map(tx => (
                            <div key={tx.id} className="p-2.5 bg-neutral-50 rounded-xl border border-neutral-150 flex justify-between items-center text-[11px]">
                              <div>
                                <p className="font-bold text-neutral-800 uppercase text-[9px]">
                                  {tx.type === 'daily_claim' && '📈 INTÉRÊTS'}
                                  {tx.type === 'commission' && '🤝 COMMISSION'}
                                  {tx.type === 'bonus_code' && '🎁 BONUS'}
                                </p>
                                <p className="text-[9px] text-neutral-500 truncate max-w-[150px] mt-0.5">{tx.details || tx.paymentMethod}</p>
                              </div>
                              <span className="font-mono font-bold text-emerald-600">+{tx.amount} F</span>
                            </div>
                          ))
                        )
                      )}
                    </div>
                  </div>
                )}

                {/* 4. SERVICE CLIENT (WhatsApp redirect / credentials details) */}
                {activeOptionModal === 'support' && (
                  <div className="space-y-4 text-xs text-neutral-600 leading-relaxed" id="modal-content-support">
                    <p>
                      Notre équipe de support client est à votre disposition <strong>24h/24 et 7j/7</strong> pour toute question concernant vos investissements, recharges, ou retraits.
                    </p>

                    <div className="p-3 bg-emerald-500/5 rounded-2xl border border-emerald-500/10 space-y-1 text-[11px]">
                      <p className="font-bold text-emerald-700">Canal Direct WhatsApp :</p>
                      <p className="font-mono text-neutral-900 font-bold">+228 90 99 00 11</p>
                    </div>

                    <motion.a
                      id="support-modal-whatsapp-link"
                      href="https://wa.me/22890990011?text=Bonjour%20iAgri,%20je%20souhaite%20obtenir%20une%20aide."
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-center rounded-xl shadow-md flex justify-center items-center space-x-1.5 cursor-pointer uppercase tracking-tight text-[11px]"
                    >
                      <Smartphone className="h-4 w-4 text-white" />
                      <span>Ouvrir WhatsApp Messenger</span>
                    </motion.a>
                  </div>
                )}

                {/* 5. TÉLÉCHARGER L'APK */}
                {activeOptionModal === 'download' && (
                  <div className="space-y-4 text-xs text-neutral-600 text-center" id="modal-content-download">
                    <p className="text-left">
                      Accédez plus rapidement à votre tableau de bord en installant notre application mobile sécurisée <strong>iAgri.apk</strong> pour téléphones Android.
                    </p>

                    {isDownloading ? (
                      <div className="space-y-2 p-4 bg-neutral-50 rounded-2xl border border-neutral-100">
                        <div className="flex justify-between text-[10px] font-mono font-bold text-neutral-500">
                          <span>Téléchargement en cours...</span>
                          <span>{downloadProgress}%</span>
                        </div>
                        <div className="w-full bg-neutral-200 h-2.5 rounded-full overflow-hidden">
                          <div 
                            className="bg-amber-500 h-full transition-all duration-150 rounded-full"
                            style={{ width: `${downloadProgress}%` }}
                          ></div>
                        </div>
                        <p className="text-[9px] text-neutral-400 italic">Installation sécurisée de iAgri_v2.4.apk...</p>
                      </div>
                    ) : downloadProgress === 100 ? (
                      <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-150 space-y-2">
                        <p className="font-mono font-bold text-emerald-600 uppercase text-[10px]">TÉLÉCHARGEMENT COMPLÉTÉ</p>
                        <p className="text-[10px] text-neutral-500">Le fichier iAgri.apk a été enregistré dans vos téléchargements. Ouvrez-le pour installer l'application.</p>
                      </div>
                    ) : (
                      <div className="p-4 bg-amber-500/5 rounded-2xl border border-amber-500/10 text-neutral-500 italic text-[11px] leading-normal">
                        Fichier léger optimisé (8.2 Mo) avec double authentification bancaire intégrée.
                      </div>
                    )}

                    <motion.button
                      id="download-apk-btn"
                      onClick={handleSimulatedDownload}
                      disabled={isDownloading}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-neutral-900 font-bold rounded-xl shadow-md flex justify-center items-center space-x-1.5 cursor-pointer disabled:opacity-50 text-[11px] uppercase"
                    >
                      <Download className="h-4 w-4" />
                      <span>{isDownloading ? 'Téléchargement...' : 'Télécharger l\'APK pour Android'}</span>
                    </motion.button>
                  </div>
                )}

                {/* 6. LIER UN COMPTE DE RETRAIT */}
                {activeOptionModal === 'bank' && (
                  <form onSubmit={handleSaveBankDetails} className="space-y-4 text-xs text-neutral-600" id="modal-content-bank">
                    <p>
                      Configurez et enregistrez votre compte Mobile Money par défaut pour le versement ultra-rapide de vos dividendes de cultures.
                    </p>

                    {bankSavedMsg && (
                      <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-2xl text-center font-bold">
                        {bankSavedMsg}
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono text-neutral-500 uppercase font-bold tracking-wider block">Sélectionnez l'opérateur</label>
                      <select
                        value={bankOperator}
                        onChange={(e) => setBankOperator(e.target.value)}
                        className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-rose-500 text-neutral-800 cursor-pointer"
                      >
                        <option value="T-Money 🇹🇬">T-Money (Togo)</option>
                        <option value="Moov Flooz 🇹🇬">Moov Flooz (Togo)</option>
                        <option value="Wave Bénin/Sénégal 🇸🇳🇧🇯">Wave Money</option>
                        <option value="MTN Mobile Money">MTN MoMo</option>
                        <option value="Orange Money">Orange Money</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono text-neutral-500 uppercase font-bold tracking-wider block">Numéro de téléphone de retrait</label>
                      <input
                        type="tel"
                        required
                        placeholder="Ex: 90 99 00 11"
                        value={bankPhone}
                        onChange={(e) => setBankPhone(e.target.value)}
                        className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl font-mono text-neutral-800 focus:outline-none focus:border-rose-500"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono text-neutral-500 uppercase font-bold tracking-wider block">Nom du titulaire du compte</label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: Wilfried Ahlin"
                        value={bankAccountName}
                        onChange={(e) => setBankAccountName(e.target.value)}
                        className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-neutral-800 focus:outline-none focus:border-rose-500 font-semibold"
                      />
                    </div>

                    <motion.button
                      type="submit"
                      disabled={bankProcessing}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full py-3 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-md flex justify-center items-center cursor-pointer disabled:opacity-50 text-[11px] uppercase tracking-tight"
                    >
                      {bankProcessing ? 'Liaison en cours...' : 'Lier mon compte Mobile Money'}
                    </motion.button>
                  </form>
                )}

                {/* 7. MODIFIER LE MOT DE PASSE */}
                {activeOptionModal === 'security' && (
                  <form onSubmit={handleUpdatePassword} className="space-y-4 text-xs text-neutral-600" id="modal-content-security">
                    <p>
                      Mettez à jour le mot de passe de connexion de votre compte pour renforcer sa sécurité globale.
                    </p>

                    {secError && (
                      <div className="p-3 bg-rose-50 border border-rose-200 text-rose-600 rounded-xl text-center font-bold">
                        ⚠️ {secError}
                      </div>
                    )}

                    {secSuccess && (
                      <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-xl text-center font-bold">
                        ✅ {secSuccess}
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono text-neutral-500 uppercase font-bold block">Mot de passe actuel</label>
                      <input
                        type="password"
                        required
                        placeholder="Mot de passe actuel"
                        value={oldPassword}
                        onChange={(e) => setOldPassword(e.target.value)}
                        className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-neutral-800 focus:outline-none focus:border-orange-500"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono text-neutral-500 uppercase font-bold block">Nouveau mot de passe</label>
                      <input
                        type="password"
                        required
                        placeholder="Nouveau mot de passe"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-neutral-800 focus:outline-none focus:border-orange-500"
                      />
                    </div>

                    <motion.button
                      type="submit"
                      disabled={secProcessing}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full py-3 bg-neutral-800 hover:bg-neutral-900 text-white font-bold rounded-xl shadow-md flex justify-center items-center cursor-pointer disabled:opacity-50 text-[11px] uppercase"
                    >
                      {secProcessing ? 'Modification...' : 'Modifier mon mot de passe'}
                    </motion.button>
                  </form>
                )}

                {/* 8. CADEAUX & CODES PROMOS */}
                {activeOptionModal === 'promo' && (
                  <form onSubmit={handleRedeemPromo} className="space-y-4 text-xs text-neutral-600" id="modal-content-promo">
                    <p>
                      Entrez un code promotionnel ou d'activation fourni par l'administrateur iAgri ou votre parrain pour créditer instantanément votre solde.
                    </p>

                    {promoError && (
                      <div className="p-3 bg-rose-50 border border-rose-200 text-rose-600 rounded-xl text-center font-bold">
                        ⚠️ {promoError}
                      </div>
                    )}

                    {promoSuccess && (
                      <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-xl text-center font-bold">
                        ✅ {promoSuccess}
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono text-neutral-500 uppercase font-bold block">Entrez le code promotionnel</label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: SPECIALVIP"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                        className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 focus:border-pink-500 rounded-xl text-sm focus:outline-none text-neutral-800 font-mono font-bold text-center tracking-widest uppercase shadow-inner"
                      />
                    </div>

                    <motion.button
                      type="submit"
                      disabled={promoProcessing || !promoCode.trim()}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full py-3 bg-pink-600 hover:bg-pink-700 text-white font-bold rounded-xl shadow-md flex justify-center items-center cursor-pointer disabled:opacity-50 text-[11px] uppercase"
                    >
                      {promoProcessing ? 'Validation...' : 'Réclamer mon cadeau financier'}
                    </motion.button>
                  </form>
                )}

              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
