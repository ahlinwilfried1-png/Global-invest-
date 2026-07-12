import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, Key, LogOut, Shield, Fingerprint, Sparkles, Check, ShieldCheck,
  Wallet, ArrowUpRight, ArrowDownLeft, History, Info, Copy, Smartphone,
  AlertCircle, HelpCircle, FileText, TrendingUp, RefreshCw, Headphones,
  Download, CreditCard, Lock, Gift, BookOpen, Send
} from 'lucide-react';
import { User as UserType, Transaction } from '../types';
import AdminPanel from './AdminPanel';

interface ProfileProps {
  user: UserType;
  transactions: Transaction[];
  onTriggerRefresh: () => void;
  onLogout: () => void;
  onAdminUnlock: () => void;
  onTabChange?: (tab: 'home' | 'products' | 'referrals' | 'profile') => void;
}

export default function Profile({ user, transactions, onTriggerRefresh, onLogout, onAdminUnlock, onTabChange }: ProfileProps) {
  // SECURE ELEVATION STATES (Only for Admin Access)
  const [showEmbeddedAdmin, setShowEmbeddedAdmin] = useState(false);
  const [isAdminAuthOpen, setIsAdminAuthOpen] = useState(false);
  const [adminPin, setAdminPin] = useState('');
  const [isFingerprintScanning, setIsFingerprintScanning] = useState(false);
  const [isFingerprintSuccess, setIsFingerprintSuccess] = useState(false);
  const [isElevating, setIsElevating] = useState(false);
  const [elevateMessage, setElevateMessage] = useState('');
  const [isElevateSuccess, setIsElevateSuccess] = useState(false);
  const [showAdminPinField, setShowAdminPinField] = useState(false);

  // Form submission modal states
  const [modalType, setModalType] = useState<'none' | 'deposit' | 'withdraw'>('none');
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('T-Money 🇹🇬 (+228 90 99 00 11)');
  const [senderPhone, setSenderPhone] = useState('');
  const [txHash, setTxHash] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  // General feedback copy
  const [copiedAccount, setCopiedAccount] = useState(false);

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

  const triggerFingerprintScan = () => {
    setIsFingerprintScanning(true);
    setElevateMessage("Chiffrement militaire actif... Analyse biométrique en cours...");
    
    setTimeout(() => {
      setIsFingerprintScanning(false);
      setIsFingerprintSuccess(true);
      setElevateMessage("Validation biométrique : RECONNUE. Veuillez entrer votre code PIN d'autorisation.");
      setShowAdminPinField(true);
    }, 1800);
  };

  const handleElevatePrivileges = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminPin) return;

    setIsElevating(true);
    setElevateMessage('');

    try {
      const response = await fetch('/api/admin/elevate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gi_session_token')}`
        },
        body: JSON.stringify({ pin: adminPin })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Échec d'autorisation renforcée.");
      }

      setIsElevateSuccess(true);
      setElevateMessage(data.message);
      
      onTriggerRefresh(); // dynamically upgrade roles
      setShowEmbeddedAdmin(true);

      setTimeout(() => {
        setIsAdminAuthOpen(false);
        onAdminUnlock(); // shifts view tab to Console
      }, 1400);

    } catch (err: any) {
      setElevateMessage(err.message);
      setIsFingerprintScanning(false);
      setIsFingerprintSuccess(false);
      setShowAdminPinField(false);
      setAdminPin('');
    } finally {
      setIsElevating(false);
    }
  };

  const handleCopyAccount = () => {
    navigator.clipboard.writeText(`GI-${user.id.substring(0, 8).toUpperCase()}`);
    setCopiedAccount(true);
    setTimeout(() => setCopiedAccount(false), 2000);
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

  // REDEEM PROMO CODE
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

  // Filter transactions
  const depositTransactions = transactions.filter(t => t.type === 'deposit');
  const withdrawalTransactions = transactions.filter(t => t.type === 'withdrawal');

  return (
    <div className="space-y-6 text-neutral-800 pb-20 animate-fadeIn" id="profile-tab-view">
      
      {/* Visual Profil Banner Header */}
      <div className="glass-panel p-6 rounded-3xl flex flex-col sm:flex-row items-center gap-4 relative overflow-hidden shadow-md" id="profile-hero-card">
        <div className="h-16 w-16 bg-gradient-to-tr from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center font-display text-2xl font-bold border border-orange-400 text-white shadow-lg">
          {user.fullName ? user.fullName.substring(0, 2).toUpperCase() : 'GI'}
        </div>

        <div className="text-center sm:text-left space-y-1 flex-1">
          <div className="flex items-center justify-center sm:justify-start space-x-2">
            <h2 className="font-display font-bold text-lg text-neutral-900">{user.fullName}</h2>
            <span className="bg-orange-500/10 border border-orange-500/20 px-2 py-0.5 rounded text-[9px] font-mono tracking-widest text-orange-600 font-bold uppercase">
              {user.role}
            </span>
          </div>
          <p className="text-xs text-neutral-500 font-mono tracking-wide">ID de Compte: #GI-{user.id.substring(0, 8).toUpperCase()}</p>
        </div>
      </div>

      {/* COMPTE & SOLDE GENERAL PANEL */}
      <div className="glass-panel p-6 rounded-3xl shadow-md space-y-6 relative overflow-hidden" id="account-info-card">
        <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/5 rounded-full blur-2xl pointer-events-none"></div>
        
        <div>
          {/* Solde du compte */}
          <div className="space-y-1.5" id="profile-solde-compte">
            <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-500 block font-bold">
              Solde du compte
            </span>
            <div className="flex items-center justify-between bg-orange-500/5 border border-orange-500/10 p-3 rounded-2xl">
              <div className="flex items-baseline space-x-1.5">
                <span className="font-display text-lg font-extrabold text-neutral-900">
                  {user.balance.toLocaleString('fr-FR')}
                </span>
                <span className="text-[10px] font-mono text-orange-600 font-bold">FCFA</span>
              </div>
              <Wallet className="h-4 w-4 text-orange-500" />
            </div>
          </div>
        </div>

        {/* RECHARGE & RETRAIT ACTIONS INSIDE PROFILE */}
        <div className="pt-2 border-t border-neutral-100" id="profile-actions-recharge-retrait">
          <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-500 block font-bold mb-3">
            Recharge & Retrait
          </span>
          <div className="grid grid-cols-2 gap-3.5">
            <motion.button
              id="profile-btn-recharge"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => { setFormError(null); setModalType('deposit'); }}
              className="flex items-center justify-center space-x-2 bg-orange-500 hover:bg-orange-600 py-3 px-4 rounded-2xl shadow-md shadow-orange-500/15 cursor-pointer text-white font-bold font-display text-xs uppercase"
            >
              <ArrowUpRight className="h-4 w-4 text-white" />
              <span>Recharger</span>
            </motion.button>

            <motion.button
              id="profile-btn-withdrawal"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => { setFormError(null); setModalType('withdraw'); }}
              className="flex items-center justify-center space-x-2 bg-white border border-orange-500/15 hover:border-orange-500/30 hover:bg-orange-500/5 py-3 px-4 rounded-2xl cursor-pointer text-neutral-800 font-bold font-display text-xs uppercase"
            >
              <ArrowDownLeft className="h-4 w-4 text-orange-600" />
              <span>Retrait</span>
            </motion.button>
          </div>
        </div>
      </div>

      {/* SECTION: PLUS (STYLE GRID DE LOGOS D'APPLICATIONS) */}
      <div className="glass-panel p-5 rounded-3xl border border-neutral-150 space-y-4" id="profile-plus-section-card">
        <h3 className="font-display font-extrabold text-sm text-neutral-800 uppercase tracking-tight pl-1" id="plus-section-title">
          Plus
        </h3>

        <div className="grid grid-cols-4 gap-y-5 gap-x-2 justify-items-center" id="plus-applications-grid">
          {/* 1. À propos */}
          <button
            onClick={() => setActiveOptionModal('about')}
            className="flex flex-col items-center space-y-2 cursor-pointer focus:outline-none group select-none w-full"
          >
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm bg-[#E0F2FE] text-[#0369A1] transition-all duration-300 hover:scale-110 border border-[#BAE6FD]">
              <Info className="h-5.5 w-5.5" />
            </div>
            <span className="text-[10px] font-semibold text-neutral-600 group-hover:text-neutral-900 text-center truncate w-full">
              À propos
            </span>
          </button>

          {/* 2. Règlement */}
          <button
            onClick={() => setActiveOptionModal('rules')}
            className="flex flex-col items-center space-y-2 cursor-pointer focus:outline-none group select-none w-full"
          >
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm bg-[#F5F3FF] text-[#6366F1] transition-all duration-300 hover:scale-110 border border-[#DDD6FE]">
              <BookOpen className="h-5.5 w-5.5" />
            </div>
            <span className="text-[10px] font-semibold text-neutral-600 group-hover:text-neutral-900 text-center truncate w-full">
              Règlement
            </span>
          </button>

          {/* 3. Historique */}
          <button
            onClick={() => setActiveOptionModal('history')}
            className="flex flex-col items-center space-y-2 cursor-pointer focus:outline-none group select-none w-full"
          >
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm bg-[#E0F2FE] text-[#0D9488] transition-all duration-300 hover:scale-110 border border-[#CCFBF1]">
              <History className="h-5.5 w-5.5" />
            </div>
            <span className="text-[10px] font-semibold text-neutral-600 group-hover:text-neutral-900 text-center truncate w-full">
              Historique
            </span>
          </button>

          {/* 4. Service client */}
          <button
            onClick={() => setActiveOptionModal('support')}
            className="flex flex-col items-center space-y-2 cursor-pointer focus:outline-none group select-none w-full"
          >
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm bg-[#E2FBF0] text-[#059669] transition-all duration-300 hover:scale-110 border border-[#A7F3D0]">
              <Headphones className="h-5.5 w-5.5" />
            </div>
            <span className="text-[10px] font-semibold text-neutral-600 group-hover:text-neutral-900 text-center truncate w-full">
              Service client
            </span>
          </button>

          {/* 5. Télécharger */}
          <button
            onClick={() => setActiveOptionModal('download')}
            className="flex flex-col items-center space-y-2 cursor-pointer focus:outline-none group select-none w-full"
          >
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm bg-[#FEF3C7] text-[#D97706] transition-all duration-300 hover:scale-110 border border-[#FDE68A]">
              <Download className="h-5.5 w-5.5 text-[#D97706]" />
            </div>
            <span className="text-[10px] font-semibold text-neutral-600 group-hover:text-neutral-900 text-center truncate w-full">
              Télécharger
            </span>
          </button>

          {/* 6. Compte Bancaire */}
          <button
            onClick={() => setActiveOptionModal('bank')}
            className="flex flex-col items-center space-y-2 cursor-pointer focus:outline-none group select-none w-full"
          >
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm bg-[#FFE4E6] text-[#E11D48] transition-all duration-300 hover:scale-110 border border-[#FECDD3]">
              <CreditCard className="h-5.5 w-5.5" />
            </div>
            <span className="text-[10px] font-semibold text-neutral-600 group-hover:text-neutral-900 text-center truncate w-full">
              Lier carte
            </span>
          </button>

          {/* 7. Modifier MDP */}
          <button
            onClick={() => setActiveOptionModal('security')}
            className="flex flex-col items-center space-y-2 cursor-pointer focus:outline-none group select-none w-full"
          >
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm bg-[#F3F4F6] text-[#4B5563] transition-all duration-300 hover:scale-110 border border-[#E5E7EB]">
              <Lock className="h-5.5 w-5.5" />
            </div>
            <span className="text-[10px] font-semibold text-neutral-600 group-hover:text-neutral-900 text-center truncate w-full">
              Modifier MDP
            </span>
          </button>

          {/* 8. Code Promo / Cadeaux */}
          <button
            onClick={() => setActiveOptionModal('promo')}
            className="flex flex-col items-center space-y-2 cursor-pointer focus:outline-none group select-none w-full"
          >
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm bg-[#FCE7F3] text-[#DB2777] transition-all duration-300 hover:scale-110 border border-[#FBCFE8]">
              <Gift className="h-5.5 w-5.5 text-pink-600" />
            </div>
            <span className="text-[10px] font-semibold text-neutral-600 group-hover:text-neutral-900 text-center truncate w-full">
              Cadeaux
            </span>
          </button>
        </div>
      </div>

      {/* DISCONNECTION TRIGGER */}
      <div className="pt-2 animate-fadeIn" id="disconnection-box">
        <button
          id="btn-trigger-logout"
          onClick={onLogout}
          className="w-full py-3 bg-red-50 hover:bg-red-500 border border-red-200 hover:border-red-500 rounded-2xl text-red-600 hover:text-white font-bold font-display text-xs sm:text-sm transition-all flex justify-center items-center space-x-1.5 cursor-pointer shadow-sm"
        >
          <LogOut className="h-4 w-4" />
          <span>Fermer ma Session (Déconnexion)</span>
        </button>
      </div>

      {/* HIGHLY SECURED WILI ADMIN CONTROLS GATEWAY */}
      {(user.fullName.toLowerCase().includes('wili') || user.fullName.toLowerCase().includes('wilfried') || user.role === 'admin') && (
        <div className="bg-gradient-to-br from-orange-50 to-orange-100/40 border-2 border-orange-500/30 p-5 rounded-3xl shadow-lg space-y-4 relative overflow-hidden mt-6" id="wili-admin-secured-gate">
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-3.5">
              <div className="bg-orange-500/10 border border-orange-500/30 p-3 rounded-2xl text-orange-600 shadow-sm animate-pulse">
                <Shield className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-display font-extrabold text-sm text-neutral-900 tracking-tight flex items-center">
                  🛡️ CONSOLE ADMINISTRATEUR WILI
                  <Sparkles className="h-4 w-4 ml-2 text-orange-500 fill-orange-500/20" />
                </h3>
                <p className="text-[10px] text-neutral-600 mt-1 leading-relaxed">
                  Pôle d'administration et de supervision multi-comptes. Authentification renforcée requise pour le déverrouillage de la console.
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              id="btn-open-admin-gate"
              onClick={() => {
                setIsAdminAuthOpen(true);
                setAdminPin('');
                setIsFingerprintScanning(false);
                setIsFingerprintSuccess(false);
                setShowAdminPinField(false);
                setElevateMessage("Prêt pour la double authentification sécurisée.");
              }}
              className="px-5 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-display font-bold text-xs rounded-xl shadow-md transition-all flex items-center space-x-1.5 cursor-pointer uppercase tracking-tight"
            >
              <Key className="h-3.5 w-3.5" />
              <span>DÉVERROUILLER ESPACE ADMIN</span>
            </button>
          </div>
        </div>
      )}

      {/* EMBEDDED REAL-TIME ADMIN PANEL Workspace in Profile Tab */}
      {user.role === 'admin' && (
        <div className="border border-orange-500/20 bg-white rounded-3xl overflow-hidden shadow-xl space-y-4 mt-6" id="embedded-admin-panel-block">
          <div className="bg-neutral-50 p-4 flex justify-between items-center border-b border-orange-500/10">
            <div className="flex items-center space-x-2">
              <Shield className="h-5 w-5 text-orange-500" />
              <div>
                <h3 className="font-display font-bold text-xs text-neutral-900 uppercase tracking-wider">Console d'Administration Intégrée</h3>
                <span className="text-[9px] text-orange-600 font-mono tracking-widest uppercase block">Écran actif au niveau profil</span>
              </div>
            </div>

            <button
              id="btn-toggle-embedded-admin"
              onClick={() => setShowEmbeddedAdmin(!showEmbeddedAdmin)}
              className={`px-4 py-1.5 rounded-lg text-[10px] font-mono font-extrabold uppercase transition-all tracking-wider cursor-pointer ${
                showEmbeddedAdmin 
                  ? 'bg-rose-500/20 text-rose-600 border border-rose-500/30' 
                  : 'bg-orange-500/10 text-orange-600 border border-orange-500/30'
              }`}
            >
              {showEmbeddedAdmin ? '▼ MASQUER LA CONSOLE' : '▲ AFFICHER LA CONSOLE'}
            </button>
          </div>

          <AnimatePresence>
            {showEmbeddedAdmin && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-white overflow-hidden"
              >
                <div className="p-1">
                  <AdminPanel onTriggerRefresh={onTriggerRefresh} onTabChange={onTabChange} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* RECHARGE & RETRAIT SYSTEM MODALS INSIDE PROFILE */}
      <AnimatePresence>
        {modalType !== 'none' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-neutral-950/60 backdrop-blur-md z-50 flex items-center justify-center p-4"
            id="profile-transaction-modal-overlay"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white border border-orange-500/10 w-full max-w-sm rounded-3xl p-6 shadow-2xl relative overflow-hidden"
            >
              <div className="absolute -top-24 w-48 h-48 bg-orange-500/5 rounded-full blur-3xl pointer-events-none"></div>

              {/* Header */}
              <div className="flex justify-between items-center border-b border-orange-500/10 pb-3.5 mb-4">
                <h4 className="font-display font-bold text-base text-neutral-900">
                  {modalType === 'deposit' ? 'Formulaire de Recharge' : 'Créer une demande de Retrait'}
                </h4>
                <button 
                  id="profile-btn-close-modal"
                  onClick={() => setModalType('none')}
                  className="p-1.5 hover:bg-neutral-100 rounded-lg text-neutral-500"
                >
                  ✕
                </button>
              </div>

              {/* Status / Errors display */}
              {formError && (
                <div className="p-3 mb-4 bg-rose-50 border border-rose-200 text-rose-600 rounded-2xl flex items-start space-x-2 text-xs">
                  <AlertCircle className="h-4.5 w-4.5 text-rose-500 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              {formSuccess && (
                <div className="p-3 mb-4 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-2xl flex items-start space-x-2 text-xs font-semibold">
                  <Check className="h-4.5 w-4.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{formSuccess}</span>
                </div>
              )}

              {/* Payment Info Callout for Recharge */}
              {modalType === 'deposit' && (
                <div className="mb-4 bg-orange-500/5 border border-orange-500/10 p-3.5 rounded-2xl text-[11px] text-neutral-600 space-y-1.5 leading-relaxed">
                  <p className="font-bold text-neutral-800 flex items-center">
                    <Smartphone className="h-3.5 w-3.5 mr-1 text-orange-600" /> DIRECTIVES DE TRANSFERT :
                  </p>
                  <p>Effectuez votre dépôt vers le numéro désigné ci-dessous puis soumettez le formulaire :</p>
                  <p className="bg-white/80 p-2 rounded-lg border border-orange-500/5 font-mono text-center font-bold text-neutral-800 tracking-wide selection:bg-orange-500/20">
                    +228 90 99 00 11 (T-Money/WAVE)
                  </p>
                </div>
              )}

              {/* Form elements */}
              <form onSubmit={handleCreateTransaction} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-neutral-500 uppercase font-mono tracking-wider font-bold">
                    {modalType === 'deposit' ? 'Montant à recharger' : 'Montant à retirer'} (FCFA)
                  </label>
                  <input 
                    id="profile-input-amount"
                    type="number" 
                    required 
                    min={modalType === 'deposit' ? 1000 : 500}
                    placeholder={modalType === 'deposit' ? "Min. 1 000 FCFA" : "Min. 500 FCFA"}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full px-4 py-3 bg-neutral-50 focus:bg-white border border-neutral-200 focus:border-orange-500 rounded-xl focus:outline-none text-neutral-900 font-bold font-mono shadow-inner text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-neutral-500 uppercase font-mono tracking-wider font-bold">Opérateur / Réseau Mobile</label>
                  <select 
                    id="profile-select-operator"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-200 focus:border-orange-500 focus:outline-none rounded-xl text-xs font-semibold text-neutral-800"
                  >
                    <option value="T-Money 🇹🇬 (+228 90 99 00 11)">T-Money Togo 🇹🇬 (+228 90 99 00 11)</option>
                    <option value="Moov Flooz 🇹🇬 (+228 99 11 00 22)">Moov Flooz Togo 🇹🇬 (+228 99 11 00 22)</option>
                    <option value="Wave Bénin/Sénégal 🇸🇳🇧🇯">Wave Money 🇸🇳🇧🇯</option>
                    <option value="MTN Mobile Money 🇨🇮🇧🇯">MTN Mobile Money 🇨🇮🇧🇯</option>
                    <option value="Orange Money 🇨🇮🇳🇪">Orange Money 🇨🇮🇳🇪</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-neutral-500 uppercase font-mono tracking-wider font-bold">
                    {modalType === 'deposit' ? 'Numéro de l’expéditeur' : 'Votre Numéro Mobile Money'}
                  </label>
                  <input 
                    id="profile-input-phone"
                    type="tel" 
                    required
                    placeholder="Ex: +228 90 12 34 56"
                    value={senderPhone}
                    onChange={(e) => setSenderPhone(e.target.value)}
                    className="w-full px-4 py-2.5 bg-neutral-50 focus:bg-white border border-neutral-200 focus:border-orange-500 rounded-xl focus:outline-none font-mono text-xs"
                  />
                </div>

                {modalType === 'deposit' && (
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-neutral-500 uppercase font-mono tracking-wider font-bold">ID / Réf de Transaction (Optionnel)</label>
                    <input 
                      id="profile-input-tx-hash"
                      type="text" 
                      placeholder="Ex: Tx18429571 ou Réf ID"
                      value={txHash}
                      onChange={(e) => setTxHash(e.target.value)}
                      className="w-full px-4 py-2.5 bg-neutral-50 focus:bg-white border border-neutral-200 focus:border-orange-500 rounded-xl focus:outline-none font-mono text-xs"
                    />
                  </div>
                )}

                <button 
                  id="profile-btn-submit-tx"
                  type="submit" 
                  disabled={processing}
                  className="w-full py-3 mt-2.5 bg-orange-500 hover:bg-orange-600 text-white font-display text-xs font-bold uppercase rounded-xl shadow-md transition-all flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-50"
                >
                  {processing ? (
                    <RefreshCw className="h-4 w-4 animate-spin text-white" />
                  ) : (
                    <span>{modalType === 'deposit' ? 'Soumettre la recharge d’argent' : 'Confirmer la demande de retrait'}</span>
                  )}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* REINFORCED MULTI-FACTOR ADMINISTRATION AUTHENTICATOR MODAL */}
      <AnimatePresence>
        {isAdminAuthOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-neutral-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4"
            id="admin-reinforced-auth-modal"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-white border-2 border-orange-500/20 rounded-3xl w-full max-w-sm p-6 shadow-2xl relative overflow-hidden flex flex-col items-center"
            >
              <div className="absolute -top-24 w-48 h-48 bg-orange-500/10 rounded-full blur-3xl pointer-events-none"></div>

              <div className="p-3 bg-orange-500/10 border border-orange-500/20 text-orange-600 rounded-2xl mb-4">
                <ShieldCheck className="h-8 w-8 text-glow-orange animate-pulse" />
              </div>

              <h4 className="font-display font-extrabold text-sm text-center text-neutral-900 tracking-widest uppercase">
                AUTHENTIFICATION RENFORCÉE
              </h4>
              <p className="text-[10px] text-neutral-500 font-mono text-center mt-1 uppercase">
                CONTRÔLEUR DE SÉCURITÉ ULTRA-SÉCURISÉ (WILI)
              </p>

              <div className="w-full my-6 p-4 rounded-2xl bg-neutral-50 border border-orange-500/10 space-y-4 text-center">
                {!isFingerprintSuccess ? (
                  <div className="flex flex-col items-center justify-center py-2 space-y-3">
                    <p className="text-[9px] text-orange-600 font-mono uppercase tracking-widest animate-pulse font-bold">
                      Exiger la Validation Biométrique
                    </p>
                    
                    <motion.button
                      id="fingerprint-scan-btn"
                      type="button"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      disabled={isFingerprintScanning}
                      onClick={triggerFingerprintScan}
                      className={`h-20 w-20 rounded-2xl border flex items-center justify-center cursor-pointer transition-colors relative overflow-hidden ${
                        isFingerprintScanning 
                          ? 'bg-orange-500/10 border-orange-500 animate-pulse text-orange-600' 
                          : 'bg-white border-orange-500/10 text-neutral-400 hover:text-neutral-700 hover:border-orange-500/25'
                      }`}
                    >
                      {isFingerprintScanning && (
                        <div className="absolute inset-0 bg-gradient-to-t from-transparent via-orange-500/10 to-transparent w-full h-full animate-scan-beam"></div>
                      )}
                      <Fingerprint className="h-10 w-10 animate-bounce text-orange-500" />
                    </motion.button>
                    
                    <p className="text-[9px] text-neutral-500">
                      Tapez sur le capteur d'empreinte digitale pour démarrer l'analyse de sécurité.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-2 space-y-2 text-emerald-600 animate-fadeIn">
                    <div className="h-12 w-12 rounded-full bg-emerald-50/10 border border-emerald-500/30 flex items-center justify-center">
                      <Check className="h-6 w-6 text-emerald-600" />
                    </div>
                    <p className="text-[9px] font-mono uppercase tracking-widest font-extrabold text-glow-emerald">EMPREINTE CONFIRMÉE</p>
                  </div>
                )}

                {showAdminPinField && (
                  <motion.form
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    onSubmit={handleElevatePrivileges}
                    className="space-y-4 pt-1 text-left"
                    id="admin-elevate-pin-form"
                  >
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-neutral-500 font-mono uppercase tracking-wider block">PIN d'Autorisation Admin (2026)</label>
                      <input
                        id="admin-pin-pass-input"
                        type="password"
                        required
                        maxLength={10}
                        placeholder="••••"
                        value={adminPin}
                        onChange={(e) => setAdminPin(e.target.value)}
                        className="w-full text-center px-4 py-3 bg-white border border-orange-500/20 focus:border-orange-500 rounded-xl focus:outline-none text-neutral-900 font-bold text-lg tracking-widest font-mono shadow-inner"
                      />
                    </div>

                    <button
                      id="btn-submit-elevation"
                      type="submit"
                      disabled={isElevating || !adminPin}
                      className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-white font-display text-xs font-bold uppercase rounded-xl transition-all shadow-md cursor-pointer"
                    >
                      {isElevating ? (
                        <Key className="h-4 w-4 animate-spin mx-auto text-white" />
                      ) : (
                        "AUTORISER LA CONSOLE ACCÈS"
                      )}
                    </button>
                  </motion.form>
                )}
              </div>

              {elevateMessage && (
                <div className={`p-3 rounded-xl text-[10px] text-center w-full border font-mono uppercase tracking-wide leading-relaxed ${
                  isElevateSuccess
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                    : 'bg-orange-50 border-orange-100 text-orange-600 shadow-sm'
                }`}>
                  {isElevateSuccess ? '🔒 ACCÈS DEVERROUILLÉ : ' : '🛡️ CANAL SÉCURISÉ : '} {elevateMessage}
                </div>
              )}

              <button
                id="btn-close-elevation-modal"
                onClick={() => {
                  setIsAdminAuthOpen(false);
                  setAdminPin('');
                  setIsFingerprintScanning(false);
                  setIsFingerprintSuccess(false);
                  setShowAdminPinField(false);
                  setElevateMessage('');
                }}
                className="mt-4 px-4 py-1.5 font-mono text-[10px] text-neutral-400 hover:text-neutral-700 uppercase transition-colors select-none cursor-pointer"
              >
                [ Annuler l'autorisation ]
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 8 INTERACTIVE OPTIONS MODALS */}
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
              className="bg-white border border-neutral-200 w-full max-w-sm rounded-3xl p-6 shadow-2xl relative overflow-hidden max-h-[85vh] overflow-y-auto"
            >
              {/* Decorative top blur */}
              <div className="absolute -top-24 w-48 h-48 bg-orange-500/5 rounded-full blur-3xl pointer-events-none"></div>

              {/* Modal Header */}
              <div className="flex justify-between items-center border-b border-neutral-150 pb-3 mb-4">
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
                    {activeOptionModal === 'security' && 'Modifier mot de passe'}
                    {activeOptionModal === 'promo' && 'Cadeaux & Promo'}
                  </h4>
                </div>
                <button
                  onClick={() => {
                    setActiveOptionModal('none');
                    setPromoError(null);
                    setPromoSuccess(null);
                    setSecError(null);
                    setSecSuccess(null);
                    setBankSavedMsg(null);
                  }}
                  className="p-1.5 hover:bg-neutral-100 rounded-lg text-neutral-500 cursor-pointer select-none font-bold"
                >
                  ✕
                </button>
              </div>

              {/* Content: À PROPOS */}
              {activeOptionModal === 'about' && (
                <div className="space-y-4 text-xs text-neutral-600 leading-relaxed" id="modal-content-about">
                  <div className="bg-gradient-to-r from-orange-500/5 to-amber-500/5 p-4 rounded-2xl border border-orange-500/10 space-y-2">
                    <p className="leading-relaxed font-medium">
                      <strong>iAgri Invest</strong> est la plateforme leader d'investissement agricole et d'élevage participatif en Afrique de l'Ouest.
                    </p>
                    <p className="text-[11px] text-neutral-500 leading-relaxed">
                      Notre mission principale est d'associer la puissance de l'épargne locale aux rendements réels de la terre bénie et fertile ouest-africaine. Nous gérons d'immenses coopératives de cultures vivrières et de fermes avicoles et bovines modernes.
                    </p>
                  </div>
                  <div className="p-3 bg-neutral-50 rounded-2xl border border-neutral-150 space-y-1">
                    <span className="text-[10px] font-mono text-emerald-600 font-bold uppercase tracking-wide block">🎯 Intérêts constants :</span>
                    <p className="text-[10px] text-neutral-500 leading-normal">
                      Chaque contrat souscrit sur l'onglet <strong className="text-neutral-800">Produits</strong> génère des profits réguliers reversés de façon sécurisée sur votre compte.
                    </p>
                  </div>
                  <div className="p-3 bg-neutral-50 rounded-2xl border border-neutral-150 space-y-1">
                    <span className="text-[10px] font-mono text-orange-600 font-bold uppercase tracking-wide block">🛡️ Garantie Capital :</span>
                    <p className="text-[10px] text-neutral-500 leading-normal">
                      Vos fonds d'investissement sont garantis par des assurances agricoles agréées en république du Togo, Bénin et Côte d'Ivoire.
                    </p>
                  </div>
                </div>
              )}

              {/* Content: RÈGLEMENT */}
              {activeOptionModal === 'rules' && (
                <div className="space-y-3 text-xs text-neutral-600 leading-relaxed max-h-[350px] overflow-y-auto pr-1" id="modal-content-rules">
                  <p className="font-bold text-neutral-800">Veuillez prendre connaissance de la charte d'utilisation d'iAgri :</p>
                  <div className="space-y-3 text-[11px] leading-relaxed">
                    <div className="p-3 bg-neutral-50 rounded-xl space-y-1">
                      <p className="font-bold text-neutral-900">Article 1 : Création de compte</p>
                      <p className="text-neutral-500">Un seul compte est autorisé par personne physique ou numéro de téléphone. La détection de comptes multiples entraîne le gel définitif des gains frauduleux.</p>
                    </div>
                    <div className="p-3 bg-neutral-50 rounded-xl space-y-1">
                      <p className="font-bold text-neutral-900">Article 2 : Dépôts et Activations</p>
                      <p className="text-neutral-500">Toute recharge doit s'effectuer vers le numéro officiel d'iAgri. Les fonds déposés sont exclusivement destinés à activer les contrats d'annuités disponibles sur la plateforme.</p>
                    </div>
                    <div className="p-3 bg-neutral-50 rounded-xl space-y-1">
                      <p className="font-bold text-neutral-900">Article 3 : Retraits de gains</p>
                      <p className="text-neutral-500">Les retraits sont payables de façon immédiate sous 15 minutes. Les frais d'envoi et taxes d'opérateurs de réseau mobile sont de 0% sur notre passerelle sécurisée VIP.</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Content: HISTORIQUE (UNIFIED TABBED) */}
              {activeOptionModal === 'history' && (
                <div className="space-y-3" id="modal-content-history">
                  {/* Sub-tabs selection */}
                  <div className="grid grid-cols-3 gap-1 bg-neutral-105 p-1 rounded-xl text-[10px] font-bold">
                    <button
                      onClick={() => setHistoryTab('deposits')}
                      className={`py-1.5 rounded-lg text-center cursor-pointer select-none transition-all ${
                        historyTab === 'deposits' ? 'bg-white text-teal-600 shadow-sm' : 'text-neutral-500'
                      }`}
                    >
                      📥 Recharges
                    </button>
                    <button
                      onClick={() => setHistoryTab('withdrawals')}
                      className={`py-1.5 rounded-lg text-center cursor-pointer select-none transition-all ${
                        historyTab === 'withdrawals' ? 'bg-white text-teal-600 shadow-sm' : 'text-neutral-500'
                      }`}
                    >
                      📤 Retraits
                    </button>
                    <button
                      onClick={() => setHistoryTab('earnings')}
                      className={`py-1.5 rounded-lg text-center cursor-pointer select-none transition-all ${
                        historyTab === 'earnings' ? 'bg-white text-teal-600 shadow-sm' : 'text-neutral-500'
                      }`}
                    >
                      📈 Gains ({transactions.filter(t => t.type === 'daily_claim' || t.type === 'commission' || t.type === 'bonus_code').length})
                    </button>
                  </div>

                  <div className="max-h-[300px] overflow-y-auto space-y-2 pr-1 pt-1">
                    {historyTab === 'deposits' && (
                      depositTransactions.length === 0 ? (
                        <p className="text-[11px] text-neutral-400 italic text-center py-6">Aucun dépôt enregistré.</p>
                      ) : (
                        depositTransactions.map((tx) => (
                          <div key={tx.id} className="p-2.5 bg-neutral-50 rounded-xl border border-neutral-150 flex justify-between items-center text-xs">
                            <div>
                              <span className="font-mono text-[9px] font-bold text-neutral-800">REF: {tx.id.substring(0, 8).toUpperCase()}</span>
                              <p className="text-[9px] text-neutral-500">{tx.paymentMethod}</p>
                            </div>
                            <span className="font-mono font-bold text-emerald-600">+{tx.amount.toLocaleString()} F</span>
                          </div>
                        ))
                      )
                    )}

                    {historyTab === 'withdrawals' && (
                      withdrawalTransactions.length === 0 ? (
                        <p className="text-[11px] text-neutral-400 italic text-center py-6">Aucun retrait enregistré.</p>
                      ) : (
                        withdrawalTransactions.map((tx) => (
                          <div key={tx.id} className="p-2.5 bg-neutral-50 rounded-xl border border-neutral-150 flex justify-between items-center text-xs">
                            <div>
                              <span className="font-mono text-[9px] font-bold text-neutral-800">REF: {tx.id.substring(0, 8).toUpperCase()}</span>
                              <p className="text-[9px] text-neutral-500">{tx.paymentMethod}</p>
                            </div>
                            <span className="font-mono font-bold text-rose-600">-{tx.amount.toLocaleString()} F</span>
                          </div>
                        ))
                      )
                    )}

                    {historyTab === 'earnings' && (
                      transactions.filter(t => t.type === 'daily_claim' || t.type === 'commission' || t.type === 'bonus_code').length === 0 ? (
                        <p className="text-[11px] text-neutral-400 italic text-center py-6">Aucun gain enregistré.</p>
                      ) : (
                        transactions.filter(t => t.type === 'daily_claim' || t.type === 'commission' || t.type === 'bonus_code').map((tx) => (
                          <div key={tx.id} className="p-2.5 bg-neutral-50 rounded-xl border border-neutral-150 flex justify-between items-center text-xs">
                            <div>
                              <span className="font-mono text-[9px] font-extrabold text-neutral-700">
                                {tx.type === 'daily_claim' ? '📈 INTÉRÊTS' : tx.type === 'commission' ? '🤝 PARRAINAGE' : '🎁 CODE CADEAU'}
                              </span>
                              <p className="text-[9px] text-neutral-500 truncate max-w-[200px]">{tx.details || 'Attribution de gains'}</p>
                            </div>
                            <span className="font-mono font-bold text-emerald-600">+{tx.amount.toLocaleString()} F</span>
                          </div>
                        ))
                      )
                    )}
                  </div>
                </div>
              )}

              {/* Content: SERVICE CLIENT */}
              {activeOptionModal === 'support' && (
                <div className="space-y-4 text-xs text-neutral-600 leading-relaxed" id="modal-content-support">
                  <div className="bg-emerald-500/5 p-4 rounded-2xl border border-emerald-500/10 space-y-2 text-center">
                    <p className="font-semibold text-neutral-900 text-[13px]">Un conseiller est en ligne 24h/24 !</p>
                    <p className="text-[11px] text-neutral-500 leading-normal">Pour vos questions, soucis de recharge ou d'activation, contactez immédiatement l'assistance technique agréée.</p>
                  </div>

                  <div className="space-y-2">
                    <a
                      href="https://wa.me/22890990011"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl flex items-center justify-center space-x-2 font-bold cursor-pointer font-display text-[11px] tracking-wide uppercase transition-all shadow-md shadow-emerald-500/10"
                    >
                      <Smartphone className="h-4 w-4" />
                      <span>Contacter sur WhatsApp (Togo/Bénin)</span>
                    </a>
                    
                    <a
                      href="https://t.me/iAgriInvestSupport"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3 bg-sky-500 hover:bg-sky-600 text-white rounded-xl flex items-center justify-center space-x-2 font-bold cursor-pointer font-display text-[11px] tracking-wide uppercase transition-all shadow-md shadow-sky-500/10"
                    >
                      <Send className="h-4 w-4" />
                      <span>Rejoindre notre canal Telegram</span>
                    </a>
                  </div>
                </div>
              )}

              {/* Content: TÉLÉCHARGER L'APK */}
              {activeOptionModal === 'download' && (
                <div className="space-y-4 text-xs text-neutral-600 text-center" id="modal-content-download">
                  <p className="font-semibold text-neutral-900 leading-relaxed">
                    Installez notre application Android d'investissement pour un accès instantané et sécurisé sans navigateur web !
                  </p>

                  {isDownloading ? (
                    <div className="space-y-2 p-4 bg-amber-500/5 rounded-2xl border border-amber-500/10 animate-fadeIn">
                      <div className="flex justify-between text-[10px] font-mono font-bold text-amber-600">
                        <span>Téléchargement en cours...</span>
                        <span>{downloadProgress}%</span>
                      </div>
                      <div className="w-full h-2 bg-neutral-200 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-500 transition-all duration-150" style={{ width: `${downloadProgress}%` }}></div>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={handleSimulatedDownload}
                      className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold font-display text-xs uppercase tracking-wider flex items-center justify-center space-x-2 cursor-pointer shadow-md shadow-amber-500/10"
                    >
                      <Download className="h-4 w-4 text-white" />
                      <span>Télécharger iAgri.apk (8.4 Mo)</span>
                    </button>
                  )}
                  <p className="text-[10px] text-neutral-400 font-mono">Compatible Android 8.0 et supérieur. Mises à jour automatiques incluses.</p>
                </div>
              )}

              {/* Content: COMPTE BANCAIRE / LIER CARTE */}
              {activeOptionModal === 'bank' && (
                <form onSubmit={handleSaveBankDetails} className="space-y-4 text-xs" id="modal-content-bank">
                  <p className="text-neutral-500 text-[11px] leading-relaxed">
                    Renseignez vos identifiants Mobile Money pour que l'administration procède automatiquement aux virements de vos retraits en un temps record.
                  </p>

                  {bankSavedMsg && (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-xl font-bold font-mono text-[10px] uppercase tracking-wide">
                      {bankSavedMsg}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-[10px] text-neutral-500 font-mono uppercase tracking-wider font-bold">Opérateur de retrait</label>
                    <select
                      value={bankOperator}
                      onChange={(e) => setBankOperator(e.target.value)}
                      className="w-full px-3 py-2 bg-neutral-50 border border-neutral-200 focus:border-rose-500 rounded-xl focus:outline-none font-semibold text-neutral-800 text-xs"
                    >
                      <option value="T-Money 🇹🇬">T-Money Togo 🇹🇬</option>
                      <option value="Moov Flooz 🇹🇬">Moov Flooz Togo 🇹🇬</option>
                      <option value="Wave Bénin/Sénégal 🇸🇳🇧🇯">Wave Money 🇸🇳🇧🇯</option>
                      <option value="MTN Mobile Money 🇨🇮🇧🇯">MTN Mobile Money 🇨🇮🇧🇯</option>
                      <option value="Orange Money 🇨🇮🇳🇪">Orange Money 🇨🇮🇳🇪</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] text-neutral-500 font-mono uppercase tracking-wider font-bold">Numéro de Téléphone Mobile Money</label>
                    <input
                      type="tel"
                      required
                      value={bankPhone}
                      onChange={(e) => setBankPhone(e.target.value)}
                      placeholder="Ex: +228 90 12 34 56"
                      className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-200 focus:border-rose-500 focus:outline-none rounded-xl font-mono text-xs text-neutral-950 font-bold"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] text-neutral-500 font-mono uppercase tracking-wider font-bold">Nom Complet du Titulaire</label>
                    <input
                      type="text"
                      required
                      value={bankAccountName}
                      onChange={(e) => setBankAccountName(e.target.value)}
                      placeholder="Ex: Jean KOFFI"
                      className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-200 focus:border-rose-500 focus:outline-none rounded-xl text-xs font-semibold text-neutral-850"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={bankProcessing}
                    className="w-full py-3 bg-rose-500 hover:bg-rose-600 text-white font-bold font-display text-xs uppercase tracking-wider rounded-xl transition-all shadow-md cursor-pointer disabled:opacity-50"
                  >
                    {bankProcessing ? <RefreshCw className="h-4 w-4 animate-spin mx-auto text-white" /> : 'Lier mon compte Mobile Money'}
                  </button>
                </form>
              )}

              {/* Content: SÉCURITÉ / MODIFIER MDP */}
              {activeOptionModal === 'security' && (
                <form onSubmit={handleUpdatePassword} className="space-y-4 text-xs" id="modal-content-security">
                  <p className="text-neutral-500 text-[11px] leading-relaxed">
                    Mettez à jour le mot de passe de votre compte iAgri régulièrement pour contrer tout risque de piratage.
                  </p>

                  {secError && (
                    <div className="p-3 bg-rose-50 border border-rose-200 text-rose-600 rounded-xl font-semibold">
                      {secError}
                    </div>
                  )}

                  {secSuccess && (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-xl font-semibold">
                      {secSuccess}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-[10px] text-neutral-500 font-mono uppercase tracking-wider font-bold">Ancien mot de passe</label>
                    <input
                      type="password"
                      required
                      value={oldPassword}
                      onChange={(e) => setOldPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-200 focus:border-neutral-500 focus:outline-none rounded-xl font-mono text-xs text-neutral-900"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] text-neutral-500 font-mono uppercase tracking-wider font-bold">Nouveau mot de passe</label>
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min. 4 caractères"
                      className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-200 focus:border-neutral-500 focus:outline-none rounded-xl font-mono text-xs text-neutral-900"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={secProcessing}
                    className="w-full py-3 bg-neutral-800 hover:bg-neutral-900 text-white font-bold font-display text-xs uppercase tracking-wider rounded-xl transition-all shadow-md cursor-pointer disabled:opacity-50"
                  >
                    {secProcessing ? <RefreshCw className="h-4 w-4 animate-spin mx-auto text-white" /> : 'Changer mon mot de passe'}
                  </button>
                </form>
              )}

              {/* Content: PROMO / CADEAUX */}
              {activeOptionModal === 'promo' && (
                <form onSubmit={handleRedeemPromo} className="space-y-4 text-xs" id="modal-content-promo">
                  <p className="text-neutral-500 text-[11px] leading-relaxed">
                    Saisissez un code promotionnel ou un bon d'achat émis par l'administration ou gagné lors d'événements spéciaux pour empocher un bonus de solde immédiat !
                  </p>

                  {promoError && (
                    <div className="p-3 bg-rose-50 border border-rose-200 text-rose-600 rounded-xl font-semibold">
                      {promoError}
                    </div>
                  )}

                  {promoSuccess && (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-xl font-semibold">
                      {promoSuccess}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-[10px] text-neutral-500 font-mono uppercase tracking-wider font-bold">Code Cadeau / Promo</label>
                    <input
                      type="text"
                      required
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      placeholder="Ex: FREE200"
                      className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-200 focus:border-pink-500 focus:outline-none rounded-xl font-mono text-center text-sm font-bold tracking-widest text-pink-600 uppercase"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={promoProcessing}
                    className="w-full py-3 bg-pink-600 hover:bg-pink-700 text-white font-bold font-display text-xs uppercase tracking-wider rounded-xl transition-all shadow-md cursor-pointer disabled:opacity-50"
                  >
                    {promoProcessing ? <RefreshCw className="h-4 w-4 animate-spin mx-auto text-white" /> : 'Réclamer le bonus de solde'}
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
