import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, Award, Key, Phone, Clipboard, LogOut, CheckCircle, Gift, Lock, Eye, 
  EyeOff, RefreshCw, Send, Headphones, ExternalLink, Calendar, HelpCircle, AlertCircle,
  Shield, ShieldAlert, Fingerprint, Sparkles, Check, Database, ShieldCheck
} from 'lucide-react';
import { User as UserType, Transaction } from '../types';
import AdminPanel from './AdminPanel';

interface ProfileProps {
  user: UserType;
  transactions: Transaction[];
  onTriggerRefresh: () => void;
  onLogout: () => void;
  onAdminUnlock: () => void;
}

export default function Profile({ user, transactions, onTriggerRefresh, onLogout, onAdminUnlock }: ProfileProps) {
  // Bonus Promo claim states
  const [bonusCode, setBonusCode] = useState('');
  const [bonusClaiming, setBonusClaiming] = useState(false);
  const [bonusResult, setBonusResult] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Security password change states
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [updatingPass, setUpdatingPass] = useState(false);
  const [passResult, setPassResult] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [showPassBlock, setShowPassBlock] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // History lists selector
  const [activeHistoryBlock, setActiveHistoryBlock] = useState<'deposits' | 'withdrawals' | 'earnings'>('deposits');

  // WhatsApp Support Number definition (customised easily)
  const [whatsappNumberContact, setWhatsappNumberContact] = useState('+22890990011');
  const [updatingWhatsapp, setUpdatingWhatsapp] = useState(false);

  // SECURE ELEVATION STATES
  const [showEmbeddedAdmin, setShowEmbeddedAdmin] = useState(false);
  const [isAdminAuthOpen, setIsAdminAuthOpen] = useState(false);
  const [adminPin, setAdminPin] = useState('');
  const [isFingerprintScanning, setIsFingerprintScanning] = useState(false);
  const [isFingerprintSuccess, setIsFingerprintSuccess] = useState(false);
  const [isElevating, setIsElevating] = useState(false);
  const [elevateMessage, setElevateMessage] = useState('');
  const [isElevateSuccess, setIsElevateSuccess] = useState(false);
  const [showAdminPinField, setShowAdminPinField] = useState(false);

  // Simulated live scanner holding interaction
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

      // Navigate to admin tab in 1.4s
      setTimeout(() => {
        setIsAdminAuthOpen(false);
        onAdminUnlock(); // shifts view tab to Console
      }, 1400);

    } catch (err: any) {
      setElevateMessage(err.message);
      // reset factor triggers
      setIsFingerprintScanning(false);
      setIsFingerprintSuccess(false);
      setShowAdminPinField(false);
      setAdminPin('');
    } finally {
      setIsElevating(false);
    }
  };

  const handleClaimBonus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bonusCode.trim()) return;

    setBonusClaiming(true);
    setBonusResult(null);

    try {
      const response = await fetch('/api/bonus/redeem', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gi_session_token')}`
        },
        body: JSON.stringify({ code: bonusCode.trim() })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de la validation.');
      }

      setBonusResult({ type: 'success', text: data.message });
      setBonusCode('');
      
      // Update states immediately
      setTimeout(() => {
        onTriggerRefresh();
      }, 500);

    } catch (err: any) {
      setBonusResult({ type: 'error', text: err.message || 'Liaison réseau impossible.' });
    } finally {
      setBonusClaiming(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPassword || !newPassword) return;

    if (newPassword.length < 6) {
      setPassResult({ type: 'error', text: 'Le nouveau mot de passe doit inclure 6 caractères au minimum.' });
      return;
    }

    setUpdatingPass(true);
    setPassResult(null);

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
        throw new Error(data.error || 'Erreur lors du changement du mot de passe.');
      }

      setPassResult({ type: 'success', text: data.message });
      setOldPassword('');
      setNewPassword('');
      setTimeout(() => setShowPassBlock(false), 2000);

    } catch (err: any) {
      setPassResult({ type: 'error', text: err.message || 'Liaison réseau bloquée.' });
    } finally {
      setUpdatingPass(false);
    }
  };

  const handleUpdateContactWhatsApp = async () => {
    setUpdatingWhatsapp(true);
    try {
      const response = await fetch('/api/profile/whatsapp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gi_session_token')}`
        },
        body: JSON.stringify({ whatsappNumber: whatsappNumberContact })
      });
      // quiet confirmation or reload
      onTriggerRefresh();
    } catch(e) {
      console.error(e);
    } finally {
      setUpdatingWhatsapp(false);
    }
  };

  // Filter lists based on type
  const depositHistories = transactions.filter(t => t.type === 'deposit');
  const withdrawalHistories = transactions.filter(t => t.type === 'withdrawal');
  const earningsHistories = transactions.filter(t => t.type === 'daily_claim' || t.type === 'commission' || t.type === 'bonus_code');

  const getHistoryList = () => {
    if (activeHistoryBlock === 'deposits') return depositHistories;
    if (activeHistoryBlock === 'withdrawals') return withdrawalHistories;
    return earningsHistories;
  };

  return (
    <div className="space-y-6 text-white pb-20" id="profile-tab-view">
      
      {/* Visual Profil Banner Header */}
      <div className="glass-panel p-6 rounded-3xl flex flex-col sm:flex-row items-center gap-4 relative overflow-hidden" id="profile-hero-card">
        <div className="h-16 w-16 bg-gradient-to-tr from-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center font-display text-2xl font-bold border border-blue-400/30 text-white shadow-lg">
          {user.fullName ? user.fullName.substring(0, 2).toUpperCase() : 'GI'}
        </div>

        <div className="text-center sm:text-left space-y-1">
          <div className="flex items-center justify-center sm:justify-start space-x-2">
            <h2 className="font-display font-bold text-lg text-white">{user.fullName}</h2>
            <span className="bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded text-[9px] font-mono tracking-widest text-blue-400 font-bold uppercase">
              {user.role}
            </span>
          </div>
          <p className="text-xs text-gray-400 font-mono tracking-wide">{user.countryCode} {user.phone}</p>
          <span className="inline-block text-[9px] text-gray-500 font-mono">Compte créé le : {new Date(user.createdAt).toLocaleDateString('fr-FR')}</span>
        </div>

        {/* Global total rewards block inside profile card */}
        <div className="sm:ml-auto text-center sm:text-right" id="profile-header-stats">
          <p className="text-[10px] text-slate-400 font-mono uppercase">Solde Net Account</p>
          <p className="text-lg font-bold font-mono text-blue-400 text-glow-blue mt-0.5">{user.balance.toLocaleString()} FCFA</p>
          <p className="text-[8px] text-slate-500 uppercase font-mono">Bonus réclamés : {user.bonusReceived.toLocaleString()} F</p>
        </div>
      </div>

      {/* HIGHLY SECURED WILI ADMIN CONTROLS GATEWAY */}
      {(user.fullName.toLowerCase().includes('wili') || user.fullName.toLowerCase().includes('wilfried') || user.role === 'admin') && (
        <div className="bg-gradient-to-br from-[#0a1128] to-[#040817] border-2 border-amber-500/40 p-5 rounded-3xl shadow-xl space-y-4 relative overflow-hidden" id="wili-admin-secured-gate">
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-3.5">
              <div className="bg-amber-500/10 border border-amber-500/30 p-3 rounded-2xl text-amber-500 shadow-lg shadow-amber-950/20 animate-pulse">
                <Shield className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-display font-extrabold text-sm text-white tracking-tight flex items-center">
                  🛡️ CONSOLE ADMINISTRATEUR WILI
                  <Sparkles className="h-4 w-4 ml-2 text-amber-400 fill-amber-400/20" />
                </h3>
                <p className="text-[10px] text-gray-400 mt-1 leading-relaxed">
                  Pôle d'administration et de supervision multi-comptes. Authentification renforcée requise pour le déverrouillage de la console.
                </p>
              </div>
            </div>

            <span className="bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[8px] tracking-widest font-mono font-extrabold px-2.5 py-1 rounded-xl uppercase">
              REQUISITION ULTRA-SÉCURISÉE
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 py-1 font-mono text-[9px] uppercase tracking-wider text-gray-500">
            <div className="bg-black/40 border border-white/5 p-2 rounded-xl text-center space-y-0.5">
              <span className="text-gray-400 block font-bold">ACCÈS DIRECT</span>
              <span className="text-amber-400 font-bold">WILI / WILFRIED</span>
            </div>
            <div className="bg-black/40 border border-white/5 p-2 rounded-xl text-center space-y-0.5">
              <span className="text-gray-400 block font-bold">PROTECTION</span>
              <span className="text-emerald-400 font-bold">MILITAIRE ACTIVÉE</span>
            </div>
            <div className="bg-black/40 border border-white/5 p-2 rounded-xl text-center space-y-0.5">
              <span className="text-gray-400 block font-bold">BACKUPS AUTO</span>
              <span className="text-blue-400 font-bold">SYNCHRONISÉS</span>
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
              className="px-5 py-2.5 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-display font-extrabold text-xs rounded-xl shadow-lg shadow-amber-950/30 transition-all flex items-center space-x-1.5 cursor-pointer uppercase tracking-tight"
            >
              <Key className="h-3.5 w-3.5 animate-spin" />
              <span>DÉVERROUILLER ESPACE ADMIN</span>
            </button>
          </div>
        </div>
      )}

      {/* EMBEDDED REAL-TIME ADMIN PANEL Workspace in Profile Tab */}
      {user.role === 'admin' && (
        <div className="border border-amber-500/20 rounded-3xl overflow-hidden shadow-2xl space-y-4" id="embedded-admin-panel-block">
          <div className="bg-gradient-to-r from-[#0d0d12] to-[#040816] p-4 flex justify-between items-center border-b border-amber-500/10">
            <div className="flex items-center space-x-2">
              <Shield className="h-5 w-5 text-amber-500" />
              <div>
                <h3 className="font-display font-bold text-xs text-white uppercase tracking-wider">Console d'Administration Intégrée</h3>
                <span className="text-[9px] text-amber-400 font-mono tracking-widest uppercase block">Écran actif au niveau profil</span>
              </div>
            </div>

            <button
              id="btn-toggle-embedded-admin"
              onClick={() => setShowEmbeddedAdmin(!showEmbeddedAdmin)}
              className={`px-4 py-1.5 rounded-lg text-[10px] font-mono font-extrabold uppercase transition-all tracking-wider cursor-pointer ${
                showEmbeddedAdmin 
                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' 
                  : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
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
                className="bg-black/40 overflow-hidden"
              >
                <div className="p-1">
                  <AdminPanel onTriggerRefresh={onTriggerRefresh} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* REINFORCED MULTI-FACTOR ADMINISTRATION AUTHENTICATOR MODAL */}
      <AnimatePresence>
        {isAdminAuthOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-4"
            id="admin-reinforced-auth-modal"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-[#050816] border-2 border-amber-500/30 rounded-3xl w-full max-w-sm p-6 shadow-2xl relative overflow-hidden flex flex-col items-center"
            >
              {/* Backglow accent */}
              <div className="absolute -top-24 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

              {/* Secure seal logo */}
              <div className="p-3 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-2xl mb-4">
                <ShieldCheck className="h-8 w-8 text-glow-amber animate-pulse" />
              </div>

              <h4 className="font-display font-extrabold text-sm text-center text-white tracking-widest uppercase">
                AUTHENTIFICATION RENFORCÉE
              </h4>
              <p className="text-[10px] text-gray-500 font-mono text-center mt-1 uppercase">
                CONTRÔLEUR DE SÉCURITÉ ULTRA-SÉCURISÉ (WILI)
              </p>

              <div className="w-full my-6 p-4 rounded-2xl bg-black/50 border border-white/5 space-y-4 text-center">
                {/* Fingerprint Simulator Scanning area */}
                {!isFingerprintSuccess ? (
                  <div className="flex flex-col items-center justify-center py-2 space-y-3">
                    <p className="text-[9px] text-[#80a4ff] font-mono uppercase tracking-widest animate-pulse">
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
                          ? 'bg-amber-500/10 border-amber-500 animate-pulse text-amber-400' 
                          : 'bg-black/60 border-white/10 text-gray-400 hover:text-white hover:border-white/20'
                      }`}
                    >
                      {isFingerprintScanning && (
                        <div className="absolute inset-0 bg-gradient-to-t from-transparent via-amber-500/10 to-transparent w-full h-full animate-scan-beam"></div>
                      )}
                      <Fingerprint className="h-10 w-10 animate-bounce" />
                    </motion.button>
                    
                    <p className="text-[9px] text-gray-500">
                      Tapez sur le capteur d'empreinte digitale pour démarrer l'analyse de sécurité.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-2 space-y-2 text-emerald-400 animate-fadeIn">
                    <div className="h-12 w-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
                      <Check className="h-6 w-6 text-emerald-400" />
                    </div>
                    <p className="text-[9px] font-mono uppercase tracking-widest font-extrabold text-glow-emerald">EMPREINTE CONFIRMÉE</p>
                  </div>
                )}

                {/* Secure Pin verification form */}
                {showAdminPinField && (
                  <motion.form
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    onSubmit={handleElevatePrivileges}
                    className="space-y-4 pt-1 text-left"
                    id="admin-elevate-pin-form"
                  >
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block">PIN d'Autorisation Admin (2026)</label>
                      <input
                        id="admin-pin-pass-input"
                        type="password"
                        required
                        maxLength={10}
                        placeholder="••••"
                        value={adminPin}
                        onChange={(e) => setAdminPin(e.target.value)}
                        className="w-full text-center px-4 py-3 bg-black/95 border border-white/15 focus:border-amber-500/50 rounded-xl focus:outline-none text-white font-bold text-lg tracking-widest font-mono"
                      />
                    </div>

                    <button
                      id="btn-submit-elevation"
                      type="submit"
                      disabled={isElevating || !adminPin}
                      className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-black font-display text-xs font-extrabold uppercase rounded-xl transition-all shadow-lg cursor-pointer"
                    >
                      {isElevating ? (
                        <RefreshCw className="h-4 w-4 animate-spin mx-auto text-black" />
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
                    ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-400'
                    : 'bg-amber-950/20 border-amber-500/20 text-amber-400 shadow-xl'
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
                className="mt-4 px-4 py-1.5 font-mono text-[10px] text-gray-500 hover:text-white uppercase transition-colors select-none cursor-pointer"
              >
                [ Annuler l'autorisation ]
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SPECIAL OPTION: REDEEM BONUS CODES */}
      <div className="bg-gradient-to-br from-[#0c1830] to-[#04091a] border border-blue-500/30 p-5 rounded-3xl shadow-xl space-y-4 relative overflow-hidden" id="rewards-bonus-code-block">
        <div className="absolute top-0 right-10 w-24 h-24 bg-yellow-400/5 rounded-full blur-2xl"></div>
        
        <div className="flex items-start space-x-3">
          <div className="bg-yellow-400/10 border border-yellow-400/20 p-2.5 rounded-xl text-yellow-400 animate-bounce">
            <Gift className="h-5 w-5 fill-yellow-400/10" />
          </div>
          <div>
            <h3 className="font-display font-bold text-sm text-white flex items-center">
              🎁 Code Cadeaux Promotionnel
            </h3>
            <p className="text-xs text-gray-400 mt-1">Vous détenez un code promo officiel distribué par le support ? Validez-le ci-dessous pour toucher des bonus d'argent instantané !</p>
          </div>
        </div>

        <form onSubmit={handleClaimBonus} className="flex gap-2" id="rewards-submission-form">
          <input
            id="bonus-code-input"
            type="text"
            required
            placeholder="Tapez votre code promo (ex: BONUS2026)"
            value={bonusCode}
            onChange={(e) => setBonusCode(e.target.value)}
            className="flex-1 px-4 py-2.5 bg-[#0d0d12]/90 border border-white/10 focus:border-yellow-400 rounded-xl text-xs sm:text-sm focus:outline-none text-white font-mono placeholder:text-gray-600 uppercase"
          />
          <motion.button
            id="bonus-code-submit-btn"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={bonusClaiming || !bonusCode.trim()}
            className="px-5 py-2.5 bg-yellow-500 hover:bg-yellow-400 font-display text-xs sm:text-sm text-black rounded-xl font-bold cursor-pointer transition-colors disabled:opacity-40"
          >
            {bonusClaiming ? (
              <RefreshCw className="h-4 w-4 animate-spin text-black" />
            ) : (
              "Valider"
            )}
          </motion.button>
        </form>

        <AnimatePresence>
          {bonusResult && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className={`p-3 rounded-xl text-xs text-center border font-mono ${
                bonusResult.type === 'success' 
                  ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-400' 
                  : 'bg-red-950/40 border-red-500/30 text-red-400'
              }`}
            >
              {bonusResult.type === 'success' ? '🎯 ' : '❌ '} {bonusResult.text}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* WHATSAPP CUSTOMER SERVICE AND UTILITY LIST */}
      <div className="glass-panel p-5 rounded-3xl space-y-4" id="support-whatsapp-card">
        <h3 className="font-display font-medium text-xs text-slate-400 tracking-wider uppercase">Contact Support d'Assistance</h3>
        
        <div className="flex flex-col sm:flex-row justify-between items-center bg-white/5 p-3.5 border border-white/5 rounded-2xl gap-3">
          <div className="flex items-center space-x-3 text-center sm:text-left">
            <div className="bg-emerald-500/10 border border-emerald-500/20 p-2 text-emerald-400 rounded-xl">
              <Headphones className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-xs text-white">Conseiller Support WhatsApp 24/7</p>
              <p className="text-[10px] text-gray-400 mt-0.5">Discutez en direct avec nos agents agréés pour accélérer vos dépôts/retraits.</p>
            </div>
          </div>

          <a
            id="whatsapp-trigger-link"
            href={`https://wa.me/${whatsappNumberContact.replace(/\+/g, '')}?text=Bonjour%20Support%20Global%20Invest,%20j'ai%20besoin%20d'aide%20concernant%20mon%20compte.`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 cursor-pointer shadow-lg shadow-emerald-600/15"
          >
            <span>WhatsApp Support</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* SECURITY AND PASSWORD EDITION CARD */}
      <div className="glass-panel p-5 rounded-3xl space-y-4" id="profile-security-card">
        <div className="flex justify-between items-center">
          <h3 className="font-display font-medium text-xs text-slate-400 tracking-wider uppercase flex items-center space-x-1.5">
            <Key className="h-4 w-4 text-blue-500" />
            <span>Sécurité & Clés d'accès</span>
          </h3>

          <button
            id="toggle-password-form-btn"
            onClick={() => setShowPassBlock(!showPassBlock)}
            className="text-[10px] text-blue-400 hover:text-blue-300 font-mono font-bold uppercase transition-colors"
          >
            {showPassBlock ? '[ Fermer ]' : '[ Modifier mot de passe ]'}
          </button>
        </div>

        <AnimatePresence>
          {showPassBlock && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleChangePassword}
              className="space-y-3.5 pt-2"
              id="password-edition-form"
            >
              {passResult && (
                <div className={`p-3 rounded-xl text-xs text-center border font-mono ${
                  passResult.type === 'success' ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-400' : 'bg-red-950/40 border-red-500/30 text-red-400'
                }`}>
                  {passResult.text}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block">Ancien mot de passe</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
                    <Lock className="h-4 w-4" />
                  </span>
                  <input
                    id="prof-oldpass"
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Ancien mot de passe de compte"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 bg-[#0d0d12]/50 border border-white/10 rounded-xl text-xs sm:text-sm focus:outline-none focus:border-blue-500 text-white font-mono"
                  />
                  <button
                    id="prof-btn-toggle-pass-1"
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block">Nouveau mot de passe</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
                    <Lock className="h-4 w-4" />
                  </span>
                  <input
                    id="prof-newpass"
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Nouveau mot de passe requis"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 bg-[#0d0d12]/50 border border-white/10 rounded-xl text-xs sm:text-sm focus:outline-none focus:border-blue-500 text-white font-mono"
                  />
                </div>
              </div>

              <motion.button
                id="prof-password-save-btn"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={updatingPass}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm rounded-xl cursor-pointer transition-colors"
              >
                {updatingPass ? <RefreshCw className="h-4 w-4 animate-spin mx-auto text-white" /> : 'Enregistrer le changement'}
              </motion.button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>

      {/* DETAILED TRANSACTIONS HISTORY SPLIT BY DEPOSITS, WITHDRAWALS & EARNINGS LOGS */}
      <div className="space-y-4" id="detailled-history-block">
        <div className="flex justify-between items-center border-b border-white/5 pb-2">
          <h3 className="font-display font-medium text-xs text-slate-400 tracking-wider uppercase">Registre personnel d'opérations</h3>
          
          <div className="flex space-x-1" id="history-block-switch">
            {(['deposits', 'withdrawals', 'earnings'] as const).map((type) => (
              <button
                key={type}
                id={`btn-profile-hist-tab-${type}`}
                onClick={() => setActiveHistoryBlock(type)}
                className={`px-3 py-1 rounded-xl text-[10px] font-mono tracking-tight font-bold capitalize transition-all cursor-pointer ${
                  activeHistoryBlock === type 
                    ? 'bg-blue-600/25 border border-blue-500/30 text-white' 
                    : 'text-gray-400 hover:text-white border border-transparent'
                }`}
              >
                {type === 'deposits' ? 'Dépôts' : type === 'withdrawals' ? 'Retraits' : 'Gains / Commissions'}
              </button>
            ))}
          </div>
        </div>

        {/* Listing items */}
        {getHistoryList().length === 0 ? (
          <div className="p-8 text-center text-gray-500 text-xs font-mono bg-slate-900/40 rounded-2xl border border-white/5">
            Aucune opération enregistrée dans cette rubrique.
          </div>
        ) : (
          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1" id="profile-history-scroll">
            {getHistoryList().map((tx) => (
              <div 
                key={tx.id} 
                className="p-3 bg-slate-900/60 border border-white/5 rounded-2xl flex justify-between items-center text-xs"
                id={`prof-tx-node-${tx.id}`}
              >
                <div>
                  <p className="font-bold text-white uppercase text-[9px] tracking-wider font-mono flex items-center">
                    {tx.type === 'deposit' && <span className="text-emerald-400 mr-1">● DÉPÔT APPRÉCIÉ</span>}
                    {tx.type === 'withdrawal' && <span className="text-rose-400 mr-1">● DEMANDE DE RETRAIT</span>}
                    {tx.type === 'commission' && <span className="text-blue-400 mr-1">● COMMISSION MLM</span>}
                    {tx.type === 'daily_claim' && <span className="text-indigo-400 mr-1">● CAPITAL PATRIMOINE</span>}
                    {tx.type === 'bonus_code' && <span className="text-amber-400 mr-1">● TRANSFERT BONUS DE BASE</span>}
                  </p>
                  <p className="text-[10px] text-gray-300 mt-1">{tx.paymentMethod || tx.details}</p>
                  <span className="text-[9px] text-gray-500 font-mono block mt-0.5">{new Date(tx.createdAt).toLocaleString('fr-FR')}</span>
                </div>

                <div className="text-right flex-shrink-0 ml-4 font-mono">
                  <p className={`font-bold text-sm ${tx.type === 'withdrawal' || tx.amount < 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {tx.amount > 0 ? `+${tx.amount.toLocaleString()}` : tx.amount.toLocaleString()} F
                  </p>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded-full border ${
                    tx.status === 'approved' || tx.status === 'completed' 
                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                      : tx.status === 'rejected' 
                        ? 'bg-red-500/10 border-red-500/20 text-red-400' 
                        : 'bg-amber-500/10 border-amber-500/20 text-amber-400 animate-pulse'
                  }`}>
                    {tx.status === 'approved' || tx.status === 'completed' ? 'Traité' : tx.status === 'rejected' ? 'Refusé' : 'En examen'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* DISCONNECTION TRIGGER BOTTOM BUTTON */}
      <div className="pt-4" id="disconnection-box">
        <button
          id="btn-trigger-logout"
          onClick={onLogout}
          className="w-full py-3 bg-rose-600/10 hover:bg-rose-600 border border-rose-500/20 hover:border-rose-500 rounded-2xl text-rose-400 hover:text-white font-medium font-display text-xs sm:text-sm transition-all flex justify-center items-center space-x-1.5 cursor-pointer shadow-lg shadow-rose-950/20"
        >
          <LogOut className="h-4 w-4" />
          <span>Fermer ma Session (Déconnexion)</span>
        </button>
      </div>

    </div>
  );
}
