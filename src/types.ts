/**
 * Shared Type Definitions for Global Invest
 */

export interface User {
  id: string;
  fullName: string;
  phone: string;
  countryCode: string;
  password?: string;
  referralCode: string;
  referredBy?: string;
  balance: number;
  bonusReceived: number;
  dailyEarnings: number;
  totalEarnings: number;
  referralsCount: number;
  role: 'user' | 'admin';
  isBlocked: boolean;
  createdAt: string;
  whatsappNumber?: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  dailyRevenue: number;
  durationDays: number;
  totalRevenue: number;
  badge: string;
  isActive: boolean;
  category?: 'simple' | 'activity';
}

export interface Investment {
  id: string;
  userId: string;
  productId: string;
  productName: string;
  price: number;
  dailyRevenue: number;
  purchasedAt: string;
  expiresAt: string;
  daysRemaining: number;
  lastClaimedAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  userPhone: string;
  userFullName: string;
  type: 'deposit' | 'withdrawal' | 'bonus_code' | 'commission' | 'daily_claim';
  amount: number;
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  paymentMethod?: string;
  txHash?: string;
  createdAt: string;
  details?: string;
}

export interface ReferralNode {
  userId: string;
  fullName: string;
  phone: string;
  level: number; // 1, 2, or 3
  createdAt: string;
  activeInvestmentsCount: number;
}

export interface BonusCode {
  id: string;
  code: string;
  amount: number;
  maxUses: number;
  usedCount: number;
  usedBy: string[]; // list of userIds
  createdAt: string;
  isActive: boolean;
}

export interface GlobalNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'promo' | 'warning';
  createdAt: string;
  isActive: boolean;
}

export interface DashboardData {
  user: User;
  investments: Investment[];
  transactions: Transaction[];
  products: Product[];
  notifications: GlobalNotification[];
  referrals: {
    level1: ReferralNode[];
    level2: ReferralNode[];
    level3: ReferralNode[];
    totalEarnings: number;
  };
  activityProductsBlocked?: boolean;
}

export interface SecurityLog {
  id: string;
  adminId: string;
  adminName: string;
  action: string;
  category: 'auth' | 'transaction' | 'product' | 'bonus' | 'user' | 'security' | 'database';
  createdAt: string;
  details: string;
  severity: 'info' | 'low' | 'medium' | 'high' | 'critical';
}

export interface AntiFraudAlert {
  id: string;
  userId: string;
  userPhone: string;
  fullName: string;
  type: 'multi_account' | 'high_volume_withdrawal' | 'suspicious_activity' | 'risk_score_alert';
  riskScore: number; // 0 to 100
  details: string;
  createdAt: string;
}

export interface AdminStats {
  totalUsers: number;
  totalDeposits: number;
  totalWithdrawals: number;
  pendingWithdrawalsCount: number;
  activeInvestmentsTotal: number;
  platformProfits: number; // imaginary or calculated
  usersByDay: { date: string; count: number }[];
  depositsByDay: { date: string; amount: number }[];
  logs: SecurityLog[];
  fraudAlerts: AntiFraudAlert[];
  adminSecurityPin: string;
  activityProductsBlocked?: boolean;
}
