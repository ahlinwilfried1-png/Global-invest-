import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, DollarSign, ArrowUpRight, ArrowDownLeft, Sliders, Check, X, Search, 
  UserX, UserCheck, Shield, Plus, Megaphone, Gift, TrendingUp, Sparkles, 
  Trash2, Filter, AlertTriangle, RefreshCw, Send, CheckCircle, Smartphone,
  ShieldCheck, FileSpreadsheet, Download, History, Lock, AlertCircle, Eye, EyeOff, Key, Database, RefreshCcw
} from 'lucide-react';
import { User, Transaction, Product, BonusCode, GlobalNotification, AdminStats, SecurityLog, AntiFraudAlert } from '../types';

interface AdminPanelProps {
  onTriggerRefresh: () => void;
  onTabChange?: (tab: 'home' | 'products' | 'referrals' | 'profile') => void;
}

export default function AdminPanel({ onTriggerRefresh, onTabChange }: AdminPanelProps) {
  // Lists & States
  const [users, setUsers] = useState<User[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [bonusCodes, setBonusCodes] = useState<BonusCode[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);

  // Administrative filters and views
  const [adminViewTab, setAdminViewTab] = useState<'stats' | 'users' | 'transactions' | 'products' | 'bonus' | 'notifications' | 'security'>('stats');
  const [searchQuery, setSearchQuery] = useState('');
  const [txFilterType, setTxFilterType] = useState<'all' | 'deposit' | 'withdrawal' | 'commission'>('all');
  const [logSeverityFilter, setLogSeverityFilter] = useState<'all' | 'low' | 'medium' | 'high' | 'critical'>('all');

  // Loading indicator states
  const [loading, setLoading] = useState(true);
  const [actionProcessing, setActionProcessing] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'err', text: string } | null>(null);

  // High Protection PIN Authentication Modal Overlay
  const [requirePinModal, setRequirePinModal] = useState<{
    actionName: string;
    onSuccess: () => void;
  } | null>(null);
  const [enteredPin, setEnteredPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [showPin, setShowPin] = useState(false);

  // PIN settings form
  const [oldPin, setOldPin] = useState('');
  const [newPin, setNewPin] = useState('');

  // Editing product state
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  // Form entries: products saving
  const [prodName, setProdName] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodDailyRev, setProdDailyRev] = useState('');
  const [prodDays, setProdDays] = useState('30');
  const [prodBadge, setProdBadge] = useState('VIP');
  const [prodCategory, setProdCategory] = useState<'simple' | 'activity'>('simple');

  // Form entries: bonus generation
  const [bonusString, setBonusString] = useState('');
  const [bonusVal, setBonusVal] = useState('');
  const [bonusMaxUses, setBonusMaxUses] = useState('100');

  // Form entries: notifications posting
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMsg, setNotifMsg] = useState('');
  const [notifType, setNotifType] = useState<'info' | 'promo' | 'warning'>('info');

  // Form entries: credit manual action
  const [creditAmount, setCreditAmount] = useState('');
  const [manualActionType, setManualActionType] = useState<'credit' | 'bonus'>('credit');
  const [selectedUserForAction, setSelectedUserForAction] = useState<User | null>(null);

  // Simulated live backup timestamp status
  const [lastBackupTime, setLastBackupTime] = useState(new Date().toLocaleTimeString('fr-FR'));

  // Fetch administrator metrics on load
  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const headers = { 'Authorization': `Bearer ${localStorage.getItem('gi_session_token')}` };
      
      const [resStats, resUsers] = await Promise.all([
        fetch('/api/admin/stats', { headers }),
        fetch('/api/admin/users', { headers })
      ]);

      if (!resStats.ok || !resUsers.ok) {
        throw new Error("Erreur de permission administrative ou session expirée.");
      }

      const dataStats = await resStats.json();
      const dataUsers = await resUsers.json();

      setStats(dataStats);
      setUsers(dataUsers.users);
      setTransactions(dataUsers.transactions);
      setProducts(dataUsers.products);
      setBonusCodes(dataUsers.bonusCodes);

    } catch (err: any) {
      showToast('err', err.message || 'Liaison administrative refusée.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActivities = async () => {
    setActionProcessing(true);
    try {
      const response = await fetch('/api/admin/settings/toggle-activities', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gi_session_token')}`
        }
      });
      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.error || "Erreur lors du changement de statut des produits d'activités.");
      }
      showToast('success', resData.message);
      fetchAdminData();
      onTriggerRefresh(); // refresh the main dashboard data as well so the main app knows
    } catch (e: any) {
      showToast('err', e.message || 'Action impossible.');
    } finally {
      setActionProcessing(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [adminViewTab]);

  const showToast = (type: 'success' | 'err', text: string) => {
    setToastMessage({ type, text });
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Helper with PIN authorization requirement rule
  const executeProtectedAction = (actionName: string, onSuccess: () => void) => {
    setRequirePinModal({ actionName, onSuccess });
    setEnteredPin('');
    setPinError('');
  };

  // Submit Authorization PIN
  const handleVerifyAdminPin = () => {
    const currentSecurePin = stats?.adminSecurityPin || '2026';
    if (enteredPin === currentSecurePin) {
      const callback = requirePinModal?.onSuccess;
      setRequirePinModal(null);
      setEnteredPin('');
      setPinError('');
      if (callback) {
        callback();
      }
    } else {
      setPinError("Code PIN d'autorisation incorrect.");
    }
  };

  // Approval trigger for payment validations
  const handleValidateTransaction = async (txId: string, status: 'approved' | 'rejected') => {
    setActionProcessing(true);
    try {
      const response = await fetch('/api/admin/transactions/approve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gi_session_token')}`
        },
        body: JSON.stringify({ transactionId: txId, status })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      showToast('success', data.message);
      fetchAdminData();
      onTriggerRefresh(); // propagate changes to user dashboard

    } catch (e: any) {
      showToast('err', e.message || 'Le traitement a échoué.');
    } finally {
      setActionProcessing(false);
    }
  };

  // User management updates: block, edit role, manual balance credit / bonus
  const handleUpdateUserStatus = async (userId: string, updates: { isBlocked?: boolean; role?: string; amount?: number; action?: 'credit' | 'bonus' }) => {
    setActionProcessing(true);
    try {
      const response = await fetch('/api/admin/users/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gi_session_token')}`
        },
        body: JSON.stringify({
          userId,
          isBlocked: updates.isBlocked,
          role: updates.role,
          action: updates.action,
          amount: updates.amount
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      showToast('success', data.message);
      setSelectedUserForAction(null);
      setCreditAmount('');
      fetchAdminData();
      onTriggerRefresh();

    } catch (e: any) {
      showToast('err', e.message || 'La mise à jour utilisateur a échoué.');
    } finally {
      setActionProcessing(false);
    }
  };

  // Saved VIP investment contract (Create or Edit)
  const handleAddProduct = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!prodName || !prodPrice || !prodDailyRev || !prodDays) return;

    setActionProcessing(true);
    try {
      const response = await fetch('/api/admin/products/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gi_session_token')}`
        },
        body: JSON.stringify({
          id: editingProductId || undefined,
          name: prodName,
          price: prodPrice,
          dailyRevenue: prodDailyRev,
          durationDays: prodDays,
          badge: prodBadge,
          category: prodCategory
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      showToast('success', data.message);
      
      // Reset forms
      setEditingProductId(null);
      setProdName('');
      setProdPrice('');
      setProdDailyRev('');
      setProdDays('30');
      setProdBadge('VIP');
      setProdCategory('simple');
      fetchAdminData();
      onTriggerRefresh();
      if (onTabChange) {
        onTabChange('home');
      }

    } catch (e: any) {
      showToast('err', e.message || 'Le produit n’a pas pu être enregistré.');
    } finally {
      setActionProcessing(false);
    }
  };

  // Edit Product Loader
  const handleLoadProductToEdit = (prod: Product) => {
    setEditingProductId(prod.id);
    setProdName(prod.name);
    setProdPrice(prod.price.toString());
    setProdDailyRev(prod.dailyRevenue.toString());
    setProdDays(prod.durationDays.toString());
    setProdBadge(prod.badge || 'VIP');
    setProdCategory(prod.category || 'simple');
  };

  // Delete VIP product from catalog definition
  const handleDeleteProduct = async (productId: string) => {
    setActionProcessing(true);
    try {
      const response = await fetch('/api/admin/products/delete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gi_session_token')}`
        },
        body: JSON.stringify({ productId })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      showToast('success', data.message);
      fetchAdminData();
      onTriggerRefresh();

    } catch (e: any) {
      showToast('err', e.message || 'La suppression du produit du catalogue a échoué.');
    } finally {
      setActionProcessing(false);
    }
  };

  // Generate unique promo code manually
  const handleGenerateBonus = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!bonusString || !bonusVal || !bonusMaxUses) return;

    setActionProcessing(true);
    try {
      const response = await fetch('/api/admin/bonus/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gi_session_token')}`
        },
        body: JSON.stringify({
          code: bonusString,
          amount: bonusVal,
          maxUses: bonusMaxUses
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      showToast('success', data.message);
      setBonusString('');
      setBonusVal('');
      setBonusMaxUses('100');
      fetchAdminData();

    } catch (e: any) {
      showToast('err', e.message || 'Le code n’a pas pu être généré.');
    } finally {
      setActionProcessing(false);
    }
  };

  // Generate automatically optimized promo bonus code instantly
  const handleGenerateAutoBonus = async () => {
    setActionProcessing(true);
    try {
      const response = await fetch('/api/admin/bonus/generate-auto', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('gi_session_token')}`
        }
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      showToast('success', data.message);
      fetchAdminData();

    } catch (e: any) {
      showToast('err', e.message || 'Génération automatique impossible.');
    } finally {
      setActionProcessing(false);
    }
  };

  // Push broadcast announcement notification
  const handleSendNotification = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!notifTitle || !notifMsg) return;

    setActionProcessing(true);
    try {
      const response = await fetch('/api/admin/notifications/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gi_session_token')}`
        },
        body: JSON.stringify({
          title: notifTitle,
          message: notifMsg,
          type: notifType
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      showToast('success', data.message);
      setNotifTitle('');
      setNotifMsg('');
      fetchAdminData();
      onTriggerRefresh();

    } catch (e: any) {
      showToast('err', e.message || 'La notification n’a pas pu être diffusée.');
    } finally {
      setActionProcessing(false);
    }
  };

  // Update Secure Admin control PIN
  const handleUpdateSecurePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPin || !newPin) return;

    setActionProcessing(true);
    try {
      const response = await fetch('/api/admin/security/update-pin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gi_session_token')}`
        },
        body: JSON.stringify({ oldPin, newPin })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      showToast('success', data.message);
      setOldPin('');
      setNewPin('');
      fetchAdminData();

    } catch (e: any) {
      showToast('err', e.message || "Erreur lors du changement du code PIN de sécurité.");
    } finally {
      setActionProcessing(false);
    }
  };

  // Instant local export file generator utility
  const handleTriggerManualBackup = () => {
    try {
      const fullArchive = {
        platform: "Global Invest v2.4",
        backupTimestamp: new Date().toISOString(),
        users: users,
        transactions: transactions,
        products: products,
        bonusCodes: bonusCodes,
        logs: stats?.logs || [],
        alerts: stats?.fraudAlerts || []
      };

      const rawJsonString = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(fullArchive, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", rawJsonString);
      downloadAnchor.setAttribute("download", `global-invest-db-backup-${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      setLastBackupTime(new Date().toLocaleTimeString('fr-FR'));
      showToast('success', "Exportation JSON sauvegardée localement avec succès !");
    } catch (err) {
      showToast('err', "Échec de l'export local des documents.");
    }
  };

  // Filter listings
  const simpleProducts = products.filter(p => !p.category || p.category === 'simple');
  const activityProducts = products.filter(p => p.category === 'activity');

  const filteredUsers = users.filter(u => 
    u.fullName.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.phone.includes(searchQuery)
  );

  const filteredTransactions = transactions.filter(t => {
    const isMatchingType = txFilterType === 'all' || t.type === txFilterType;
    const isMatchingSearch = searchQuery === '' || 
      t.userFullName.toLowerCase().includes(searchQuery.toLowerCase()) || 
      t.userPhone.includes(searchQuery) ||
      t.id.includes(searchQuery.toUpperCase());
    return isMatchingType && isMatchingSearch;
  });

  const filteredLogs = (stats?.logs || []).filter(log => {
    const matchesSeverity = logSeverityFilter === 'all' || log.severity === logSeverityFilter;
    const matchesSearch = searchQuery === '' || 
      log.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.adminPhone.includes(searchQuery) ||
      log.type.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSeverity && matchesSearch;
  });

  return (
    <div className="space-y-6 text-neutral-800 pb-20" id="admin-panel-tab">
      
      {/* High Security Admin PIN Verification Modal Overlay */}
      <AnimatePresence>
        {requirePinModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
            id="pin-auth-modal"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              className="bg-white border-2 border-orange-500/30 rounded-3xl w-full max-w-sm p-6 shadow-2xl relative text-center space-y-5"
            >
              <div className="flex flex-col items-center">
                <div className="p-3 bg-orange-500/10 border border-orange-500/20 text-orange-600 rounded-2xl mb-3 animate-pulse">
                  <Lock className="h-6 w-6" />
                </div>
                <h3 className="font-display font-extrabold text-sm text-neutral-900 tracking-tight uppercase">
                  AUTORISATION ADMINISATRATIVE REQUISE
                </h3>
                <p className="text-[10px] text-neutral-500 font-mono mt-1">
                  Confirmation PIN demandée pour :
                </p>
                <span className="text-xs text-orange-600 font-mono font-bold mt-0.5 px-2 bg-orange-500/10 border border-orange-500/20 rounded-md">
                  {requirePinModal.actionName}
                </span>
              </div>

              <div className="space-y-3 font-mono">
                <div className="relative">
                  <input
                    id="input-secure-pin"
                    type={showPin ? 'text' : 'password'}
                    maxLength={10}
                    placeholder="Saisir Code PIN d'Autorisation"
                    value={enteredPin}
                    onChange={(e) => {
                      setEnteredPin(e.target.value);
                      if (pinError) setPinError('');
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && handleVerifyAdminPin()}
                    className="w-full text-center px-4 py-2 bg-neutral-50 border border-orange-500/10 rounded-xl focus:outline-none focus:border-orange-500 text-neutral-800 font-bold tracking-widest text-base"
                  />
                  <button
                    id="btn-toggle-pin-reveal"
                    type="button"
                    onClick={() => setShowPin(!showPin)}
                    className="absolute inset-y-0 right-3 flex items-center text-neutral-400 hover:text-neutral-700"
                  >
                    {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                {pinError && (
                  <p className="text-[10px] text-rose-400 uppercase font-bold text-center animate-shake" id="error-pin-auth">
                    ⚠️ {pinError}
                  </p>
                )}

                <p className="text-[9px] text-gray-500 text-center leading-relaxed">
                  Ce PIN contrôle la validation des recharges, des flux de capital, du catalogue VIP et des comptes utilisateurs.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  id="btn-close-pin-modal"
                  onClick={() => {
                    setRequirePinModal(null);
                    setEnteredPin('');
                  }}
                  className="px-4 py-2 border border-orange-500/10 hover:bg-neutral-50 font-mono text-xs text-neutral-500 rounded-xl cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  id="btn-verify-pin-modal"
                  onClick={handleVerifyAdminPin}
                  className="px-4 py-2 bg-orange-500 hover:bg-orange-600 font-mono text-xs font-bold text-white rounded-xl shadow-md cursor-pointer"
                >
                  Autoriser
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dynamic Administrative Toast Alert Box */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -40 }}
            className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 p-3.5 rounded-2xl border font-mono text-xs text-center shadow-lg uppercase tracking-wide px-6 ${
              toastMessage.type === 'success' 
                ? 'bg-[#0f1d13] border-emerald-500/30 text-emerald-400 shadow-emerald-900/10' 
                : 'bg-[#291114] border-rose-500/30 text-rose-400 shadow-rose-900/10'
            }`}
          >
            {toastMessage.type === 'success' ? '⚡ APPROUVÉ : ' : '⚠️ ERREUR : '} {toastMessage.text}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Admin central section navigation header */}
      <div className="flex flex-col xl:flex-row justify-between xl:items-center gap-4 border-b border-orange-500/10 pb-4">
        <div>
          <h2 className="font-display font-extrabold text-xl tracking-tight text-neutral-900 flex items-center">
            <Shield className="h-5 w-5 text-orange-500 mr-2" />
            PANNEAU D’ADMINISTRATION SÉCURISÉ
          </h2>
          <p className="text-[10px] text-orange-600 font-mono text-glow-orange uppercase">CONTRÔLE ADMINISTRATIF HAUTEMENT SÉCURISÉ — MULTI-RÉGIONAL</p>
        </div>

        {/* Console tab selectors */}
        <div className="flex flex-wrap gap-1 bg-neutral-50 p-1 rounded-xl border border-orange-500/10" id="nav-admin-tabs">
          {(['stats', 'users', 'transactions', 'products', 'bonus', 'notifications', 'security'] as const).map((tab) => (
            <button
              key={tab}
              id={`btn-admin-tab-${tab}`}
              onClick={() => { setAdminViewTab(tab); setSearchQuery(''); }}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-mono tracking-tight font-bold transition-all cursor-pointer ${
                adminViewTab === tab 
                  ? 'bg-orange-500 text-white' 
                  : 'text-neutral-500 hover:text-orange-600 hover:bg-orange-500/5'
              }`}
            >
              {tab === 'stats' 
                ? 'Analytique' 
                : tab === 'users' 
                  ? 'Utilisateurs' 
                  : tab === 'transactions' 
                    ? 'Demandes' 
                    : tab === 'products' 
                      ? "Produits d'Activités" 
                      : tab === 'bonus' 
                        ? 'Codes Cadeaux' 
                        : tab === 'notifications'
                          ? 'Notifs'
                          : 'Sécurité & Registres'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col justify-center items-center py-24 space-y-3 font-mono text-xs text-gray-500">
          <RefreshCw className="h-6 w-6 animate-spin text-blue-500" />
          <p>Chargement des métadonnées sécurisées...</p>
        </div>
      ) : (
        <div id="admin-inner-view">
          
          {/* TAB 1: GENERAL STATS & DATA CHARTS */}
          {adminViewTab === 'stats' && stats && (
            <div className="space-y-6 animate-fadeIn" id="admin-stats-block">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                
                {/* Metric 1 */}
                <div className="glass-panel p-4 rounded-2xl flex flex-col justify-between">
                  <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">Registres Users</span>
                  <div className="my-2">
                    <p className="text-xl sm:text-2xl font-bold font-mono text-white">{stats.totalUsers}</p>
                    <p className="text-[9px] text-gray-500">Inscriptions cumulées</p>
                  </div>
                </div>

                {/* Metric 2 */}
                <div className="glass-panel p-4 rounded-2xl flex flex-col justify-between">
                  <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block text-emerald-400">Total Recharges</span>
                  <div className="my-2">
                    <p className="text-xl sm:text-2xl font-bold font-mono text-emerald-400">+{stats.totalDeposits.toLocaleString()} F</p>
                    <p className="text-[9px] text-gray-500">Flux d’entrées approuvé</p>
                  </div>
                </div>

                {/* Metric 3 */}
                <div className="glass-panel p-4 rounded-2xl flex flex-col justify-between">
                  <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block text-rose-400">Total Retraits</span>
                  <div className="my-2">
                    <p className="text-xl sm:text-2xl font-bold font-mono text-rose-400">-{stats.totalWithdrawals.toLocaleString()} F</p>
                    <p className="text-[9px] text-gray-500">{stats.pendingWithdrawalsCount} demandes en cours</p>
                  </div>
                </div>

                {/* Metric 4 */}
                <div className="glass-panel p-4 rounded-2xl flex flex-col justify-between">
                  <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block text-blue-400">Profit Plateforme</span>
                  <div className="my-2">
                    <p className="text-xl sm:text-2xl font-bold font-mono text-blue-400 text-glow-blue">{stats.platformProfits.toLocaleString()} F</p>
                    <p className="text-[9px] text-gray-500">Équilibre cash-flow estimé</p>
                  </div>
                </div>
              </div>

              {/* Security Alert quick banner if unhandled Critical/High threats */}
              {stats.fraudAlerts && stats.fraudAlerts.filter(a => !a.resolved).length > 0 && (
                <div className="p-3.5 bg-orange-600/10 border border-orange-500/30 rounded-2xl flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="text-orange-400 h-4 w-4 animate-bounce" />
                    <span>
                      <strong className="text-orange-400">SÉCURITÉ ANTI-FRAUDE : </strong> 
                      {stats.fraudAlerts.filter(a => !a.resolved).length} alertes critiques détectées sur les protocoles de retrait.
                    </span>
                  </div>
                  <button 
                    onClick={() => setAdminViewTab('security')}
                    className="text-[10px] text-orange-400 underline uppercase tracking-tight font-bold hover:text-white"
                  >
                    Inspecter
                  </button>
                </div>
              )}

              {/* ANALYTICAL TREND CHARTS */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="admin-stat-charts">
                
                {/* SVG Chart 1: Daily Signup Registry */}
                <div className="glass-panel p-4 sm:p-5 rounded-3xl space-y-4">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center">
                    <Users className="h-4 w-4 mr-1.5 text-blue-500" /> Progression d'enregistrements des comptes
                  </h4>

                  <div className="h-48 w-full bg-[#050814]/50 border border-white/5 rounded-2xl p-2.5 relative flex items-end">
                    <svg className="absolute inset-0 h-full w-full p-6 text-blue-500" viewBox="0 0 100 100" preserveAspectRatio="none">
                      <line x1="0" y1="20" x2="100" y2="20" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" />
                      <line x1="0" y1="50" x2="100" y2="50" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" />
                      <line x1="0" y1="80" x2="100" y2="80" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" />
                      <path 
                        d="M 5,90 Q 20,80 35,65 T 65,40 T 95,15" 
                        fill="none" 
                        stroke="currentColor" 
                        strokeWidth="2.5" 
                        strokeLinecap="round"
                        className="animate-svg-path drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]"
                      />
                    </svg>

                    <div className="w-full h-full flex justify-between items-end text-[9px] font-mono text-gray-500 z-10 px-2">
                      <span>21 Mai</span>
                      <span>23 Mai</span>
                      <span>25 Mai</span>
                      <span>Aujourd’hui</span>
                    </div>
                  </div>
                </div>

                {/* SVG Chart 2: Payout capital stream flow */}
                <div className="glass-panel p-4 sm:p-5 rounded-3xl space-y-4">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center">
                    <TrendingUp className="h-4 w-4 mr-1.5 text-emerald-400" /> Rentabilité active & Recharges sécurisées
                  </h4>

                  <div className="h-48 w-full bg-[#050814]/50 border border-white/5 rounded-2xl p-4 flex items-end justify-between font-mono text-[9px]">
                    <div className="flex flex-col items-center space-y-2">
                      <div className="w-6 bg-blue-600/30 rounded-t h-12 border border-blue-500/20"></div>
                      <span className="text-gray-500 text-[8px]">22 Mai</span>
                    </div>
                    <div className="flex flex-col items-center space-y-2">
                      <div className="w-6 bg-blue-600/50 rounded-t h-16 border border-blue-500/30"></div>
                      <span className="text-gray-500 text-[8px]">24 Mai</span>
                    </div>
                    <div className="flex flex-col items-center space-y-2">
                      <div className="w-6 bg-blue-600/80 rounded-t h-28 border border-blue-500/50 shadow-[0_0_10px_rgba(59,130,246,0.2)]"></div>
                      <span className="text-gray-500 text-[8px]">26 Mai</span>
                    </div>
                    <div className="flex flex-col items-center space-y-2">
                      <div className="w-6 bg-blue-600 rounded-t h-32 border border-blue-400 text-glow-blue shadow-[0_0_12px_rgba(59,130,246,0.4)]"></div>
                      <span className="text-white text-[8px] font-bold">Aujourd’hui</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* SYSTEM ADMINISTRATIVE LOCKS / CONTROLS */}
              <div className="glass-panel p-5 rounded-3xl border border-orange-500/20 space-y-4" id="system-controls-panel">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Shield className="h-5 w-5 text-orange-500" />
                    <div>
                      <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-white">Contrôles Globaux de la Plateforme</h4>
                      <p className="text-[10px] text-neutral-400">Verrouiller ou ouvrir dynamiquement des fonctionnalités pour tous les utilisateurs</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="p-4 bg-neutral-900/40 border border-orange-500/10 rounded-2xl flex flex-col justify-between space-y-3">
                    <div>
                      <span className="text-[10px] font-mono text-orange-500 uppercase tracking-wider font-bold">PRODUITS D'ACTIVITÉS</span>
                      <p className="text-[10px] text-neutral-400 mt-1">
                        Si "OUVERT", les utilisateurs peuvent acheter les produits d'activités. Si "BLOQUÉ", ces produits sont marqués suspendus et incassables.
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-white/5">
                      <span className="text-[10px] font-mono text-neutral-300">
                        Statut : {stats.activityProductsBlocked ? (
                          <span className="text-rose-400 font-bold uppercase">🔴 BLOQUÉ</span>
                        ) : (
                          <span className="text-emerald-400 font-bold uppercase">🟢 OUVERT</span>
                        )}
                      </span>

                      <button
                        id="btn-toggle-activities-ctrl"
                        disabled={actionProcessing}
                        onClick={handleToggleActivities}
                        className={`px-3 py-1.5 rounded-xl text-[10px] font-mono font-bold tracking-tight transition-all cursor-pointer ${
                          stats.activityProductsBlocked 
                            ? 'bg-emerald-500 hover:bg-emerald-400 text-neutral-900' 
                            : 'bg-rose-500/20 hover:bg-rose-600 hover:text-white border border-rose-500/30 text-rose-400'
                        }`}
                      >
                        {actionProcessing ? 'Traitement...' : stats.activityProductsBlocked ? 'Ouvrir les activités' : 'Bloquer les activités'}
                      </button>
                    </div>
                  </div>

                  <div className="p-4 bg-neutral-900/40 border border-orange-500/10 rounded-2xl flex flex-col justify-between space-y-3">
                    <div>
                      <span className="text-[10px] font-mono text-blue-400 uppercase tracking-wider font-bold">PIN DE SÉCURITÉ</span>
                      <p className="text-[10px] text-neutral-400 mt-1">
                        Les transactions de recharges et retraits sont sécurisées par cryptage et le code PIN de contrôle administratif actuel.
                      </p>
                    </div>
                    <div className="pt-2 border-t border-white/5 text-[9px] font-mono text-neutral-400 flex justify-between items-center">
                      <span>PIN Actif :</span>
                      <span className="font-bold text-white bg-blue-500/10 border border-blue-500/20 px-1.5 py-0.5 rounded">{stats.adminSecurityPin || '2026'}</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: SEE ALL USERS & MANAGE BALANCES (BLOCK, EDIT ROLE, CREDIT/BONUS) */}
          {adminViewTab === 'users' && (
            <div className="space-y-4 animate-fadeIn" id="admin-users-list">
              
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
                  <Search className="h-4 w-4" />
                </span>
                <input
                  id="user-search"
                  type="text"
                  placeholder="Rechercher un investisseur par Nom ou Téléphone..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-[#0a0f20]/60 border border-white/10 rounded-xl text-xs sm:text-sm focus:outline-none focus:border-blue-500 text-white font-mono"
                />
              </div>

              {/* Table User list */}
              <div className="glass-panel rounded-2xl overflow-hidden overflow-x-auto">
                <table className="w-full text-left text-xs text-gray-300 font-mono">
                  <thead className="bg-[#050814]/80 text-[10px] text-gray-400 uppercase tracking-widest border-b border-white/5">
                    <tr>
                      <th className="p-3">Investisseur</th>
                      <th className="p-3">Réf Code / Parrain</th>
                      <th className="p-3 text-right">Rôle</th>
                      <th className="p-3 text-right">Solde global</th>
                      <th className="p-3 text-right">Filleuls</th>
                      <th className="p-3 text-center">Status</th>
                      <th className="p-3 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-white/5 transition-colors">
                        <td className="p-3">
                          <p className="font-bold text-white font-display text-sm">{u.fullName}</p>
                          <span className="text-[10px] text-gray-400">{u.countryCode} {u.phone}</span>
                        </td>
                        <td className="p-3 uppercase">
                          <p className="font-bold text-blue-400">{u.referralCode}</p>
                          <span className="text-[10px] text-gray-400">Parrain: {u.referredBy || 'AUCUN'}</span>
                        </td>
                        <td className="p-3 text-right uppercase font-bold text-slate-400">
                          {u.role === 'admin' ? (
                            <span className="bg-orange-500/10 border border-orange-500/20 text-orange-400 px-1.5 py-0.5 rounded text-[8px]">ADMIN PRINCIPAL</span>
                          ) : (
                            <span className="bg-slate-500/10 border border-white/5 text-slate-300 px-1.5 py-0.5 rounded text-[8px]">MEMBRE</span>
                          )}
                        </td>
                        <td className="p-3 text-right font-bold text-emerald-400">
                          {u.balance.toLocaleString()} F
                          <span className="text-[8px] text-slate-400 block font-normal">Bonus: {u.bonusReceived.toLocaleString()} F</span>
                        </td>
                        <td className="p-3 text-right text-gray-200">
                          {u.referralsCount} memb.
                        </td>
                        <td className="p-3 text-center col-span-1">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] border font-bold ${
                            u.isBlocked 
                              ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' 
                              : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                          }`}>
                            {u.isBlocked ? 'SUSPENDU' : 'COMPTE ACTIF'}
                          </span>
                        </td>
                        <td className="p-3 text-center">
                          <div className="flex justify-center items-center space-x-1.5" id={`actions-user-${u.id}`}>
                            {/* Block Toggle action requires confirmation PIN */}
                            <button
                              id={`btn-block-toggle-${u.id}`}
                              onClick={() => {
                                executeProtectedAction(
                                  `${u.isBlocked ? 'Débloquer' : 'Suspendre définitivement'} le compte de ${u.fullName}`, 
                                  () => handleUpdateUserStatus(u.id, { isBlocked: !u.isBlocked })
                                );
                              }}
                              title={u.isBlocked ? 'Débloquer le compte de cet utilisateur' : 'Bloquer temporairement le compte'}
                              className={`p-1.5 rounded-lg border cursor-pointer ${
                                u.isBlocked 
                                  ? 'bg-[#0f1d13] border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/10' 
                                  : 'bg-[#291114] border-rose-500/20 text-rose-400 hover:bg-rose-500/10'
                              }`}
                            >
                              {u.isBlocked ? <UserCheck className="h-3.5 w-3.5" /> : <UserX className="h-3.5 w-3.5" />}
                            </button>

                            {/* Set Admin vs Member role */}
                            <button
                              id={`btn-role-toggle-${u.id}`}
                              onClick={() => {
                                const newRole = u.role === 'admin' ? 'user' : 'admin';
                                executeProtectedAction(
                                  `Modifier rôle de ${u.fullName} vers ${newRole.toUpperCase()}`, 
                                  () => handleUpdateUserStatus(u.id, { role: newRole })
                                );
                              }}
                              title="Permuter rôle Admin / Utilisateur"
                              className="p-1.5 bg-slate-800 border border-white/5 hover:bg-white/5 text-slate-300 rounded-lg cursor-pointer"
                            >
                              <ShieldCheck className="h-3.5 w-3.5" />
                            </button>

                            {/* Credit Balance Manual Toggle Button */}
                            <button
                              id={`btn-credit-trigger-${u.id}`}
                              onClick={() => setSelectedUserForAction(selectedUserForAction?.id === u.id ? null : u)}
                              title="Créditer manuellement des fonds"
                              className="p-1.5 bg-blue-600/10 border border-blue-500/25 hover:bg-blue-600 text-white rounded-lg cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* POPUP SUB-MODAL FOR MANUAL BALANCE CREDIT / MANUAL BONUS RECHARGE */}
              <AnimatePresence>
                {selectedUserForAction && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="p-5 bg-slate-900/80 border border-blue-500/30 rounded-2xl space-y-4 font-mono text-xs"
                    id="user-credit-box"
                  >
                    <div className="flex justify-between items-center text-white border-b border-white/5 pb-2">
                      <p className="font-bold flex items-center">
                        <Key className="mr-2 h-4 w-4 text-amber-500" />
                        AUSTÈRE D'CRÉDIT MÉTHODIQUE : <span className="text-blue-400 ml-1.5">{selectedUserForAction.fullName}</span>
                      </p>
                      <button id="btn-cancel-credit" onClick={() => setSelectedUserForAction(null)} className="text-gray-400 hover:text-white cursor-pointer select-none">[ Fermer ]</button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] text-gray-400 block uppercase">Type de versement</label>
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            id="btn-select-action-credit"
                            type="button"
                            onClick={() => setManualActionType('credit')}
                            className={`px-3 py-2 rounded-xl border text-[10px] font-bold transition-all cursor-pointer ${
                              manualActionType === 'credit' 
                                ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-900/10' 
                                : 'bg-[#050814] border-white/5 text-gray-400 hover:text-white'
                            }`}
                          >
                            Recharge standard (Balance)
                          </button>
                          <button
                            id="btn-select-action-bonus"
                            type="button"
                            onClick={() => setManualActionType('bonus')}
                            className={`px-3 py-2 rounded-xl border text-[10px] font-bold transition-all cursor-pointer ${
                              manualActionType === 'bonus' 
                                ? 'bg-orange-600 border-orange-500 text-white shadow-lg shadow-orange-900/10' 
                                : 'bg-[#050814] border-white/5 text-gray-400 hover:text-white'
                            }`}
                          >
                            Crédit Exceptionnel (Bonus)
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] text-gray-400 block uppercase">Saisir le montant (FCFA)</label>
                        <div className="flex gap-2">
                          <input
                            id="credit-amount-input"
                            type="number"
                            placeholder="Montant (ex: 15.000)"
                            value={creditAmount}
                            onChange={(e) => setCreditAmount(e.target.value)}
                            className="flex-1 px-3 py-2 bg-[#050814] border border-white/10 rounded-xl focus:outline-none focus:border-blue-500 text-white font-bold"
                          />
                          <button
                            id="btn-confirm-credit font-bold"
                            onClick={() => {
                              const amt = parseFloat(creditAmount);
                              if (!amt || amt <= 0) {
                                showToast('err', "Veuillez entrer un montant valide.");
                                return;
                              }
                              // Demands PIN auth confirmation
                              executeProtectedAction(
                                `Transférer manuellement ${amt.toLocaleString()} FCFA en type [${manualActionType === 'credit' ? 'STANDARD' : 'BONUS'}] à ${selectedUserForAction.fullName}`, 
                                () => handleUpdateUserStatus(selectedUserForAction.id, { 
                                  amount: amt, 
                                  action: manualActionType 
                                })
                              );
                            }}
                            className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition-all cursor-pointer shadow-md"
                          >
                            Valider
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

            </div>
          )}

          {/* TAB 3: SEE MOVEMENT TRANSACTIONS & MANUAL VALIDATE DEP/WITHDRAW */}
          {adminViewTab === 'transactions' && (
            <div className="space-y-4 animate-fadeIn" id="admin-tx-validation">
              
              <div className="flex flex-col sm:flex-row gap-3 justify-between items-end sm:items-center">
                
                {/* Type filters */}
                <div className="flex space-x-1" id="tx-filter-bar">
                  {(['all', 'deposit', 'withdrawal', 'commission'] as const).map((type) => (
                    <button
                      key={type}
                      id={`btn-tx-filter-${type}`}
                      onClick={() => setTxFilterType(type)}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-mono tracking-tight font-bold transition-all cursor-pointer ${
                        txFilterType === type 
                          ? 'bg-blue-600 text-white' 
                          : 'text-gray-400 hover:text-white border border-white/5 bg-[#050814]/40'
                      }`}
                    >
                      {type === 'all' ? 'Toutes' : type === 'deposit' ? 'Recharges' : type === 'withdrawal' ? 'Retraits' : 'Commissions'}
                    </button>
                  ))}
                </div>

                <div className="text-[10px] font-mono text-gray-500">
                  {filteredTransactions.length} transaction(s) listée(s)
                </div>
              </div>

              {/* Transaction validations stack */}
              <div className="space-y-2.5">
                {filteredTransactions.length === 0 ? (
                  <p className="text-gray-500 font-mono text-xs text-center py-10">Aucune demande enregistrée dans ces critères.</p>
                ) : (
                  filteredTransactions.map((tx) => (
                    <div 
                      key={tx.id} 
                      className="p-4 bg-[#0a0f20]/60 border border-white/5 rounded-2xl flex flex-col md:flex-row justify-between md:items-center gap-4 text-xs font-mono"
                      id={`tx-admin-node-${tx.id}`}
                    >
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] border font-bold ${
                            tx.type === 'deposit' 
                              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                              : tx.type === 'withdrawal'
                                ? 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                                : 'bg-blue-500/10 border-blue-500/20 text-blue-400'
                          }`}>
                            {tx.type === 'deposit' ? 'DEMANDE DE RECHARGE' : tx.type === 'withdrawal' ? 'DEMANDE DE RETRAIT' : 'RÉTRIBUTION D\'AFFILIATION'}
                          </span>
                          <span className="text-gray-500 text-[10px]">{tx.id}</span>
                        </div>

                        <div className="mt-2 space-y-0.5 text-gray-300">
                          <p>Investisseur : <span className="text-white font-bold font-display">{tx.userFullName}</span> ({tx.userPhone})</p>
                          <p className="text-[10px] text-gray-400">Méthode déclarée : {tx.paymentMethod}</p>
                          {tx.txHash && <p className="text-[10px] text-blue-400">Bordereau de preuve : {tx.txHash}</p>}
                          {tx.details && <p className="text-[10px] text-slate-400 italic">Détails : {tx.details}</p>}
                        </div>

                        <span className="text-[9px] text-gray-500 block mt-1.5">Date transaction : {new Date(tx.createdAt).toLocaleString('fr-FR')}</span>
                      </div>

                      <div className="text-right flex-shrink-0 flex md:flex-col justify-between items-center md:items-end gap-3 border-t md:border-t-0 border-white/5 pt-3.5 md:pt-0">
                        <div>
                          <p className={`font-bold text-base ${tx.type === 'withdrawal' ? 'text-rose-400' : 'text-emerald-400'}`}>
                            {tx.amount.toLocaleString()} FCFA
                          </p>
                          <p className="text-[9px] text-gray-400 uppercase tracking-wider">Valeur Transaction</p>
                        </div>

                        {/* Verification controls */}
                        {tx.status === 'pending' ? (
                          <div className="flex space-x-1.5" id={`verification-${tx.id}`}>
                            <button
                              id={`btn-reject-tx-${tx.id}`}
                              onClick={() => {
                                executeProtectedAction(
                                  `REFUSER et REJECTER transaction ${tx.id} (${tx.amount.toLocaleString()} FCFA) pour ${tx.userFullName}`,
                                  () => handleValidateTransaction(tx.id, 'rejected')
                                );
                              }}
                              title="Refuser et rejeter la transaction"
                              className="px-2.5 py-1.5 bg-rose-500/15 border border-rose-500/30 hover:bg-rose-500 hover:text-white rounded-lg text-rose-400 transition-all cursor-pointer"
                            >
                              <X className="h-3.5 w-3.5 inline mr-1" /> Rejeter
                            </button>
                            <button
                              id={`btn-approve-tx-${tx.id}`}
                              onClick={() => {
                                executeProtectedAction(
                                  `APPROUVER transaction ${tx.id} (${tx.amount.toLocaleString()} FCFA) pour ${tx.userFullName}`,
                                  () => handleValidateTransaction(tx.id, 'approved')
                                );
                              }}
                              title="Valider et créditer la transaction"
                              className="px-2.5 py-1.5 bg-emerald-500/15 border border-emerald-500/30 hover:bg-emerald-500 hover:text-white rounded-lg text-emerald-400 transition-all cursor-pointer font-bold"
                            >
                              <Check className="h-3.5 w-3.5 inline mr-1" /> Approuver
                            </button>
                          </div>
                        ) : (
                          <span className={`px-2.5 py-0.5 rounded-full text-[9px] border font-bold uppercase ${
                            tx.status === 'approved' || tx.status === 'completed' 
                              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                              : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                          }`}>
                            {tx.status === 'approved' || tx.status === 'completed' ? 'Validé avec Succès' : 'Rejeté / Restitué'}
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 4: ADD AND DELETE VIP PRODUCTS PLANS */}
          {adminViewTab === 'products' && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 animate-fadeIn" id="admin-vip-catalog">
              
              {/* Product compilation form */}
              <div className="glass-panel p-5 rounded-3xl space-y-4 xl:col-span-1 h-fit border border-white/5">
                <h3 className="font-display font-bold text-sm text-white flex items-center">
                  <Plus className="h-4.5 w-4.5 mr-1 text-blue-500 animate-spin" style={{ animationDuration: '6s' }} /> 
                  {editingProductId ? "Modifier le Produit" : "Ajouter un Produit / Activité"}
                </h3>

                <form onSubmit={handleAddProduct} className="space-y-3 font-mono text-xs text-gray-300" id="product-register-form">
                  <div className="space-y-1 font-sans">
                    <label className="text-[10px] text-gray-400 block uppercase font-mono">Nom du Produit / Activité</label>
                    <input id="prod-form-name" type="text" required placeholder="Ex: Élevage de Volailles VIP" value={prodName} onChange={(e) => setProdName(e.target.value)} className="w-full px-3 py-2 bg-[#050814]/80 border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none" />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 block uppercase">Type / Catégorie du produit</label>
                    <select 
                      id="prod-form-category" 
                      value={prodCategory} 
                      onChange={(e) => setProdCategory(e.target.value as 'simple' | 'activity')}
                      className="w-full px-3 py-2 bg-[#050814]/80 border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none text-white font-sans text-xs"
                    >
                      <option value="simple">Produit Simple (Standard)</option>
                      <option value="activity">Produit d'Activité (Élevage / Agriculture)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 block uppercase">Prix d’activation (FCFA)</label>
                    <input id="prod-form-price" type="number" required placeholder="Ex: 500000" value={prodPrice} onChange={(e) => setProdPrice(e.target.value)} className="w-full px-3 py-2 bg-[#050814]/80 border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none" />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 block uppercase">Revenus quotidiens (FCFA)</label>
                    <input id="prod-form-rev" type="number" required placeholder="Ex: 150000" value={prodDailyRev} onChange={(e) => setProdDailyRev(e.target.value)} className="w-full px-3 py-2 bg-[#050814]/80 border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none" />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[10px] text-gray-400 block uppercase font-mono">Durée (Jours)</label>
                      <input id="prod-form-days" type="number" required placeholder="30" value={prodDays} onChange={(e) => setProdDays(e.target.value)} className="w-full px-3 py-2 bg-[#050814]/80 border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-gray-400 block uppercase">Badge VIP</label>
                      <input id="prod-form-badge" type="text" placeholder="Gold" value={prodBadge} onChange={(e) => setProdBadge(e.target.value)} className="w-full px-3 py-2 bg-[#050814]/80 border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2">
                    {editingProductId && (
                      <button
                        id="btn-cancel-edit-prod"
                        type="button"
                        onClick={() => {
                          setEditingProductId(null);
                          setProdName('');
                          setProdPrice('');
                          setProdDailyRev('');
                          setProdDays('30');
                          setProdBadge('VIP');
                          setProdCategory('simple');
                        }}
                        className="w-full py-2.5 bg-slate-800 border border-white/10 font-bold hover:bg-slate-700 text-white rounded-xl cursor-pointer"
                      >
                        Annuler
                      </button>
                    )}
                    <button
                      id="btn-save-prod"
                      onClick={(e) => {
                        e.preventDefault();
                        if (!prodName || !prodPrice || !prodDailyRev || !prodDays) return;
                        handleAddProduct();
                      }}
                      className={`py-2.5 bg-blue-600 hover:bg-blue-500 font-bold text-white rounded-xl shadow-md cursor-pointer ${editingProductId ? 'col-span-1' : 'col-span-2'}`}
                    >
                      {editingProductId ? "Sauvegarder" : "Ajouter au Catalogue"}
                    </button>
                  </div>
                </form>
              </div>

              {/* View current VIP offerings */}
              <div className="xl:col-span-2 space-y-6" id="catalog-offerings">
                
                {/* 1. Produits Simples */}
                <div className="space-y-2">
                  <h3 className="font-display font-medium text-xs text-blue-400 tracking-wider uppercase flex items-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mr-2"></span>
                    Produits Simples ({simpleProducts.length})
                  </h3>
                  
                  {simpleProducts.length === 0 ? (
                    <p className="text-gray-500 text-xs italic font-mono p-3 bg-slate-900/10 border border-dashed border-white/5 rounded-2xl">Aucun produit simple configuré.</p>
                  ) : (
                    simpleProducts.map((p) => (
                      <div 
                        key={p.id} 
                        className="p-4 bg-slate-900/40 border border-white/5 hover:border-blue-500/20 rounded-2xl flex justify-between items-center text-xs font-mono"
                        id={`prod-node-admin-${p.id}`}
                      >
                        <div>
                          <div className="flex items-center space-x-2">
                            <h4 className="font-bold text-white font-display text-sm">{p.name}</h4>
                            <span className="bg-[#0a0f20] px-1.5 py-0.5 rounded text-[8px] text-blue-400 font-bold border border-blue-500/20 uppercase">{p.badge}</span>
                          </div>
                          <p className="text-gray-400 mt-1 text-[10px]">
                            Coût d'activation : <span className="text-white font-bold">{p.price.toLocaleString()} F</span> — Rendement : <span className="text-emerald-400 font-bold">+{p.dailyRevenue.toLocaleString()} F / J</span> ({p.durationDays}J)
                          </p>
                        </div>

                        <div className="flex items-center space-x-2.5 text-right font-mono text-[10px]">
                          <div>
                            <span>Revenus cumulés : <span className="text-blue-400 font-bold">+{p.totalRevenue.toLocaleString()} F</span></span>
                          </div>

                          <div className="flex space-x-1">
                            <button
                              id={`btn-edit-prod-${p.id}`}
                              onClick={() => handleLoadProductToEdit(p)}
                              className="p-1 px-2.5 bg-[#0a0f20] border border-white/5 text-gray-300 hover:text-white hover:border-blue-500/30 rounded-lg cursor-pointer"
                              title="Modifier ce produit"
                            >
                              Éditer
                            </button>
                            <button
                              id={`btn-delete-prod-${p.id}`}
                              onClick={() => {
                                if (window.confirm(`Voulez-vous vraiment supprimer définitivement le produit simple : ${p.name} ?`)) {
                                  handleDeleteProduct(p.id);
                                }
                              }}
                              className="p-1.5 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-600 hover:text-white text-rose-400 rounded-lg cursor-pointer"
                              title="Supprimer définitivement"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* 2. Produits d'Activités */}
                <div className="space-y-2">
                  <h3 className="font-display font-medium text-xs text-orange-400 tracking-wider uppercase flex items-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mr-2 animate-pulse"></span>
                    Produits d'Activités ({activityProducts.length})
                  </h3>
                  
                  {activityProducts.length === 0 ? (
                    <p className="text-gray-500 text-xs italic font-mono p-3 bg-slate-900/10 border border-dashed border-white/5 rounded-2xl">Aucun produit d'activité configuré.</p>
                  ) : (
                    activityProducts.map((p) => (
                      <div 
                        key={p.id} 
                        className="p-4 bg-slate-900/40 border border-white/5 hover:border-orange-500/20 rounded-2xl flex justify-between items-center text-xs font-mono"
                        id={`prod-node-admin-${p.id}`}
                      >
                        <div>
                          <div className="flex items-center space-x-2">
                            <h4 className="font-bold text-white font-display text-sm">{p.name}</h4>
                            <span className="bg-[#0a0f20] px-1.5 py-0.5 rounded text-[8px] text-orange-400 font-bold border border-orange-500/20 uppercase">{p.badge}</span>
                          </div>
                          <p className="text-gray-400 mt-1 text-[10px]">
                            Coût d'activation : <span className="text-white font-bold">{p.price.toLocaleString()} F</span> — Rendement : <span className="text-emerald-400 font-bold">+{p.dailyRevenue.toLocaleString()} F / J</span> ({p.durationDays}J)
                          </p>
                        </div>

                        <div className="flex items-center space-x-2.5 text-right font-mono text-[10px]">
                          <div>
                            <span>Revenus cumulés : <span className="text-blue-400 font-bold">+{p.totalRevenue.toLocaleString()} F</span></span>
                          </div>

                          <div className="flex space-x-1">
                            <button
                              id={`btn-edit-prod-${p.id}`}
                              onClick={() => handleLoadProductToEdit(p)}
                              className="p-1 px-2.5 bg-[#0a0f20] border border-white/5 text-gray-300 hover:text-white hover:border-blue-500/30 rounded-lg cursor-pointer"
                              title="Modifier cette activité"
                            >
                              Éditer
                            </button>
                            <button
                              id={`btn-delete-prod-${p.id}`}
                              onClick={() => {
                                if (window.confirm(`Voulez-vous vraiment supprimer définitivement l'activité : ${p.name} ?`)) {
                                  handleDeleteProduct(p.id);
                                }
                              }}
                              className="p-1.5 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-600 hover:text-white text-rose-400 rounded-lg cursor-pointer"
                              title="Supprimer définitivement"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

              </div>

            </div>
          )}

          {/* TAB 5: GENERATE GIFT BONUS PROMO CODES */}
          {adminViewTab === 'bonus' && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 animate-fadeIn" id="admin-giftcodes-block">
              
              <div className="glass-panel p-5 rounded-3xl space-y-4 xl:col-span-1 border border-white/5 h-fit">
                <div className="flex justify-between items-center">
                  <h3 className="font-display font-bold text-sm text-white flex items-center">
                    <Gift className="h-4.5 w-4.5 mr-1.5 text-yellow-500 animate-bounce" /> 
                    Générer Code Cadeau
                  </h3>
                  
                  {/* Algorithmic quick automatic generation tool */}
                  <button
                    id="btn-auto-bonus-alg"
                    onClick={() => {
                      executeProtectedAction(
                        "Générer un Code Promo Bonus Aléatoire Optimiste",
                        handleGenerateAutoBonus
                      );
                    }}
                    className="p-1.5 px-2 bg-yellow-500/10 border border-yellow-500/30 hover:bg-yellow-500 hover:text-black rounded-lg text-yellow-500 text-[9px] font-bold cursor-pointer font-mono"
                    title="Utiliser l'algorithme d'optimisation IA pour générer instantanément un code"
                  >
                    <Sparkles className="h-3 w-3 inline mr-1" /> IA Auto-Gen
                  </button>
                </div>

                <form onSubmit={handleGenerateBonus} className="space-y-3.5 font-mono text-xs text-gray-300" id="bonus-promo-generator-form">
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 block uppercase">Mot clé (Le Code Cadeau)</label>
                    <input id="bonus-form-code" type="text" required placeholder="Ex: NOEL5000" value={bonusString} onChange={(e) => setBonusString(e.target.value)} className="w-full px-3 py-2 bg-[#050814] border border-white/10 rounded-xl placeholder:text-gray-700 uppercase" />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 block uppercase">Montant du Bonus (FCFA)</label>
                    <input id="bonus-form-val" type="number" required placeholder="Ex: 5000" value={bonusVal} onChange={(e) => setBonusVal(e.target.value)} className="w-full px-3 py-2 bg-[#050814] border border-white/10 rounded-xl" />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 block uppercase font-mono">Nombre maximal d'utilisateurs</label>
                    <input id="bonus-form-uses" type="number" placeholder="100" value={bonusMaxUses} onChange={(e) => setBonusMaxUses(e.target.value)} className="w-full px-3 py-2 bg-[#050814] border border-white/10 rounded-xl" />
                  </div>

                  <motion.button
                    id="btn-save-bonus"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      if (!bonusString || !bonusVal || !bonusMaxUses) return;
                      executeProtectedAction(
                        `Générer le code promo manuel ${bonusString.trim().toUpperCase()}`,
                        () => handleGenerateBonus()
                      );
                    }}
                    className="w-full py-2.5 bg-yellow-500 hover:bg-yellow-400 text-black font-bold font-mono transition-all rounded-xl shadow-md cursor-pointer mt-4"
                  >
                    Générer et Publier
                  </motion.button>
                </form>
              </div>

              {/* List generated logs */}
              <div className="xl:col-span-2 space-y-3" id="giftcodes-log-listing">
                <h3 className="font-display font-medium text-xs text-gray-400 tracking-wider uppercase">Codes promotionnels émis ({bonusCodes.length})</h3>
                
                <div className="space-y-2">
                  {bonusCodes.map((bc) => (
                    <div 
                      key={bc.id} 
                      className="p-3 bg-slate-900/40 border border-white/5 rounded-2xl flex justify-between items-center text-xs font-mono"
                      id={`bcode-node-${bc.id}`}
                    >
                      <div>
                        <div className="flex items-center space-x-2">
                          <h4 className="font-bold text-yellow-400 font-mono text-sm uppercase">{bc.code}</h4>
                          <span className="bg-yellow-500/10 px-1.5 py-0.5 rounded text-[8px] text-yellow-300 border border-yellow-500/20 font-bold">{bc.amount} FCFA</span>
                        </div>
                        <span className="text-[9px] text-gray-500 block mt-1">Émis le : {new Date(bc.createdAt).toLocaleDateString('fr-FR')}</span>
                      </div>

                      <div className="text-right">
                        <span className="block font-bold text-white text-[10px]">{bc.usedCount} / {bc.maxUses} Utilisés</span>
                        <span className="text-[9px] text-emerald-400">Statut : CODE EN SERVICE</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 6: SEND SYSTEM GLOBAL NOTIFICATION */}
          {adminViewTab === 'notifications' && (
            <div className="space-y-4 animate-fadeIn max-w-lg mx-auto" id="admin-notif-push">
              <div className="glass-panel p-6 rounded-3xl space-y-4 border border-white/5 bg-[#0a0f20]/60">
                <h3 className="font-display font-bold text-sm text-white flex items-center">
                  <Megaphone className="h-4.5 w-4.5 mr-1.5 text-blue-400" /> Diffuser un Message Platforme Global
                </h3>

                <form onSubmit={handleSendNotification} className="space-y-4 font-mono text-xs text-gray-300" id="broadcasting-announcement-form">
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 block uppercase font-mono">Titre de l'Annonce</label>
                    <input id="notif-form-title" type="text" required placeholder="Ex: 🔥 Augmentation des taux VIP7 !" value={notifTitle} onChange={(e) => setNotifTitle(e.target.value)} className="w-full px-3 py-2.5 bg-[#050814] border border-white/10 rounded-xl" />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 block uppercase font-mono">Contenu du message d'alerte</label>
                    <textarea 
                      id="notif-form-msg"
                      required
                      rows={4}
                      placeholder="Notez les informations destinées à tous les investisseurs..." 
                      value={notifMsg} 
                      onChange={(e) => setNotifMsg(e.target.value)} 
                      className="w-full px-3 py-2.5 bg-[#050814] border border-white/10 rounded-xl focus:outline-none"
                    />
                  </div>

                  {/* Level selection info type */}
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 block uppercase">Niveau de notification</label>
                    <select
                      id="notif-form-type"
                      value={notifType}
                      onChange={(e) => setNotifType(e.target.value as any)}
                      className="w-full px-3 py-2.5 bg-[#050814] border border-white/10 rounded-xl cursor-pointer"
                    >
                      <option value="info">Information Standard (Bleu)</option>
                      <option value="promo">Offre Commerciale / Promotionnelle (Or/Jaune)</option>
                      <option value="warning">Directive Obligatoire / Sécuritaire (Rouge)</option>
                    </select>
                  </div>

                  <motion.button
                    id="btn-save-notif"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      if (!notifTitle || !notifMsg) return;
                      executeProtectedAction(
                        `Diffuser la notification globale: "${notifTitle.trim()}"`,
                        () => handleSendNotification()
                      );
                    }}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-500 font-bold font-mono transition-all text-white rounded-xl shadow-md cursor-pointer mt-4"
                  >
                    Diffuser aux Visiteurs
                  </motion.button>
                </form>
              </div>
            </div>
          )}

          {/* TAB 7: ADVANCED CONTROLS - AUDIT LOGS, SUSPICIOUS FRAUDS, DB BACKUP, SECURITY KEY PIN */}
          {adminViewTab === 'security' && stats && (
            <div className="space-y-6 animate-fadeIn" id="admin-security-advanced">
              
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                
                {/* Security Config Form & PIN setting -> Col 1 */}
                <div className="xl:col-span-1 space-y-6">
                  
                  {/* Backup Card block */}
                  <div className="glass-panel p-5 rounded-3xl border border-white/5 space-y-4">
                    <div className="flex items-center space-x-2 text-white">
                      <Database className="h-5 w-5 text-emerald-400 animate-pulse" />
                      <div>
                        <h4 className="font-display font-extrabold text-sm uppercase">Sauvegarde des Registres</h4>
                        <p className="text-[9px] text-[#00f3ff] uppercase tracking-wide font-mono">État : Base de Donées Sécurisée</p>
                      </div>
                    </div>

                    <div className="bg-[#050814] p-3.5 rounded-2xl border border-white/5 font-mono text-[10px] space-y-2 text-slate-400">
                      <p>● Cycle auto-sauvegarde : <strong className="text-white">Actif</strong> (Toutes les 5 minutes)</p>
                      <p>● Destination : <strong className="text-white">Cloud Run persistent cluster</strong></p>
                      <p>● Signature archivée : <strong className="text-white font-mono uppercase">sha-256 / AES-192</strong></p>
                      <p>● Dernière image locale : <span className="text-emerald-400 font-bold">{lastBackupTime}</span></p>
                    </div>

                    <button
                      id="btn-download-backup-db"
                      onClick={handleTriggerManualBackup}
                      className="w-full py-2.5 bg-emerald-600/15 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-600 hover:text-white rounded-xl font-mono font-bold text-xs transition-all flex items-center justify-center cursor-pointer shadow-md"
                    >
                      <Download className="h-4 w-4 mr-1.5" /> Exporter la Base Documentaire (JSON)
                    </button>
                  </div>

                  {/* Change PIN parameters */}
                  <div className="glass-panel p-5 rounded-3xl border border-white/5 space-y-4">
                    <div className="flex items-center space-x-2 text-white">
                      <Key className="h-5 w-5 text-orange-400" />
                      <div>
                        <h4 className="font-display font-extrabold text-sm uppercase">Modifier le code PIN Admin</h4>
                        <p className="text-[9px] text-gray-500 font-mono uppercase">Authentification de transaction de sécurité</p>
                      </div>
                    </div>

                    <form onSubmit={handleUpdateSecurePin} className="space-y-3 font-mono text-xs" id="update-secure-pin-form">
                      <div>
                        <label className="text-[10px] text-gray-400 uppercase">Ancien Code PIN</label>
                        <input
                          id="old-pin-input"
                          type="password"
                          required
                          maxLength={10}
                          placeholder="Code Pin Actuel (ex: 2026)"
                          value={oldPin}
                          onChange={(e) => setOldPin(e.target.value)}
                          className="w-full px-3 py-2 bg-[#050814] border border-white/10 rounded-xl focus:border-orange-500/40 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] text-gray-400 uppercase">Nouveau Code PIN</label>
                        <input
                          id="new-pin-input"
                          type="password"
                          required
                          maxLength={10}
                          placeholder="Saisir Nouveau Code Pin"
                          value={newPin}
                          onChange={(e) => setNewPin(e.target.value)}
                          className="w-full px-3 py-2 bg-[#050814] border border-white/10 rounded-xl focus:border-orange-500/40 focus:outline-none"
                        />
                      </div>

                      <button
                        id="btn-update-secure-pin"
                        type="submit"
                        className="w-full py-2.5 bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-xl transition-all cursor-pointer text-xs mt-2 font-mono"
                      >
                        Changer le PIN Secrète
                      </button>
                    </form>
                  </div>

                </div>

                {/* Anti-Fraud Threat alerts & Logs -> Col 2 & 3 */}
                <div className="xl:col-span-2 space-y-6">
                  
                  {/* AntiFraud suspicious triggers panel */}
                  <div className="glass-panel p-5 rounded-3xl border border-white/5 space-y-4">
                    <h3 className="font-display font-bold text-sm text-rose-400 flex items-center">
                      <AlertCircle className="h-4.5 w-4.5 mr-1.5 animate-bounce" /> 
                      Détecteur Anti-Fraude en Temps Réel
                    </h3>
                    
                    <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                      {(!stats.fraudAlerts || stats.fraudAlerts.length === 0) ? (
                        <div className="text-gray-500 font-mono text-xs text-center p-6 border border-white/5 rounded-2xl bg-[#050814]/30">
                          🟢 Aucune anomalie ou comportement malveillant détecté pour l'instant. Securité optimale.
                        </div>
                      ) : (
                        stats.fraudAlerts.map(alert => (
                          <div 
                            key={alert.id}
                            className={`p-3 rounded-2xl border text-xs font-mono flex justify-between items-center gap-4 ${
                              alert.resolved 
                                ? 'bg-slate-900/40 border-slate-800 text-gray-400'
                                : 'bg-[#1c0c10] border-rose-500/20 text-rose-300'
                            }`}
                          >
                            <div>
                              <div className="flex items-center space-x-2">
                                <span className={`px-2 py-0.5 rounded-full text-[8px] font-bold ${
                                  alert.riskScore >= 80 ? 'bg-rose-600 text-white' : 'bg-orange-500/20 text-orange-400 border border-orange-500/10'
                                }`}>
                                  Score de Risque : {alert.riskScore}%
                                </span>
                                <span className="text-[10px] text-gray-500">{alert.type.toUpperCase()}</span>
                              </div>
                              <h4 className={`font-bold mt-1 text-white`}>{alert.title}</h4>
                              <p className="text-[10px] text-gray-400 mt-0.5">{alert.description}</p>
                              <span className="text-[9px] text-[#00f3ff] font-bold mt-1 block">Compte incriminé : {alert.userPhone}</span>
                            </div>

                            <div className="text-right flex-shrink-0">
                              <span className="block text-[8px] text-gray-500 mb-2">{new Date(alert.timestamp).toLocaleTimeString('fr-FR')}</span>
                              {!alert.resolved && (
                                <button
                                  id={`btn-resolve-alert-${alert.id}`}
                                  onClick={() => {
                                    showToast('success', "Alerte de sécurité archivée / résolue.");
                                    const index = stats.fraudAlerts.findIndex(f => f.id === alert.id);
                                    if (index !== -1) {
                                      stats.fraudAlerts[index].resolved = true;
                                      setStats({ ...stats });
                                    }
                                  }}
                                  className="p-1 px-2.5 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-600 hover:text-white rounded-lg cursor-pointer"
                                >
                                  Marquer Résolu
                                </button>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Complete Security Audit Chronological Logs */}
                  <div className="glass-panel p-5 rounded-3xl border border-white/5 space-y-4">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                      <h3 className="font-display font-bold text-sm text-white flex items-center">
                        <History className="h-4.5 w-4.5 mr-1.5 text-blue-400" />
                        Registre d'Activités & Audit Administratif
                      </h3>

                      {/* Filter of Severity logs */}
                      <div className="flex space-x-1" id="log-severity-selectors">
                        {(['all', 'medium', 'high', 'critical'] as const).map(sev => (
                          <button
                            key={sev}
                            id={`btn-log-sev-${sev}`}
                            onClick={() => setLogSeverityFilter(sev)}
                            className={`px-2 py-1 rounded-md text-[8px] font-mono tracking-tight font-bold transition-all cursor-pointer ${
                              logSeverityFilter === sev 
                                ? 'bg-blue-600 text-white' 
                                : 'text-gray-400 hover:text-white border border-white/5 bg-[#050814]/40'
                            }`}
                          >
                            {sev === 'all' ? 'Tous' : sev === 'medium' ? 'Modérés' : sev === 'high' ? 'Élevés' : 'Critiques'}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Timeline Log Flow */}
                    <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                      {filteredLogs.length === 0 ? (
                        <p className="text-gray-500 font-mono text-center text-xs py-8">Aucun enregistrement d'audit dans ce filtre.</p>
                      ) : (
                        filteredLogs.map(log => (
                          <div 
                            key={log.id} 
                            className="p-3 bg-[#050814]/40 border border-white/5 rounded-2xl text-[10px] font-mono flex items-start gap-3"
                          >
                            <span className={`px-2 py-0.5 rounded text-[8px] font-bold mt-0.5 flex-shrink-0 ${
                              log.severity === 'critical' ? 'bg-rose-600 text-white animate-pulse' :
                              log.severity === 'high' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/10' :
                              log.severity === 'medium' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/10' :
                              'bg-slate-800 text-gray-400'
                            }`}>
                              {log.severity.toUpperCase()}
                            </span>

                            <div className="flex-1 space-y-1">
                              <p className="text-gray-200">
                                <strong className="text-white">Admin : </strong>{log.adminPhone} — {log.details}
                              </p>
                              <div className="flex flex-wrap gap-x-3 gap-y-1 text-[8px] text-gray-500">
                                <span>Cible : {log.target}</span>
                                <span>Réf : {log.type}</span>
                                <span>IP trace : {log.ip_address}</span>
                                <span>OS/Navigateur : {log.browser}</span>
                              </div>
                            </div>

                            <span className="text-[8px] text-gray-500 flex-shrink-0 whitespace-nowrap">
                              {new Date(log.timestamp).toLocaleString('fr-FR')}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                </div>

              </div>

            </div>
          )}

        </div>
      )}

    </div>
  );
}
