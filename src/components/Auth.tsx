import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Lock, Phone, User, Share2, Eye, EyeOff, ShieldCheck, 
  ArrowRight, Sprout, Tractor, Gift, Zap, Users, Sparkles 
} from 'lucide-react';

interface AuthProps {
  onAuthSuccess: (token: string, user: { id: string; fullName: string; phone: string; role: 'user' | 'admin'; balance: number }) => void;
}

const COUNTRIES = [
  { name: 'Togo 🇹🇬', code: '+228', pattern: /^[0-9]{8}$/, example: '90123456', flag: '🇹🇬' },
  { name: 'Bénin 🇧🇯', code: '+229', pattern: /^[0-9]{8}$/, example: '61234567', flag: '🇧🇯' },
  { name: 'Cameroun 🇨🇲', code: '+237', pattern: /^[0-9]{9}$/, example: '691234567', flag: '🇨🇲' },
  { name: 'Côte d’Ivoire 🇨🇮', code: '+225', pattern: /^[0-9]{10}$/, example: '0712345678', flag: '🇨🇮' },
  { name: 'Sénégal 🇸🇳', code: '+221', pattern: /^[0-9]{9}$/, example: '771234567', flag: '🇸🇳' },
  { name: 'Mali 🇲🇱', code: '+223', pattern: /^[0-9]{8}$/, example: '71234567', flag: '🇲🇱' },
  { name: 'Burkina Faso 🇧🇫', code: '+226', pattern: /^[0-9]{8}$/, example: '70123456', flag: '🇧🇫' },
  { name: 'Niger 🇳🇪', code: '+227', pattern: /^[0-9]{8}$/, example: '90123456', flag: '🇳🇪' },
  { name: 'Gabon 🇬🇦', code: '+241', pattern: /^[0-9]{7,8}$/, example: '77123456', flag: '🇬🇦' },
  { name: 'Congo 🇨🇬', code: '+242', pattern: /^[0-9]{9}$/, example: '061234567', flag: '🇨🇬' },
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

  // Parse URL queries on load to capture invitation code automatically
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
      setError(`Format incorrect pour ${selectedCountry.name}. Exemple attendu : ${selectedCountry.example} (${selectedCountry.example.length} chiffres)`);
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
    <div 
      className="min-h-screen w-full relative flex flex-col items-center justify-start px-4 py-8 text-neutral-800 overflow-y-auto"
      id="auth-screen"
    >
      {/* Immersive Agriculture Background Image with rich blur overlay */}
      <div 
        className="absolute inset-0 w-full h-full bg-cover bg-center bg-no-repeat -z-20 transition-all duration-1000"
        style={{ 
          backgroundImage: `url('https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1200&q=80')` 
        }}
      />
      
      {/* High contrast visual twilight glass tint overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#fcfbf9]/60 via-[#fcfbf9]/85 to-[#fcfbf9]/95 -z-10" />

      {/* Decorative sun glare effect */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-lg h-64 bg-orange-500/10 rounded-full blur-[120px] pointer-events-none -z-10"></div>

      {/* Brand logo header with elegant layout styling */}
      <motion.div 
        initial={{ opacity: 0, y: -25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="flex flex-col items-center mt-4 mb-4 text-center max-w-sm"
        id="iagri-brand-header"
      >
        {/* Round orange tractor emblem with high styling precision */}
        <div className="relative mb-3 group">
          <div className="absolute inset-0 bg-orange-500/30 rounded-full blur-md group-hover:blur-lg transition-all animate-pulse"></div>
          <div className="relative w-20 h-20 bg-gradient-to-br from-orange-500 to-amber-600 border-2 border-orange-400 rounded-full flex items-center justify-center shadow-xl">
            <Tractor className="h-10 w-10 text-white drop-shadow-[0_2px_5px_rgba(0,0,0,0.3)]" />
          </div>
          {/* Wheat visual adornment */}
          <div className="absolute -top-1 -right-1 bg-amber-500 text-white font-extrabold text-[8px] px-1.5 py-0.5 rounded-full uppercase tracking-wider scale-95 shadow-md">
            🚜 iAgri
          </div>
        </div>

        <h1 className="font-display text-4xl font-extrabold tracking-tight text-neutral-900">
          iAgri <span className="text-orange-500">INVEST</span>
        </h1>
        <p className="text-xs text-orange-600 font-bold tracking-wide mt-1 bg-orange-500/10 px-3 py-1 rounded-full border border-orange-500/20 backdrop-blur-sm shadow-sm inline-block uppercase">
          Investissement agricole en Afrique de l'Ouest
        </p>
      </motion.div>

      {/* Summary Row Widget displayed exclusively on LOGIN mode */}
      {mode === 'login' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="w-full max-w-sm mb-5 space-y-3 px-1"
          id="iagri-summary-header"
        >
          {/* Centered Member counter badges */}
          <div className="text-center">
            <span className="inline-flex items-center text-[10px] font-mono tracking-widest text-orange-600 font-extrabold uppercase bg-white border border-orange-500/10 px-3 py-1 rounded-full shadow-sm">
              ✦ 10 000+ MEMBRES ✦
            </span>
          </div>

          {/* Grid of 3 translucent white/orange chips */}
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-white border border-orange-500/10 rounded-2xl p-2.5 flex flex-col items-center justify-center text-center shadow-md shadow-orange-500/5 hover:border-orange-500/25 transition-all">
              <div className="p-1 rounded-xl bg-orange-500/10 text-orange-600 mb-1">
                <Gift className="h-4 w-4" />
              </div>
              <span className="text-[11px] font-extrabold text-neutral-900 font-display block">200 FCFA</span>
              <span className="text-[9px] text-neutral-500 font-medium block">offerts</span>
            </div>

            <div className="bg-white border border-orange-500/10 rounded-2xl p-2.5 flex flex-col items-center justify-center text-center shadow-md shadow-orange-500/5 hover:border-orange-500/25 transition-all">
              <div className="p-1 rounded-xl bg-orange-500/10 text-orange-600 mb-1">
                <Zap className="h-4 w-4" />
              </div>
              <span className="text-[11px] font-extrabold text-neutral-900 font-display block">24h/24</span>
              <span className="text-[9px] text-neutral-500 font-medium block">revenus</span>
            </div>

            <div className="bg-white border border-orange-500/10 rounded-2xl p-2.5 flex flex-col items-center justify-center text-center shadow-md shadow-orange-500/5 hover:border-orange-500/25 transition-all">
              <div className="p-1 rounded-xl bg-orange-500/10 text-orange-600 mb-1">
                <Users className="h-4 w-4" />
              </div>
              <span className="text-[11px] font-extrabold text-neutral-900 font-display block">26%</span>
              <span className="text-[9px] text-neutral-500 font-medium block">parrainage</span>
            </div>
          </div>
        </motion.div>
      )}

      {/* Main white glassmorphism authentication form panel */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="w-full max-w-sm bg-white border border-orange-500/20 backdrop-blur-xl p-6 sm:p-7 rounded-[2rem] shadow-xl shadow-orange-500/5 relative overflow-hidden"
        id="auth-form-panel"
      >
        {/* Top vibrant glow strip */}
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-transparent via-orange-500 to-transparent"></div>

        {/* Dynamic header label based on layout */}
        <div className="text-center mb-5">
          <h2 className="text-lg font-extrabold font-display text-neutral-900 tracking-wide uppercase flex items-center justify-center space-x-1.5">
            {mode === 'login' ? (
              <>
                <span>🔐 Connexion</span>
              </>
            ) : mode === 'register' ? (
              <>
                <span>🌱 Créer un compte</span>
              </>
            ) : (
              <>
                <span>🔄 Récupération</span>
              </>
            )}
          </h2>
          <p className="text-[10px] text-neutral-500 font-mono mt-1 uppercase tracking-wider">
            {mode === 'login' 
              ? 'Bienvenue ! Entrez vos identifiants' 
              : mode === 'register' 
                ? 'Rejoignez des milliers d’investisseurs'
                : 'Saisissez votre numéro pour réinitialiser'
            }
          </p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs mb-4 text-center font-mono"
            id="auth-error-box"
          >
            ⚠️ {error}
          </motion.div>
        )}

        {success && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-600 text-xs mb-4 text-center font-semibold"
            id="auth-success-box"
          >
            ✅ {success}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" id="auth-credentials-form">
          {/* Sign up name field if in register mode */}
          {mode === 'register' && (
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-mono text-neutral-500 tracking-wider block ml-1">Nom Complet</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-neutral-400">
                  <User className="h-4.5 w-4.5" />
                </span>
                <input
                  id="reg-fullname"
                  type="text"
                  required
                  placeholder="Ex: Koffi Mensah"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-neutral-50 border border-orange-500/10 focus:border-orange-500 rounded-xl text-sm text-neutral-800 focus:outline-none transition-all placeholder:text-neutral-400"
                />
              </div>
            </div>
          )}

          {/* Unified Phone Input layout with preselected Togo Dial prefix */}
          <div className="space-y-1">
            <label className="text-[10px] uppercase font-mono text-neutral-500 tracking-wider block ml-1">Numéro de téléphone</label>
            <div className="flex bg-neutral-50 border border-orange-500/10 focus-within:border-orange-500 rounded-xl overflow-hidden transition-all">
              {/* Custom Selector layout */}
              <div className="relative flex items-center bg-neutral-100 border-r border-orange-500/10 px-3">
                <span className="text-base mr-1">{selectedCountry.flag}</span>
                <select
                  id="auth-country"
                  value={selectedCountry.code}
                  onChange={(e) => {
                    const country = COUNTRIES.find(c => c.code === e.target.value);
                    if (country) setSelectedCountry(country);
                  }}
                  className="bg-transparent text-xs text-neutral-800 font-extrabold font-mono focus:outline-none cursor-pointer pr-1 py-1 appearance-none"
                  style={{ width: '48px' }}
                >
                  {COUNTRIES.map((country) => (
                    <option key={country.code} value={country.code} className="bg-white text-neutral-800">
                      {country.code}
                    </option>
                  ))}
                </select>
                <span className="text-[8px] text-neutral-400 font-bold ml-0.5">▼</span>
              </div>

              {/* Input for the digits */}
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 text-neutral-400">
                  <Phone className="h-4 w-4" />
                </div>
                <input
                  id="auth-phone"
                  type="tel"
                  required
                  placeholder={selectedCountry.example}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  className="w-full pl-9 pr-4 py-3 bg-transparent text-sm text-neutral-800 focus:outline-none transition-all placeholder:text-neutral-400 font-bold tracking-wide"
                />
              </div>
            </div>
            <span className="text-[9px] text-orange-600 mt-0.5 font-mono block pl-1.5 font-semibold">
              💡 Pays : {selectedCountry.name} (Indicatif : {selectedCountry.code})
            </span>
          </div>

          {/* Secure password input */}
          <div className="space-y-1">
            <div className="flex justify-between items-center px-1">
              <label className="text-[10px] uppercase font-mono text-neutral-500 tracking-wider block">
                {mode === 'forgot' ? 'Nouveau mot de passe' : 'Mot de passe'}
              </label>
              {mode === 'login' && (
                <button
                  id="btn-goto-forgot"
                  type="button"
                  onClick={() => setMode('forgot')}
                  className="text-[10px] text-orange-600 hover:text-orange-700 font-mono focus:outline-none tracking-tight underline font-semibold"
                >
                  Mot de passe oublié ?
                </button>
              )}
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-neutral-400">
                <Lock className="h-4.5 w-4.5" />
              </span>
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="🔑 Entrez le mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-11 pr-10 py-3 bg-neutral-50 border border-orange-500/10 focus:border-orange-500 rounded-xl text-sm focus:outline-none text-neutral-800 transition-all placeholder:text-neutral-400 font-mono"
              />
              <button
                id="btn-toggle-pass"
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-neutral-400 hover:text-neutral-700"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Password confirmation for register mode */}
          {mode === 'register' && (
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-mono text-neutral-500 tracking-wider block ml-1">Confirmez le mot de passe</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-neutral-400">
                  <Lock className="h-4.5 w-4.5" />
                </span>
                <input
                  id="reg-confirmpass"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="🔑 Confirmez le mot de passe"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-neutral-50 border border-orange-500/10 focus:border-orange-500 rounded-xl text-sm focus:outline-none text-neutral-800 transition-all placeholder:text-neutral-400 font-mono"
                />
              </div>
            </div>
          )}

          {/* Referral invitation code input */}
          {mode === 'register' && (
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-mono text-neutral-500 tracking-wider block ml-1">ID Parrain / Code Invitation</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-orange-500">
                  🤝
                </span>
                <input
                  id="reg-referral"
                  type="text"
                  placeholder="AOH9ZDLU"
                  value={referralCode}
                  onChange={(e) => setReferralCode(e.target.value)}
                  className="w-full pl-10 pr-10 py-3 bg-neutral-50 border border-orange-500/10 focus:border-orange-500 rounded-xl text-sm text-orange-600 focus:outline-none transition-all font-mono font-bold uppercase tracking-widest placeholder:text-neutral-300"
                />
                <span className="absolute inset-y-0 right-3 flex items-center text-orange-500">
                  <Sparkles className="h-4 w-4" />
                </span>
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
            className="w-full py-3.5 bg-orange-500 hover:bg-orange-600 text-white font-display font-extrabold text-xs uppercase rounded-xl transition-all flex justify-center items-center gap-2 shadow-md mt-6 disabled:opacity-50 cursor-pointer tracking-wider"
          >
            {loading ? (
              <span className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
            ) : (
              <span className="flex items-center justify-center gap-1.5">
                <Sprout className="h-4.5 w-4.5 text-white" />
                <span>
                  {mode === 'login' ? 'Se connecter' : mode === 'register' ? 'Créer mon compte' : 'Modifier mon accès'}
                </span>
              </span>
            )}
          </motion.button>
        </form>

        {/* Footer toggling triggers */}
        <div className="mt-5 pt-4 border-t border-orange-500/10 text-center text-xs">
          {mode === 'login' && (
            <p className="text-neutral-500 font-sans">
              Pas encore de compte ?{' '}
              <button
                id="toggle-register"
                type="button"
                onClick={() => { setMode('register'); setError(null); }}
                className="text-orange-600 hover:text-orange-700 font-extrabold underline focus:outline-none ml-1 cursor-pointer transition-colors"
              >
                S'inscrire gratuitement →
              </button>
            </p>
          )}

          {mode === 'register' && (
            <p className="text-neutral-500 font-sans">
              Déjà un compte ?{' '}
              <button
                id="toggle-login"
                type="button"
                onClick={() => { setMode('login'); setError(null); }}
                className="text-orange-600 hover:text-orange-700 font-extrabold underline focus:outline-none ml-1 cursor-pointer transition-colors"
              >
                Se connecter →
              </button>
            </p>
          )}

          {mode === 'forgot' && (
            <button
              id="toggle-back-login"
              type="button"
              onClick={() => { setMode('login'); setError(null); }}
              className="text-orange-600 hover:text-orange-700 font-extrabold underline focus:outline-none cursor-pointer transition-colors"
            >
              ← Retour à la connexion
            </button>
          )}
        </div>
      </motion.div>

      {/* Trust guarantees badge banner */}
      <div className="mt-6 mb-4 text-center max-w-sm text-neutral-500 text-[10px] space-y-1 font-mono uppercase tracking-wider bg-white/80 p-3 rounded-2xl border border-orange-500/10 shadow-sm backdrop-blur-sm">
        <p className="text-neutral-600">🛡️ Cryptage de données hautement sécurisé</p>
        <p className="text-orange-600 font-bold">⚡ Retraits instantanés via Orange, T-Money, MTN & Wave</p>
      </div>
    </div>
  );
}
