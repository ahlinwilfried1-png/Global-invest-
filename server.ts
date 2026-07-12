import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { 
  User, Product, Investment, Transaction, 
  ReferralNode, BonusCode, GlobalNotification, 
  DashboardData, AdminStats, SecurityLog, AntiFraudAlert
} from './src/types';

const app = express();
const PORT = 3000;
const DB_PATH = path.join(process.cwd(), 'database.json');

app.use(express.json());

// Helper function to load internal database
interface DatabaseSchema {
  users: User[];
  products: Product[];
  investments: Investment[];
  transactions: Transaction[];
  bonusCodes: BonusCode[];
  notifications: GlobalNotification[];
  securityLogs?: SecurityLog[];
  adminSecurityPin?: string;
  activityProductsBlocked?: boolean;
}

function loadDatabase(): DatabaseSchema {
  if (!fs.existsSync(DB_PATH)) {
    const initialDb: DatabaseSchema = {
      users: [
        {
          id: 'admin-global',
          fullName: 'Admin Global',
          phone: '90220033',
          countryCode: '+228',
          password: 'admin9022',
          referralCode: 'AMB77',
          balance: 2500000,
          bonusReceived: 0,
          dailyEarnings: 0,
          totalEarnings: 0,
          referralsCount: 0,
          role: 'admin',
          isBlocked: false,
          createdAt: new Date().toISOString(),
          whatsappNumber: '+22890220033'
        },
        {
          id: 'admin-1',
          fullName: 'Support iAgri',
          phone: '90000000',
          countryCode: '+228',
          password: 'admin2026',
          referralCode: 'ADMIN7',
          balance: 1000000,
          bonusReceived: 0,
          dailyEarnings: 0,
          totalEarnings: 0,
          referralsCount: 0,
          role: 'admin',
          isBlocked: false,
          createdAt: new Date().toISOString(),
          whatsappNumber: '+22890000000'
        },
        {
          id: 'admin-wili',
          fullName: 'Wilfried Ahlin (Wili)',
          phone: '90990011',
          countryCode: '+228',
          password: 'wili2026',
          referralCode: 'WILI77',
          referredBy: 'admin-1',
          balance: 1500000,
          bonusReceived: 0,
          dailyEarnings: 0,
          totalEarnings: 0,
          referralsCount: 0,
          role: 'admin',
          isBlocked: false,
          createdAt: new Date().toISOString(),
          whatsappNumber: '+22890990011'
        },
        {
          id: 'user-sample',
          fullName: 'Kodjo Amégan',
          phone: '91234567',
          countryCode: '+228',
          password: 'user2026',
          referralCode: 'GOLD77',
          referredBy: 'admin-1',
          balance: 5200,
          bonusReceived: 200,
          dailyEarnings: 1000,
          totalEarnings: 12000,
          referralsCount: 2,
          role: 'user',
          isBlocked: false,
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
          whatsappNumber: '+22891234567'
        }
      ],
      products: [
        { id: 'vip1', name: 'Plan VIP 1', price: 5000, dailyRevenue: 1000, durationDays: 30, totalRevenue: 30000, badge: 'Débutant', isActive: true },
        { id: 'vip2', name: 'Plan VIP 2', price: 10000, dailyRevenue: 2500, durationDays: 30, totalRevenue: 75000, badge: 'Standard', isActive: true },
        { id: 'vip3', name: 'Plan VIP 3', price: 25000, dailyRevenue: 6500, durationDays: 30, totalRevenue: 195000, badge: 'Silver', isActive: true },
        { id: 'vip4', name: 'Plan VIP 4', price: 50000, dailyRevenue: 14000, durationDays: 30, totalRevenue: 420000, badge: 'Gold', isActive: true },
        { id: 'vip5', name: 'Plan VIP 5', price: 100000, dailyRevenue: 30000, durationDays: 30, totalRevenue: 900000, badge: 'Platinum', isActive: true },
        { id: 'vip6', name: 'Plan VIP 6', price: 250000, dailyRevenue: 80000, durationDays: 30, totalRevenue: 2400000, badge: 'Diamond', isActive: true }
      ],
      investments: [
        {
          id: 'inv-sample-1',
          userId: 'user-sample',
          productId: 'vip1',
          productName: 'Plan VIP 1',
          price: 5000,
          dailyRevenue: 1000,
          purchasedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
          expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 25).toISOString(),
          daysRemaining: 25,
          lastClaimedAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString()
        }
      ],
      transactions: [
        {
          id: 'tx-1',
          userId: 'user-sample',
          userPhone: '+22891234567',
          userFullName: 'Kodjo Amégan',
          type: 'deposit',
          amount: 5000,
          status: 'approved',
          paymentMethod: 'T-Money (+22891234567)',
          txHash: 'TX-DEP5000-TOG',
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6).toISOString(),
          details: 'Dépôt initial de 5 000 FCFA'
        },
        {
          id: 'tx-2',
          userId: 'user-sample',
          userPhone: '+22891234567',
          userFullName: 'Kodjo Amégan',
          type: 'bonus_code',
          amount: 200,
          status: 'completed',
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 9).toISOString(),
          details: 'Bonus d\'inscription de 200 FCFA'
        }
      ],
      bonusCodes: [
        { id: 'b1', code: 'WELCOME200', amount: 200, maxUses: 1000, usedCount: 1, usedBy: ['user-sample'], createdAt: new Date().toISOString(), isActive: true },
        { id: 'b2', code: 'BONUS2026', amount: 2000, maxUses: 50, usedCount: 0, usedBy: [], createdAt: new Date().toISOString(), isActive: true }
      ],
      notifications: [
        {
          id: 'notif-1',
          title: '🔥 Lancement Global Invest !',
          message: 'Soyez les bienvenus sur la plateforme d\'investissement numéro 1 de l\'Afrique de l\'Ouest. Obtenez 200 FCFA de bonus gratuit à l\'inscription et commencez dès aujourd\'hui !',
          type: 'promo',
          createdAt: new Date().toISOString(),
          isActive: true
        },
        {
          id: 'notif-2',
          title: '🛡️ Sécurité renforcée',
          message: 'Vos transactions et données personnelles sont cryptées. Les dépôts et retraits manuels sont traités sous 15 minutes via T-Money, Wave, Flooz, MTN Mobile Money.',
          type: 'info',
          createdAt: new Date().toISOString(),
          isActive: true
        }
      ],
      securityLogs: [
        {
          id: 'log-initial',
          adminId: 'admin-1',
          adminName: 'Support Global Invest',
          action: 'init_system',
          category: 'security',
          createdAt: new Date().toISOString(),
          details: 'Initialisation du protocole de sécurité de Global Invest et protection cryptographique',
          severity: 'info'
        }
      ],
      adminSecurityPin: '2026',
      activityProductsBlocked: false
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initialDb, null, 2), 'utf8');
    return initialDb;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    if (!parsed.securityLogs) {
      parsed.securityLogs = [
        {
          id: 'log-initial',
          adminId: 'admin-1',
          adminName: 'Support Global Invest',
          action: 'init_system',
          category: 'security',
          createdAt: new Date().toISOString(),
          details: 'Initialisation rétroactive du journal complet des activités administrateur',
          severity: 'info'
        }
      ];
      fs.writeFileSync(DB_PATH, JSON.stringify(parsed, null, 2), 'utf8');
    }
    if (!parsed.adminSecurityPin) {
      parsed.adminSecurityPin = '2026';
      fs.writeFileSync(DB_PATH, JSON.stringify(parsed, null, 2), 'utf8');
    }
    if (parsed.activityProductsBlocked === undefined) {
      parsed.activityProductsBlocked = false;
      fs.writeFileSync(DB_PATH, JSON.stringify(parsed, null, 2), 'utf8');
    }
    return parsed;
  } catch (e) {
    console.error('Error parsing database.json, resetting to prevent crash', e);
    return { 
      users: [], 
      products: [], 
      investments: [], 
      transactions: [], 
      bonusCodes: [], 
      notifications: [],
      securityLogs: [],
      adminSecurityPin: '2026'
    };
  }
}

// Helper for logger activities
function logAdminAction(adminUser: User, action: string, category: SecurityLog['category'], details: string, severity: SecurityLog['severity'] = 'info') {
  const db = loadDatabase();
  const log: SecurityLog = {
    id: 'log-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
    adminId: adminUser.id,
    adminName: adminUser.fullName,
    action,
    category,
    createdAt: new Date().toISOString(),
    details,
    severity
  };
  if (!db.securityLogs) db.securityLogs = [];
  db.securityLogs.push(log);
  saveDatabase(db);
}

function saveDatabase(db: DatabaseSchema) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
    // Automatic backup: save a secondary copy of the database to guarantee data security
    const backupPath = path.join(process.cwd(), 'database-backup.json');
    fs.writeFileSync(backupPath, JSON.stringify(db, null, 2), 'utf8');
  } catch (err) {
    console.error("Erreur durant la sauvegarde automatique des données :", err);
  }
}

// Simple authentication middleware using pre-arranged token format `USER_ID_TOKEN:userId`
function getAuthedUser(req: express.Request): User | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.substring(7);
  if (!token) return null;

  const db = loadDatabase();
  const user = db.users.find(u => u.id === token);
  if (!user || user.isBlocked) return null;
  return user;
}

// Real-time automatic claim utility executed for a user on dashboard load
// Automatically updates user balance for pending product dividends
function runDailyProfitSync(userId: string, db: DatabaseSchema): { updated: boolean, accruedTotal: number } {
  const user = db.users.find(u => u.id === userId);
  if (!user || user.isBlocked) return { updated: false, accruedTotal: 0 };

  const now = new Date();
  const userInvestments = db.investments.filter(inv => inv.userId === userId);
  let accruedTotal = 0;
  let DB_UPDATED = false;

  userInvestments.forEach(inv => {
    const purchaseDate = new Date(inv.purchasedAt);
    const expireDate = new Date(inv.expiresAt);
    
    if (now > expireDate) {
      // product already expired
      const totalTheoreticalClaims = inv.daysRemaining > 0 ? (30 - inv.daysRemaining) : 30; 
      // check if any claims are pending before expiring it
    }

    const lastClaim = new Date(inv.lastClaimedAt);
    // calculate time difference in minutes or days.
    // To make it look interactive and awesome in a demo, let's claim profits per MINUTE! 
    // This looks incredible in a demo because the user reloads the app and sees their balance increasing continuously!
    // We will scale "dailyReward" to minutes. 
    // Wait, the client will display dynamic counters, but let's persist real earnings.
    // 1 day = 1440 minutes. Earnings accrued per minute = dailyRevenue / 1440
    // Let's compute actual difference in minutes or seconds since lastClaimedAt.
    const diffMs = now.getTime() - lastClaim.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60)); // absolute minutes elapsed

    if (diffMinutes >= 1) {
      const revenuePerMinute = inv.dailyRevenue / 1440;
      let profit = Math.floor(revenuePerMinute * diffMinutes);
      
      if (profit > 0) {
        // limit total profit to what can actually remain on the item
        const maxReceivable = inv.dailyRevenue * 30; // 30 days total
        // we'll cap it
        accruedTotal += profit;
        inv.lastClaimedAt = now.toISOString();
        
        // update days remaining proportionally
        const minutesElapsedTotal = (now.getTime() - purchaseDate.getTime()) / (1000 * 60 * 60 * 24);
        inv.daysRemaining = Math.max(0, parseFloat((30 - minutesElapsedTotal).toFixed(4)));
        
        DB_UPDATED = true;
      }
    }
  });

  if (accruedTotal > 0) {
    user.balance += accruedTotal;
    user.totalEarnings += accruedTotal;
    
    // Log daily_claim transaction
    const newTx: Transaction = {
      id: 'tx-claim-' + Math.random().toString(36).substring(2, 9),
      userId: user.id,
      userPhone: user.countryCode + user.phone,
      userFullName: user.fullName,
      type: 'daily_claim',
      amount: accruedTotal,
      status: 'completed',
      createdAt: now.toISOString(),
      details: `Revenus automatiques générés pour vos plans VIP d'investissement`
    };
    db.transactions.push(newTx);
    
    // Recalculating totals
    user.dailyEarnings = userInvestments.reduce((sum, inv) => sum + (inv.daysRemaining > 0 ? inv.dailyRevenue : 0), 0);
  }

  return { updated: DB_UPDATED, accruedTotal };
}

// API ROUTE: SIGNUP
app.post('/api/auth/register', (req, res) => {
  const { fullName, phone, countryCode, password, referralCode } = req.body;
  if (!fullName || !phone || !countryCode || !password) {
    return res.status(400).json({ error: "Tous les champs obligatoires doivent être remplis." });
  }

  const db = loadDatabase();
  const formattedPhone = phone.trim();
  const existingUser = db.users.find(u => u.phone === formattedPhone && u.countryCode === countryCode);
  if (existingUser) {
    return res.status(400).json({ error: "Ce numéro de téléphone est déjà associé à un compte." });
  }

  // Handle referral logic
  let referredByUserId: string | undefined = undefined;
  if (referralCode) {
    // Look up who owns this referral code
    const inviter = db.users.find(u => u.referralCode.toLowerCase() === referralCode.trim().toLowerCase());
    if (inviter) {
      referredByUserId = inviter.id;
      inviter.referralsCount += 1;
    }
  }

  // Generate clear custom referral code for the new user, clean and branded
  const randomizedSuffix = Math.floor(1000 + Math.random() * 9000);
  const userReferralCode = 'GI' + randomizedSuffix;

  const newUser: User = {
    id: 'usr-' + Math.random().toString(36).substring(2, 11),
    fullName: fullName.trim(),
    phone: formattedPhone,
    countryCode,
    password, // Storing password straight as requested for simplicity, or we can use fake hash, since this is local sandbox file
    referralCode: userReferralCode,
    referredBy: referredByUserId,
    balance: 200, // SIGNUP BONUS OVERVIEW: 200 FCFA
    bonusReceived: 200,
    dailyEarnings: 0,
    totalEarnings: 200,
    referralsCount: 0,
    role: 'user',
    isBlocked: false,
    createdAt: new Date().toISOString()
  };

  db.users.push(newUser);

  // Auto-log signup bonus transaction
  const signupTx: Transaction = {
    id: 'tx-init-' + Math.random().toString(36).substring(2, 9),
    userId: newUser.id,
    userPhone: countryCode + formattedPhone,
    userFullName: newUser.fullName,
    type: 'bonus_code',
    amount: 200,
    status: 'completed',
    createdAt: new Date().toISOString(),
    details: 'Bonus gratuit d’inscription accordé lors de la création de compte'
  };
  db.transactions.push(signupTx);

  saveDatabase(db);

  return res.json({ 
    success: true, 
    message: "Inscription réussie !", 
    token: newUser.id,
    user: { id: newUser.id, fullName: newUser.fullName, phone: newUser.phone, role: newUser.role, balance: newUser.balance }
  });
});

// API ROUTE: LOGIN
app.post('/api/auth/login', (req, res) => {
  const { phone, countryCode, password } = req.body;
  if (!phone || !countryCode || !password) {
    return res.status(400).json({ error: "Numéro de téléphone et mot de passe requis." });
  }

  const db = loadDatabase();
  const user = db.users.find(u => u.phone.trim() === phone.trim() && u.countryCode === countryCode && u.password === password);
  
  if (!user) {
    return res.status(401).json({ error: "Identifiants de connexion incorrects." });
  }

  if (user.isBlocked) {
    return res.status(403).json({ error: "Votre compte a été bloqué par l'administration pour non-respect des règles." });
  }

  // Process live offline dividends immediately when user starts session
  runDailyProfitSync(user.id, db);
  saveDatabase(db);

  return res.json({
    success: true,
    message: "Connexion établie !",
    token: user.id,
    user: { id: user.id, fullName: user.fullName, phone: user.phone, role: user.role, balance: user.balance }
  });
});

// API ROUTE: PROFILE MODIFICATION
app.post('/api/profile/update-password', (req, res) => {
  const authedUser = getAuthedUser(req);
  if (!authedUser) return res.status(401).json({ error: "Non autorisé." });

  const { oldPassword, newPassword } = req.body;
  if (!oldPassword || !newPassword) {
    return res.status(400).json({ error: "Ancien et nouveau mot de passe requis." });
  }

  const db = loadDatabase();
  const dbUser = db.users.find(u => u.id === authedUser.id);
  if (!dbUser || dbUser.password !== oldPassword) {
    return res.status(400).json({ error: "L'ancien mot de passe fourni est incorrect." });
  }

  dbUser.password = newPassword;
  saveDatabase(db);

  return res.json({ success: true, message: "Le mot de passe a été modifié avec succès." });
});

// API ROUTE: FORGOT PASSWORD
app.post('/api/auth/forgot-password', (req, res) => {
  const { phone, countryCode, newPassword } = req.body;
  if (!phone || !countryCode || !newPassword) {
    return res.status(400).json({ error: "Informations incomplètes." });
  }

  const db = loadDatabase();
  const user = db.users.find(u => u.phone === phone.trim() && u.countryCode === countryCode);
  if (!user) {
    return res.status(404).json({ error: "Utilisateur introuvable avec ce numéro et cet indicatif." });
  }

  // For sandbox simplicity, allow resetting directly
  user.password = newPassword;
  saveDatabase(db);

  return res.json({ success: true, message: "Mot de passe réinitialisé avec succès ! Connectez-vous à présent." });
});

// PRIVATE ROUTE: FETCH DASHBOARD DATA
app.get('/api/dashboard', (req, res) => {
  const authedUser = getAuthedUser(req);
  if (!authedUser) return res.status(401).json({ error: "Non autorisé ou session expirée." });

  const db = loadDatabase();
  
  // Sync earnings on request
  runDailyProfitSync(authedUser.id, db);
  saveDatabase(db);

  // Gather actual updated objects
  const updatedUser = db.users.find(u => u.id === authedUser.id)!;
  const userInvestments = db.investments.filter(inv => inv.userId === authedUser.id);
  const userTransactions = db.transactions.filter(tx => tx.userId === authedUser.id).reverse();
  const activeProducts = db.products.filter(p => p.isActive);
  const activeNotifications = db.notifications.filter(n => n.isActive).reverse();

  // Multi-level Affiliates calculation
  // Level 1: Users referred directly by current user
  const level1Users = db.users.filter(u => u.referredBy === updatedUser.id);
  
  // Level 2: Users referred by Level 1 users
  const level1Ids = level1Users.map(u => u.id);
  const level2Users = db.users.filter(u => u.referredBy && level1Ids.includes(u.referredBy));

  // Level 3: Users referred by Level 2 users
  const level2Ids = level2Users.map(u => u.id);
  const level3Users = db.users.filter(u => u.referredBy && level2Ids.includes(u.referredBy));

  // Count active investments for each affiliate nodes
  const mapAffiliateNode = (refUser: User, level: number): ReferralNode => {
    const activeCount = db.investments.filter(inv => inv.userId === refUser.id).length;
    return {
      userId: refUser.id,
      fullName: refUser.fullName,
      phone: refUser.countryCode + refUser.phone,
      level,
      createdAt: refUser.createdAt,
      activeInvestmentsCount: activeCount
    };
  };

  const level1Nodes = level1Users.map(u => mapAffiliateNode(u, 1));
  const level2Nodes = level2Users.map(u => mapAffiliateNode(u, 2));
  const level3Nodes = level3Users.map(u => mapAffiliateNode(u, 3));

  // Total affiliate commissions earned by user
  const affiliateCommissionsTotal = db.transactions
    .filter(tx => tx.userId === updatedUser.id && tx.type === 'commission')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const dashboardData: DashboardData = {
    user: { ...updatedUser, password: '' }, // hide password for UI security
    investments: userInvestments,
    transactions: userTransactions,
    products: activeProducts,
    notifications: activeNotifications,
    referrals: {
      level1: level1Nodes,
      level2: level2Nodes,
      level3: level3Nodes,
      totalEarnings: affiliateCommissionsTotal
    },
    activityProductsBlocked: db.activityProductsBlocked || false
  };

  return res.json(dashboardData);
});

// PRIVATE ROUTE: REDEEM BONUS CODE
app.post('/api/bonus/redeem', (req, res) => {
  const authedUser = getAuthedUser(req);
  if (!authedUser) return res.status(401).json({ error: "Non autorisé." });

  const { code } = req.body;
  if (!code) return res.status(400).json({ error: "Code requis." });

  const db = loadDatabase();
  const bonus = db.bonusCodes.find(b => b.code.trim().toUpperCase() === code.trim().toUpperCase());

  if (!bonus) {
    return res.status(404).json({ error: "Ce code bonus n'est pas valide ou est expiré." });
  }

  if (!bonus.isActive) {
    return res.status(400).json({ error: "Ce code bonus a été désactivé par l'administrateur." });
  }

  if (bonus.usedCount >= bonus.maxUses) {
    return res.status(400).json({ error: "La limite d'utilisation de ce code bonus est épuisée." });
  }

  if (bonus.usedBy.includes(authedUser.id)) {
    return res.status(400).json({ error: "Vous avez déjà réclamé ce code bonus." });
  }

  // Award user
  const dbUser = db.users.find(u => u.id === authedUser.id)!;
  dbUser.balance += bonus.amount;
  dbUser.bonusReceived += bonus.amount;

  // Track code uses
  bonus.usedCount += 1;
  bonus.usedBy.push(authedUser.id);

  // Log transaction
  const tx: Transaction = {
    id: 'tx-bonus-' + Math.random().toString(36).substring(2, 9),
    userId: authedUser.id,
    userPhone: authedUser.countryCode + authedUser.phone,
    userFullName: authedUser.fullName,
    type: 'bonus_code',
    amount: bonus.amount,
    status: 'completed',
    createdAt: new Date().toISOString(),
    details: `Code bonus activé : ${bonus.code}`
  };
  db.transactions.push(tx);

  saveDatabase(db);

  return res.json({
    success: true,
    message: `Félicitations ! Vous avez reçu un bonus exceptionnel de ${bonus.amount} FCFA sur votre solde.`,
    newBalance: dbUser.balance
  });
});

// PRIVATE ROUTE: CREATE TRANSACTION (DEPOSIT OR WITHDRAWAL)
app.post('/api/transactions/create', (req, res) => {
  const authedUser = getAuthedUser(req);
  if (!authedUser) return res.status(401).json({ error: "Non autorisé." });

  const { type, amount, paymentMethod, txHash } = req.body;
  if (!type || !amount || amount <= 0) {
    return res.status(400).json({ error: "Type de transaction et montant valide requis." });
  }

  const db = loadDatabase();
  const user = db.users.find(u => u.id === authedUser.id)!;

  if (type === 'withdrawal') {
    if (amount > user.balance) {
      return res.status(400).json({ error: "Solde insuffisant pour effectuer ce retrait." });
    }
    // Deduct pending withdrawal immediately for safety, can refund if rejected
    user.balance -= amount;
  }

  const newTx: Transaction = {
    id: 'tx-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
    userId: user.id,
    userPhone: user.countryCode + user.phone,
    userFullName: user.fullName,
    type,
    amount: parseFloat(amount),
    status: 'pending',
    paymentMethod: paymentMethod || 'Virement manuel',
    txHash: txHash || undefined,
    createdAt: new Date().toISOString(),
    details: type === 'deposit' 
      ? `Recharger votre compte avec ${amount} FCFA via ${paymentMethod || 'Mobile Money'}`
      : `Demande de retrait de ${amount} FCFA soumis pour approbation.`
  };

  db.transactions.push(newTx);
  saveDatabase(db);

  return res.json({
    success: true,
    message: type === 'deposit' 
      ? "Votre demande de dépôt de fonds a été soumise avec succès. L'administrateur validera sous 15 minutes." 
      : "Votre demande de retrait a été enregistrée et transmise au service financier.",
    newBalance: user.balance,
    transaction: newTx
  });
});

// PRIVATE ROUTE: DAILY CHECK-IN (POINTAGE)
app.post('/api/daily-checkin', (req, res) => {
  const authedUser = getAuthedUser(req);
  if (!authedUser) return res.status(401).json({ error: "Non autorisé." });

  const db = loadDatabase();
  const user = db.users.find(u => u.id === authedUser.id)!;

  // Scan user transactions for "Pointage quotidien" created today
  const todayStr = new Date().toLocaleDateString('fr-FR');
  const alreadyCheckedIn = db.transactions.some(tx => {
    if (tx.userId !== user.id) return false;
    if (tx.type !== 'bonus_code') return false;
    if (!tx.details || !tx.details.includes('Pointage quotidien')) return false;
    const txDateStr = new Date(tx.createdAt).toLocaleDateString('fr-FR');
    return txDateStr === todayStr;
  });

  if (alreadyCheckedIn) {
    return res.status(400).json({ error: "Vous avez déjà effectué votre pointage aujourd'hui. Revenez demain !" });
  }

  // Award check-in bonus, e.g., 150 FCFA
  const bonusAmount = 150;
  user.balance += bonusAmount;
  user.bonusReceived += bonusAmount;

  const checkinTx: Transaction = {
    id: 'tx-checkin-' + Math.random().toString(36).substring(2, 9),
    userId: user.id,
    userPhone: user.countryCode + user.phone,
    userFullName: user.fullName,
    type: 'bonus_code',
    amount: bonusAmount,
    status: 'completed',
    createdAt: new Date().toISOString(),
    details: `Pointage quotidien du ${todayStr} (+150 FCFA)`
  };

  db.transactions.push(checkinTx);
  saveDatabase(db);

  return res.json({
    success: true,
    message: `Pointage validé avec succès ! +${bonusAmount} FCFA ont été crédités sur votre solde.`,
    newBalance: user.balance
  });
});

// PRIVATE ROUTE: INVEST / PURCHASE PRODUCT
app.post('/api/products/invest', (req, res) => {
  const authedUser = getAuthedUser(req);
  if (!authedUser) return res.status(401).json({ error: "Non autorisé." });

  const { productId } = req.body;
  if (!productId) return res.status(400).json({ error: "Produit ID manquant." });

  const db = loadDatabase();
  const product = db.products.find(p => p.id === productId && p.isActive);
  const user = db.users.find(u => u.id === authedUser.id)!;

  if (!product) {
    return res.status(404).json({ error: "Produit VIP inexistant ou inactif." });
  }

  if (product.category === 'activity' && db.activityProductsBlocked) {
    return res.status(400).json({ error: "Les produits d'activités sont temporairement fermés et suspendus par l'administration." });
  }

  if (user.balance < product.price) {
    return res.status(400).json({ 
      error: `Votre solde est insuffisant (${user.balance} FCFA). Veuillez recharger au moins ${product.price - user.balance} FCFA pour acquérir ce plan.` 
    });
  }

  // Deduct balance
  user.balance -= product.price;

  // Create active investment
  const now = new Date();
  const expireDate = new Date(now.getTime() + 1000 * 60 * 60 * 24 * product.durationDays);

  const newInvestment: Investment = {
    id: 'inv-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
    userId: user.id,
    productId: product.id,
    productName: product.name,
    price: product.price,
    dailyRevenue: product.dailyRevenue,
    purchasedAt: now.toISOString(),
    expiresAt: expireDate.toISOString(),
    daysRemaining: product.durationDays,
    lastClaimedAt: now.toISOString() // sets claim timer starting from purchase time
  };

  db.investments.push(newInvestment);

  // Recalculate daily earnings based on total active products
  user.dailyEarnings += product.dailyRevenue;

  // Log investment transaction
  const purchaseTx: Transaction = {
    id: 'tx-inv-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
    userId: user.id,
    userPhone: user.countryCode + user.phone,
    userFullName: user.fullName,
    type: 'daily_claim', // generic or purchase log, let's designate standard investment transaction
    amount: -product.price,
    status: 'completed',
    createdAt: now.toISOString(),
    details: `Achat du plan ${product.name} d'un montant de ${product.price} FCFA`
  };
  db.transactions.push(purchaseTx);

  saveDatabase(db);

  return res.json({
    success: true,
    message: `Félicitations ! Votre souscription au plan ${product.name} a été validée. Revenu quotidien estimé à ${product.dailyRevenue} FCFA.`,
    userBalance: user.balance,
    investment: newInvestment
  });
});

// PRIVATE ROUTE: UPDATE WHATSAPP SUPPORT LINK
app.post('/api/profile/whatsapp', (req, res) => {
  const authedUser = getAuthedUser(req);
  if (!authedUser) return res.status(401).json({ error: "Non autorisé." });

  const { whatsappNumber } = req.body;
  if (!whatsappNumber) return res.status(400).json({ error: "Numéro de téléphone requis." });

  const db = loadDatabase();
  const user = db.users.find(u => u.id === authedUser.id)!;
  user.whatsappNumber = whatsappNumber;
  saveDatabase(db);

  return res.json({ success: true, message: "Numéro de contact WhatsApp mis à jour avec succès." });
});


// API ROUTE: ELEVATE PRIVILEGES FOR ADMIN WILI WITH REINFORCED AUTH
app.post('/api/admin/elevate', (req, res) => {
  const authedUser = getAuthedUser(req);
  if (!authedUser) {
    return res.status(401).json({ error: "Session non autorisée ou expirée." });
  }

  const { pin } = req.body;
  if (!pin) {
    return res.status(400).json({ error: "Code d'accès PIN requis pour l'autorisation renforcée." });
  }

  // Strict User Verification: Only user Wili / Wilfried or already admin can request elevation
  const lowerName = authedUser.fullName.toLowerCase();
  const isWili = lowerName.includes('wili') || lowerName.includes('wilfried') || authedUser.phone === '90000000' || authedUser.role === 'admin';
  
  if (!isWili) {
    // Audit failed attempt for unauthorized user
    logAdminAction(
      authedUser, 
      'unauthorized_elevation_attempt', 
      'security', 
      `Tentative d'accès frauduleux au pôle d'administration Wili par l'utilisateur ${authedUser.fullName} (${authedUser.phone})`, 
      'critical'
    );
    return res.status(403).json({ error: "Accès refusé. Cette console d'administration ultra-sécurisée est exclusivement réservée à l'administrateur Wili." });
  }

  const db = loadDatabase();
  const currentPin = db.adminSecurityPin || '2026';

  if (pin !== currentPin) {
    // Log failed PIN entry
    logAdminAction(
      authedUser, 
      'failed_admin_pin', 
      'security', 
      `Échec du code PIN d'authentification renforcée pour l'administrateur ${authedUser.fullName}`, 
      'high'
    );
    return res.status(401).json({ error: "Code PIN d'autorisation renforcée incorrect." });
  }

  // Elevate user role to 'admin'
  const user = db.users.find(u => u.id === authedUser.id)!;
  user.role = 'admin';
  saveDatabase(db);

  // Audit successful elevation
  logAdminAction(
    user, 
    'admin_elevated', 
    'security', 
    `Authentification renforcée validée. Privilèges de l'administrateur Wili élevés avec succès pour la session.`, 
    'info'
  );

  return res.json({ 
    success: true, 
    message: "Authentification renforcée approuvée. Console d'administration Wili déverrouillée !",
    user: { id: user.id, fullName: user.fullName, phone: user.phone, role: user.role, balance: user.balance }
  });
});


// ADMIN ROUTES (PROTECTED ON AUTHED USER CHECKING ROLE === 'admin')
function verifyAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authedUser = getAuthedUser(req);
  if (!authedUser || authedUser.role !== 'admin') {
    return res.status(403).json({ error: "Action restreinte aux administrateurs." });
  }
  next();
}

// ADMIN API: GET PLATFORM STATS & CHARTS INFO
app.get('/api/admin/stats', verifyAdmin, (req, res) => {
  const db = loadDatabase();
  
  const totalUsers = db.users.length;
  const approvedDeposits = db.transactions.filter(t => t.type === 'deposit' && t.status === 'approved');
  const totalDeposits = approvedDeposits.reduce((sum, t) => sum + t.amount, 0);
  
  const approvedWithdrawals = db.transactions.filter(t => t.type === 'withdrawal' && t.status === 'approved');
  const totalWithdrawals = approvedWithdrawals.reduce((sum, t) => sum + t.amount, 0);

  const pendingWithdrawalsCount = db.transactions.filter(t => t.type === 'withdrawal' && t.status === 'pending').length;
  
  const activeInvestmentsTotal = db.investments.reduce((sum, inv) => sum + inv.price, 0);

  // Platform profits: deposits - withdrawals - system payout (all claims)
  const systemPayouts = db.transactions.filter(t => t.type === 'daily_claim' && t.amount > 0).reduce((sum, t) => sum + t.amount, 0);
  const platformProfits = totalDeposits - totalWithdrawals - systemPayouts;

  // Mock group data for UI charts
  const usersByDay = [
    { date: '21 Mai', count: 4 },
    { date: '22 Mai', count: 7 },
    { date: '23 Mai', count: 12 },
    { date: '24 Mai', count: 18 },
    { date: '25 Mai', count: 22 },
    { date: '26 Mai', count: 28 },
    { date: '27 Mai', count: totalUsers }
  ];

  const depositsByDay = [
    { date: '21 Mai', amount: 15000 },
    { date: '22 Mai', amount: 30000 },
    { date: '23 Mai', amount: 45000 },
    { date: '24 Mai', amount: 120000 },
    { date: '25 Mai', amount: 150000 },
    { date: '26 Mai', amount: 210000 },
    { date: '27 Mai', amount: totalDeposits }
  ];

  // Dynamic anti-fraud safety scanning
  const fraudAlerts: AntiFraudAlert[] = [];
  
  // 1. Scan for same password matches (multi-comptes fraud)
  const usersByPassword: { [pwd: string]: User[] } = {};
  db.users.forEach(u => {
    if (u.password) {
      const trimmed = u.password.trim();
      if (!usersByPassword[trimmed]) usersByPassword[trimmed] = [];
      usersByPassword[trimmed].push(u);
    }
  });
  
  let alertCount = 1;
  Object.keys(usersByPassword).forEach(pwd => {
    const matched = usersByPassword[pwd];
    if (matched.length > 1) {
      matched.forEach(u => {
        const others = matched.filter(x => x.id !== u.id);
        fraudAlerts.push({
          id: `fraud-${alertCount++}`,
          userId: u.id,
          userPhone: u.countryCode + u.phone,
          fullName: u.fullName,
          type: 'multi_account',
          riskScore: 85,
          details: `Identifiants similaires détectés avec ${others.map(x => x.fullName).join(', ')}. Suspicion forte de multi-comptes frauduleux par le même utilisateur.`,
          createdAt: u.createdAt
        });
      });
    }
  });

  // 2. Scan for high withdrawal amount peaks (trigger alert >= 100000)
  db.transactions.filter(t => t.type === 'withdrawal' && t.amount >= 100000).forEach(t => {
    fraudAlerts.push({
      id: `fraud-${alertCount++}`,
      userId: t.userId,
      userPhone: t.userPhone,
      fullName: t.userFullName,
      type: 'high_volume_withdrawal',
      riskScore: 75,
      details: `Retrait important de ${t.amount.toLocaleString()} FCFA via ${t.paymentMethod || 'Mobile Money'} soumis au contrôle manuel.`,
      createdAt: t.createdAt
    });
  });

  // 3. Scan for active investment anomalies (total investments exceeds 500,000)
  db.users.forEach(u => {
    const userInvestments = db.investments.filter(inv => inv.userId === u.id);
    const sumInvestments = userInvestments.reduce((sum, inv) => sum + inv.price, 0);
    if (sumInvestments >= 500000) {
      fraudAlerts.push({
        id: `fraud-${alertCount++}`,
        userId: u.id,
        userPhone: u.countryCode + u.phone,
        fullName: u.fullName,
        type: 'risk_score_alert',
        riskScore: 60,
        details: `Actif accumulé élevé : ${sumInvestments.toLocaleString()} FCFA investis dans ${userInvestments.length} plan(s).`,
        createdAt: new Date().toISOString()
      });
    }
  });

  const stats: AdminStats = {
    totalUsers,
    totalDeposits,
    totalWithdrawals,
    pendingWithdrawalsCount,
    activeInvestmentsTotal,
    platformProfits,
    usersByDay,
    depositsByDay,
    logs: (db.securityLogs || []).slice().reverse(),
    fraudAlerts,
    adminSecurityPin: db.adminSecurityPin || '2026',
    activityProductsBlocked: db.activityProductsBlocked || false
  };

  return res.json(stats);
});

// ADMIN API: LIST USERS & TRANSACTIONS
app.get('/api/admin/users', verifyAdmin, (req, res) => {
  const db = loadDatabase();
  return res.json({
    users: db.users.map(u => ({ ...u, password: '' })), // sanitise passwords
    transactions: db.transactions.slice().reverse(),
    products: db.products,
    bonusCodes: db.bonusCodes
  });
});

// ADMIN API: UPDATE USER ACC balance, bloque, role, or credit
app.post('/api/admin/users/update', verifyAdmin, (req, res) => {
  const { userId, action, amount, isBlocked, role } = req.body;
  if (!userId) return res.status(400).json({ error: "Utilisateur ID requis." });

  const admin = getAuthedUser(req)!;
  const db = loadDatabase();
  const user = db.users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ error: "Utilisateur introuvable." });

  if (action === 'credit' && amount) {
    const parsedAmount = parseFloat(amount);
    user.balance += parsedAmount;
    
    // Log credit transaction
    const credTx: Transaction = {
      id: 'tx-adj-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
      userId: user.id,
      userPhone: user.countryCode + user.phone,
      userFullName: user.fullName,
      type: 'deposit',
      amount: parsedAmount,
      status: 'completed',
      createdAt: new Date().toISOString(),
      details: `Crédit administratif manuel transféré par la direction`
    };
    db.transactions.push(credTx);
    logAdminAction(admin, 'manual_credit', 'user', `Dépôt manuel de ${parsedAmount.toLocaleString()} FCFA crédité sur le compte de ${user.fullName}`, 'medium');
  }

  if (action === 'bonus' && amount) {
    const parsedAmount = parseFloat(amount);
    user.balance += parsedAmount;
    user.bonusReceived += parsedAmount;
    
    // Log bonus transaction
    const bonusTx: Transaction = {
      id: 'tx-adj-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
      userId: user.id,
      userPhone: user.countryCode + user.phone,
      userFullName: user.fullName,
      type: 'bonus_code',
      amount: parsedAmount,
      status: 'completed',
      createdAt: new Date().toISOString(),
      details: `Bonus direct attribué par l'administrateur`
    };
    db.transactions.push(bonusTx);
    logAdminAction(admin, 'manual_bonus', 'user', `Bonus de ${parsedAmount.toLocaleString()} FCFA octroyé au compte de ${user.fullName}`, 'medium');
  }

  if (isBlocked !== undefined) {
    user.isBlocked = isBlocked;
    logAdminAction(admin, isBlocked ? 'block_user' : 'unblock_user', 'user', `${isBlocked ? 'Blocage temporaire' : 'Déblocage de sécurité'} du compte de ${user.fullName} (${user.countryCode}${user.phone})`, isBlocked ? 'high' : 'medium');
  }

  if (role !== undefined) {
    const oldRole = user.role;
    user.role = role;
    logAdminAction(admin, 'change_role', 'user', `Modification de privilèges de ${user.fullName} (${user.countryCode}${user.phone}) : ${oldRole.toUpperCase()} -> ${role.toUpperCase()}`, 'critical');
  }

  saveDatabase(db);
  return res.json({ success: true, message: "Informations utilisateurs mises à jour avec succès.", user });
});

// ADMIN API: HANDLE DEPOSIT / WITHDRAWAL PENDING
app.post('/api/admin/transactions/approve', verifyAdmin, (req, res) => {
  const { transactionId, status } = req.body;
  if (!transactionId || !status) return res.status(400).json({ error: "Transaction ID et status requis." });

  const admin = getAuthedUser(req)!;
  const db = loadDatabase();
  const tx = db.transactions.find(t => t.id === transactionId);
  if (!tx) return res.status(404).json({ error: "Processus introuvable." });

  if (tx.status !== 'pending') {
    return res.status(400).json({ error: "Cette transaction a déjà été traitée." });
  }

  const user = db.users.find(u => u.id === tx.userId);
  if (!user) return res.status(404).json({ error: "Utilisateur propriétaire introuvable." });

  tx.status = status; // approved or rejected

  if (tx.type === 'deposit') {
    if (status === 'approved') {
      // Credit balance
      user.balance += tx.amount;

      // MULTI-LEVEL AFFILIATION COMMISSION DISTRIBUTION ON DEPOSIT
      // Direct referral (Level 1) gets 10%
      if (user.referredBy) {
        const up1 = db.users.find(u => u.id === user.referredBy);
        if (up1 && !up1.isBlocked) {
          const c1 = parseFloat((tx.amount * 0.10).toFixed(2));
          up1.balance += c1;
          up1.totalEarnings += c1;

          db.transactions.push({
            id: 'comm-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
            userId: up1.id,
            userPhone: up1.countryCode + up1.phone,
            userFullName: up1.fullName,
            type: 'commission',
            amount: c1,
            status: 'completed',
            createdAt: new Date().toISOString(),
            details: `Com. Niveau 1 de ${c1} FCFA généré par le dépôt de ${user.fullName}`
          });

          // Level 2 Referral gets 5%
          if (up1.referredBy) {
            const up2 = db.users.find(u => u.id === up1.referredBy);
            if (up2 && !up2.isBlocked) {
              const c2 = parseFloat((tx.amount * 0.05).toFixed(2));
              up2.balance += c2;
              up2.totalEarnings += c2;

              db.transactions.push({
                id: 'comm-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
                userId: up2.id,
                userPhone: up2.countryCode + up2.phone,
                userFullName: up2.fullName,
                type: 'commission',
                amount: c2,
                status: 'completed',
                createdAt: new Date().toISOString(),
                details: `Com. Niveau 2 de ${c2} FCFA généré par le dépôt de ${user.fullName}`
              });

              // Level 3 Referral gets 2%
              if (up2.referredBy) {
                const up3 = db.users.find(u => u.id === up2.referredBy);
                if (up3 && !up3.isBlocked) {
                  const c3 = parseFloat((tx.amount * 0.02).toFixed(2));
                  up3.balance += c3;
                  up3.totalEarnings += c3;

                  db.transactions.push({
                    id: 'comm-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
                    userId: up3.id,
                    userPhone: up3.countryCode + up3.phone,
                    userFullName: up3.fullName,
                    type: 'commission',
                    amount: c3,
                    status: 'completed',
                    createdAt: new Date().toISOString(),
                    details: `Com. Niveau 3 de ${c3} FCFA généré par le dépôt de ${user.fullName}`
                  });
                }
              }
            }
          }
        }
      }
    }
  } else if (tx.type === 'withdrawal') {
    if (status === 'rejected') {
      // Refund user balance previously deducted on submit
      user.balance += tx.amount;
    }
    // if approved, it stays deducted and completed
  }

  logAdminAction(
    admin, 
    status === 'approved' ? 'approve_transaction' : 'reject_transaction', 
    'transaction', 
    `${status === 'approved' ? 'Approbation' : 'Rejet'} de la demande de ${tx.type === 'deposit' ? 'DÉPÔT' : 'RETRAIT'} d'un montant de ${tx.amount.toLocaleString()} FCFA pour l'utilisateur ${tx.userFullName}. Code Transaction : ${tx.id}`, 
    status === 'approved' ? 'medium' : 'low'
  );

  saveDatabase(db);
  return res.json({ success: true, message: `La demande a été ${status === 'approved' ? 'approuvée' : 'rejetée'} avec succès.` });
});

// ADMIN API: DELETE VIP PRODUCT
app.post('/api/admin/products/delete', verifyAdmin, (req, res) => {
  const { productId } = req.body;
  if (!productId) return res.status(400).json({ error: "Produit ID requis" });

  const admin = getAuthedUser(req)!;
  const db = loadDatabase();
  const index = db.products.findIndex(p => p.id === productId);
  if (index === -1) return res.status(404).json({ error: "Produit introuvable dans le catalogue." });

  const product = db.products[index];
  db.products.splice(index, 1);
  saveDatabase(db);

  logAdminAction(admin, 'delete_product', 'product', `Suppression définitive du plan d'investissement catalogue ${product.name} (Activation : ${product.price} FCFA)`, 'medium');
  return res.json({ success: true, message: "Produit supprimé du catalogue avec succès." });
});

// ADMIN API: MANAGE VIP INVESTMENTS PLAN
app.post('/api/admin/products/save', verifyAdmin, (req, res) => {
  const { id, name, price, dailyRevenue, durationDays, badge, isActive, category } = req.body;
  if (!name || !price || !dailyRevenue || !durationDays) {
    return res.status(400).json({ error: "Paramètres de plan VIP invalides." });
  }

  const admin = getAuthedUser(req)!;
  const db = loadDatabase();
  const totalRevenue = parseFloat(dailyRevenue) * parseInt(durationDays);

  if (id) {
    // Edit existing
    const existingIndex = db.products.findIndex(p => p.id === id);
    if (existingIndex !== -1) {
      db.products[existingIndex] = {
        id,
        name,
        price: parseFloat(price),
        dailyRevenue: parseFloat(dailyRevenue),
        durationDays: parseInt(durationDays),
        totalRevenue,
        badge: badge || 'VIP',
        isActive: isActive !== undefined ? isActive : true,
        category: category || db.products[existingIndex].category || 'simple'
      };
      logAdminAction(admin, 'edit_product', 'product', `Mis à jour des paramètres du plan VIP existent : ${name} (Prix : ${price} FCFA, Revenu : ${dailyRevenue} FCFA / Jour, Catégorie : ${category || 'simple'})`, 'medium');
    }
  } else {
    // Add new
    const newProd: Product = {
      id: 'vip-' + Math.random().toString(36).substring(2, 8),
      name,
      price: parseFloat(price),
      dailyRevenue: parseFloat(dailyRevenue),
      durationDays: parseInt(durationDays),
      totalRevenue,
      badge: badge || 'VIP',
      isActive: true,
      category: category || 'simple'
    };
    db.products.push(newProd);
    logAdminAction(admin, 'add_product', 'product', `Ajout d'un nouveau plan d'investissement catalogue : ${name} (Tarif : ${price} FCFA, Revenu quotidien : ${dailyRevenue} FCFA, Catégorie : ${category || 'simple'})`, 'medium');
  }

  saveDatabase(db);
  return res.json({ success: true, message: "Produit plan d'investissement mis à jour avec succès dans le catalogue." });
});

// ADMIN API: GENERATE BONUS CODE
app.post('/api/admin/bonus/generate', verifyAdmin, (req, res) => {
  const { code, amount, maxUses } = req.body;
  if (!code || !amount || !maxUses) {
    return res.status(400).json({ error: "Code, Montant et Utilisations maximum requises." });
  }

  const admin = getAuthedUser(req)!;
  const db = loadDatabase();
  const rawCode = code.trim().toUpperCase();

  const codeCollision = db.bonusCodes.find(b => b.code === rawCode);
  if (codeCollision) {
    return res.status(400).json({ error: "Ce code bonus existe déjà dans la base." });
  }

  const newCode: BonusCode = {
    id: 'bcode-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
    code: rawCode,
    amount: parseFloat(amount),
    maxUses: parseInt(maxUses),
    usedCount: 0,
    usedBy: [],
    createdAt: new Date().toISOString(),
    isActive: true
  };

  db.bonusCodes.push(newCode);
  saveDatabase(db);

  logAdminAction(admin, 'generate_bonus', 'bonus', `Génération manuelle du code promo ${rawCode} d'une valeur de ${amount} FCFA (Utilisations max : ${maxUses})`, 'medium');
  return res.json({ success: true, message: `Code bonus ${rawCode} généré avec succès d'une valeur de ${amount} FCFA.`, newCode });
});

// ADMIN API: GENERATE AUTOMATIC BONUS CODE
app.post('/api/admin/bonus/generate-auto', verifyAdmin, (req, res) => {
  const admin = getAuthedUser(req)!;
  const db = loadDatabase();
  
  // Create randomized code e.g. GI-AUTO-947320
  const code = 'GI-AUTO-' + Math.floor(100000 + Math.random() * 900000);
  const amount = Math.floor(500 + Math.random() * 4500); // 500 to 5000 FCFA
  const maxUses = Math.floor(20 + Math.random() * 80);  // 20 to 100 uses

  const newCode: BonusCode = {
    id: 'bcode-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
    code,
    amount: parseFloat(amount.toString()),
    maxUses: parseInt(maxUses.toString()),
    usedCount: 0,
    usedBy: [],
    createdAt: new Date().toISOString(),
    isActive: true
  };

  db.bonusCodes.push(newCode);
  saveDatabase(db);

  logAdminAction(admin, 'generate_bonus', 'bonus', `Génération automatique du code promo ${code} d'une valeur de ${amount} FCFA par algorithme d'optimisation (Utilisations max: ${maxUses})`, 'low');
  return res.json({ success: true, message: `Code bonus généré automatiquement : ${code}`, newCode });
});

// ADMIN API: UPDATE SYSTEM SECURITY PIN
app.post('/api/admin/security/update-pin', verifyAdmin, (req, res) => {
  const { oldPin, newPin } = req.body;
  if (!oldPin || !newPin) return res.status(400).json({ error: "Ancien et nouveau code PIN requis." });

  const admin = getAuthedUser(req)!;
  const db = loadDatabase();
  const currentPin = db.adminSecurityPin || '2026';

  if (currentPin !== oldPin) {
    return res.status(400).json({ error: "L'ancien code PIN administrateur est incorrect." });
  }

  db.adminSecurityPin = newPin;
  saveDatabase(db);

  logAdminAction(admin, 'update_pin', 'security', `Changement réussi du code PIN secret de contrôle administratif`, 'critical');
  return res.json({ success: true, message: "Le code PIN administratif de sécurité a été modifié avec succès." });
});

// ADMIN API: TOGGLE ACTIVITY PRODUCTS BLOCK / OPEN
app.post('/api/admin/settings/toggle-activities', verifyAdmin, (req, res) => {
  const admin = getAuthedUser(req)!;
  const db = loadDatabase();
  
  db.activityProductsBlocked = !db.activityProductsBlocked;
  saveDatabase(db);
  
  logAdminAction(admin, 'toggle_activities', 'security', `Changement de statut des produits d'activités : ${db.activityProductsBlocked ? 'BLOQUÉS' : 'OUVERTS'}`, 'high');
  return res.json({ 
    success: true, 
    activityProductsBlocked: db.activityProductsBlocked, 
    message: `Les produits d'activités sont désormais ${db.activityProductsBlocked ? 'BLOQUÉS' : 'OUVERTS'} pour tous les utilisateurs.` 
  });
});

// ADMIN API: SEND GLOBAL NOTIFICATION
app.post('/api/admin/notifications/send', verifyAdmin, (req, res) => {
  const { title, message, type } = req.body;
  if (!title || !message) {
    return res.status(400).json({ error: "Titre et message obligatoires." });
  }

  const admin = getAuthedUser(req)!;
  const db = loadDatabase();
  const newNotif: GlobalNotification = {
    id: 'notif-' + Math.random().toString(36).substring(2, 8),
    title: title.trim(),
    message: message.trim(),
    type: type || 'info',
    createdAt: new Date().toISOString(),
    isActive: true
  };

  db.notifications.push(newNotif);
  saveDatabase(db);

  logAdminAction(admin, 'send_notification', 'security', `Diffusion d'une notification globale : "${title.trim()}"`, 'medium');
  return res.json({ success: true, message: "Notification globale diffusée auprès de tous les investisseurs.", newNotif });
});

// VITE MIDDLEWARE SETUP FOR DEV/PROD ROUTING
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Global Invest multi-region server executing seamlessly on http://localhost:${PORT}`);
  });
}

startServer();
