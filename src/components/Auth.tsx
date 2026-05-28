import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Lock, Phone, User, Share2, Eye, EyeOff, ShieldCheck, ArrowRight, HelpCircle } from 'lucide-react';

interface AuthProps {
  onAuthSuccess: (token: string, user: { id: string; fullName: string; phone: string; role: 'user' | 'admin'; balance: number }) => void;
}

const COUNTRIES = [
  { name: 'Togo 🇹🇬', code: '+228', pattern: /^[0-9]{8}$/, example: '90123456' },
  { name: 'Bénin 🇧🇯', code: '+229', pattern: /^[0-9]{8}$/, example: '61234567' },
  { name: 'Cameroun 🇨🇲', code: '+237', pattern: /^[0-9]{9}$/, example: '691234567' },
  { name: 'Côte d’Ivoire 🇨🇮', code: '+225', pattern: /^[0-9]{10}$/, example: '0712345678' },
  { name: 'Sénégal 🇸🇳', code: '+221', pattern: /^[0-9]{9}$/, example: '771234567' },
  { name: 'Mali 🇲🇱', code: '+223', pattern: /^[0-9]{8}$/, example: '71234567' },
  { name: 'Burkina Faso 🇧🇫', code: '+226', pattern: /^[0-9]{8}$/, example: '70123456' },
  { name: 'Niger 🇳🇪', code: '+227', pattern: /^[0-9]{8}$/, example: '90123456' },
  { name: 'Gabon 🇬🇦', code: '+241', pattern: /^[0-9]{7,8}$/, example: '77123456' },
  { name: 'Congo 🇨🇬', code: '+242', pattern: /^[0-9]{9}$/, example: '061234567' },
];

export default function Auth({ onAuthSuccess }: AuthProps) {
  // Mode switcher: 'login' | 'register' | 'forgot'
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  
  // Fields state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedCountry, setSelectedCountry] = useState(COUNTRIES[0]);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Parse URL queries on load to capture invitation code automatically!
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref');
    if (ref) {
      setReferralCode(ref);
      if (mode !== 'register') {
        setMode('register');
      }
    }
  }, []);

  // Handle errors cleanup
  useEffect(() => {
    setError(null);
  }, [phone, fullName, password, confirmPassword, selectedCountry]);

  // Frontend input validation checklist
  const validateInputs = () => {
    if (!phone) {
      setError('Veuillez entrer votre numéro de téléphone.');
      return false;
    }
    
    // Validate phone pattern relative to country selection
    if (!selectedCountry.pattern.test(phone)) {
      setError(`Format incorret pour ${selectedCountry.name}. Exemple attendu : ${selectedCountry.example} (${selectedCountry.example.length} chiffres)`);
      return false;
    }

    if (mode === 'register' && !fullName.trim()) {
      setError('Veuillez saisir votre nom complet.');
      return false;
    }

    if (password.length < 6) {
      setError('Le mot de passe doit comporter au moins 6 caractères d’authentification.');
      return false;
    }

    if (mode === 'register' && password !== confirmPassword) {
      setError('Les mots de passe saisis ne sont pas identiques.');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateInputs()) return;

    setLoading(true);
    setError(null);
    setSuccess(null);

    const payload = {
      fullName,
      phone,
      countryCode: selectedCountry.code,
      password,
      referralCode: referralCode || undefined,
    };

    try {
      const endpoint = mode === 'login' 
        ? '/api/auth/login' 
        : mode === 'register' 
          ? '/api/auth/register' 
          : '/api/auth/forgot-password';

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Une erreur inconnue est survenue.');
      }

      if (mode === 'forgot') {
        setSuccess("Votre mot de passe a été modifié avec succès. Connectez-vous désormais.");
        setMode('login');
        setPassword('');
      } else {
        setSuccess(data.message);
        // Persist session
        localStorage.setItem('gi_session_token', data.token);
        localStorage.setItem('gi_user_fullName', data.user.fullName);
        localStorage.setItem('gi_user_phone', data.user.phone);
        localStorage.setItem('gi_user_role', data.user.role);
        
        // Wait briefly for beautiful feedback animation
        setTimeout(() => {
          onAuthSuccess(data.token, data.user);
        }, 800);
      }
    } catch (err: any) {
      setError(err.message || 'Liaison réseau au serveur impossible.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] bg-cyber-gradient flex flex-col justify-center items-center px-4 py-12 text-white relative overflow-hidden" id="auth-screen">
      {/* Background Accent Lights */}
      <div className="absolute -bottom-48 -left-48 w-96 h-96 bg-blue-600/5 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute -top-48 right-0 w-96 h-96 bg-indigo-600/5 rounded-full blur-[100px] pointer-events-none"></div>
      
      {/* Brand logo header with elegant layout styling */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="flex flex-col items-center mb-8 text-center"
        id="brand-header"
      >
        <div className="bg-blue-600/10 border border-blue-500/30 p-4 rounded-2xl mb-3 shadow-[0_0_20px_rgba(59,130,246,0.15)] glow-logo">
          <ShieldCheck className="h-10 w-10 text-blue-500 text-glow-blue" />
        </div>
        <h1 className="font-display text-3xl font-bold tracking-wider text-white">
          GLOBAL <span className="text-blue-500 text-glow-blue">INVEST</span>
        </h1>
        <p className="text-xs text-gray-400 mt-1 max-w-xs uppercase tracking-widest font-mono">
          Finance Décentralisée & Sécurisée
        </p>
      </motion.div>

      {/* Main glassmorphism authentication form panel */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-sm glass-panel p-6 sm:p-8 rounded-3xl shadow-2xl relative overflow-hidden"
        id="auth-form-panel"
      >
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-transparent via-blue-500 to-transparent"></div>

        <h2 className="text-xl font-semibold font-display mb-6 text-center text-white">
          {mode === 'login' ? 'Connexion Sécurisée' : mode === 'register' ? 'Créer un Compte VIP' : 'Récupérer mon Accès'}
        </h2>

        {error && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="p-3 bg-red-950/40 border border-red-500/30 rounded-xl text-red-400 text-xs mb-4 text-center"
            id="auth-error-box"
          >
            {error}
          </motion.div>
        )}

        {success && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="p-3 bg-blue-950/40 border border-blue-500/30 rounded-xl text-blue-400 text-xs mb-4 text-center"
            id="auth-success-box"
          >
            {success}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" id="auth-credentials-form">
          {/* Sign up name column */}
          {mode === 'register' && (
            <div className="space-y-1">
              <label className="text-[11px] font-mono text-gray-400 uppercase tracking-wider block">Nom et prénom complet</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
                  <User className="h-4 w-4" />
                </span>
                <input
                  id="reg-fullname"
                  type="text"
                  required
                  placeholder="Ex: Koffi Mensah"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-[#0a0f20]/50 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-blue-500 text-white transition-all placeholder:text-gray-600"
                />
              </div>
            </div>
          )}

          {/* Phone code block with indicators */}
          <div className="space-y-1">
            <label className="text-[11px] font-mono text-gray-400 uppercase tracking-wider block">Pays & Téléphone</label>
            <div className="flex space-x-2">
              <div className="relative w-1/3">
                <select
                  id="auth-country"
                  value={selectedCountry.code}
                  onChange={(e) => {
                    const country = COUNTRIES.find(c => c.code === e.target.value);
                    if (country) setSelectedCountry(country);
                  }}
                  className="w-full px-2 py-3 bg-[#0a0f20]/80 border border-white/10 rounded-xl text-xs sm:text-sm focus:outline-none focus:border-blue-500 text-white cursor-pointer transition-all"
                >
                  {COUNTRIES.map((country) => (
                    <option key={country.code} value={country.code} className="bg-[#050814] text-white">
                      {country.code} {country.name.split(' ')[0]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative flex-1">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
                  <Phone className="h-4 w-4" />
                </span>
                <input
                  id="auth-phone"
                  type="tel"
                  required
                  placeholder={selectedCountry.example}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  className="w-full pl-10 pr-4 py-3 bg-[#0a0f20]/50 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-blue-500 text-white transition-all placeholder:text-gray-600"
                />
              </div>
            </div>
            <span className="text-[10px] text-gray-500 italic font-mono block pl-2 mt-0.5">
              Pays sélectionné : {selectedCountry.name}
            </span>
          </div>

          {/* Secure password input */}
          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="text-[11px] font-mono text-gray-400 uppercase tracking-wider block">
                {mode === 'forgot' ? 'Nouveau mot de passe' : 'Mot de passe'}
              </label>
              {mode === 'login' && (
                <button
                  id="btn-goto-forgot"
                  type="button"
                  onClick={() => setMode('forgot')}
                  className="text-[10px] text-blue-400 hover:text-blue-300 font-mono focus:outline-none"
                >
                  Mot de passe oublié ?
                </button>
              )}
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
                <Lock className="h-4 w-4" />
              </span>
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="******"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-3 bg-[#0a0f20]/50 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-blue-500 text-white transition-all placeholder:text-gray-600"
              />
              <button
                id="btn-toggle-pass"
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-white"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Confirmation field in register layout */}
          {mode === 'register' && (
            <div className="space-y-1">
              <label className="text-[11px] font-mono text-gray-400 uppercase tracking-wider block">Confirmer mot de passe</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
                  <Lock className="h-4 w-4" />
                </span>
                <input
                  id="reg-confirmpass"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="******"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-[#0a0f20]/50 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-blue-500 text-white transition-all placeholder:text-gray-600"
                />
              </div>
            </div>
          )}

          {/* Referral affiliate code input */}
          {mode === 'register' && (
            <div className="space-y-1">
              <label className="text-[11px] font-mono text-gray-400 uppercase tracking-wider block">ID Parrain / Code Invitation</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                  <Share2 className="h-4 w-4 text-blue-500/60" />
                </span>
                <input
                  id="reg-referral"
                  type="text"
                  placeholder="Optionnel (ex: GOLD77)"
                  value={referralCode}
                  onChange={(e) => setReferralCode(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-[#0a0f20]/50 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-blue-500 text-white transition-all placeholder:text-gray-600 font-mono"
                />
              </div>
            </div>
          )}

          {/* Action trigger button */}
          <motion.button
            id="auth-submit-btn"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-500 font-medium font-display text-white rounded-xl text-sm transition-all flex justify-center items-center shadow-lg shadow-blue-600/20 mt-6 disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <span className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
            ) : (
              <span className="flex items-center space-x-1">
                {mode === 'login' ? 'Se Connecter' : mode === 'register' ? 'S’inscrire gratuitement' : 'Soumettre le changement'}
                <ArrowRight className="h-4 w-4 ml-1" />
              </span>
            )}
          </motion.button>
        </form>

        {/* Footer toggling state */}
        <div className="mt-6 pt-4 border-t border-white/5 text-center text-xs text-gray-400">
          {mode === 'login' && (
            <p>
              Vous n'avez pas de compte ?{' '}
              <button
                id="toggle-register"
                type="button"
                onClick={() => { setMode('register'); setError(null); }}
                className="text-blue-400 hover:text-blue-300 font-medium underline focus:outline-none ml-1 cursor-pointer"
              >
                S’inscrire
              </button>
            </p>
          )}

          {mode === 'register' && (
            <p>
              Vous avez déjà un compte ?{' '}
              <button
                id="toggle-login"
                type="button"
                onClick={() => { setMode('login'); setError(null); }}
                className="text-blue-400 hover:text-blue-300 font-medium underline focus:outline-none ml-1 cursor-pointer"
              >
                Se connecter
              </button>
            </p>
          )}

          {mode === 'forgot' && (
            <button
              id="toggle-back-login"
              type="button"
              onClick={() => { setMode('login'); setError(null); }}
              className="text-blue-400 hover:text-blue-300 font-medium underline focus:outline-none cursor-pointer"
            >
              Retour à l’authentification
            </button>
          )}
        </div>
      </motion.div>

      {/* Trust guarantees badge banner */}
      <div className="mt-8 text-center max-w-xs text-gray-500 text-[10px] space-y-1 font-mono">
        <p>🛡️ Système d'intelligence financière crypté de bout-en-bout</p>
        <p>⚡ Retrait instantané traité par nos agents du support agréé</p>
      </div>
    </div>
  );
}
