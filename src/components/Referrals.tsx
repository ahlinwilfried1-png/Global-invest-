import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Users, Award, Link, Copy, Check, ChevronRight, UserCheck, ChevronDown, AwardIcon, TrendingUp, CircleDot } from 'lucide-react';
import { User, ReferralNode, Transaction } from '../types';

interface ReferralsProps {
  user: User;
  referrals: {
    level1: ReferralNode[];
    level2: ReferralNode[];
    level3: ReferralNode[];
    totalEarnings: number;
  };
  transactions: Transaction[];
}

export default function Referrals({ user, referrals, transactions }: ReferralsProps) {
  const [activeLevel, setActiveLevel] = useState<1 | 2 | 3>(1);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCodeCode, setCopiedCodeCode] = useState(false);

  // Derive MLM totals
  const totalReferralsCount = referrals.level1.length + referrals.level2.length + referrals.level3.length;
  
  // Custom server base location to construct an absolute invite link
  const inviteUrl = `${window.location.origin}?ref=${user.referralCode}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(inviteUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(user.referralCode);
    setCopiedCodeCode(true);
    setTimeout(() => setCopiedCodeCode(false), 2000);
  };

  // Filter commissions transaction log entries specifically
  const commissionLogs = transactions.filter(t => t.type === 'commission');

  const getLevelNodes = () => {
    if (activeLevel === 1) return referrals.level1;
    if (activeLevel === 2) return referrals.level2;
    return referrals.level3;
  };

  // Mask middle digits of phone number for high-fidelity cybersecurity rules
  const maskPhone = (phoneStr: string) => {
    if (!phoneStr) return 'Inconnu';
    const clean = phoneStr.trim();
    if (clean.length < 7) return clean;
    // Keep first 4 and last 3, place asterisks in-between
    return `${clean.substring(0, 4)} •••• ${clean.substring(clean.length - 3)}`;
  };

  return (
    <div className="space-y-6 text-neutral-800 pb-20" id="referrals-tab-view">
      
      {/* Overview stats layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Total stats */}
        <div className="glass-panel p-6 rounded-3xl relative overflow-hidden flex flex-col justify-between shadow-md" id="mlm-total-comms">
          <div className="absolute top-3 right-3 bg-orange-500/10 border border-orange-500/20 h-10 w-10 flex items-center justify-center rounded-2xl">
            <Award className="h-5 w-5 text-orange-600" />
          </div>
          <p className="text-xs font-mono uppercase tracking-widest text-neutral-500">Total Commissions d’Équipe</p>
          <div className="my-3 flex items-baseline space-x-2">
            <span className="font-display text-3xl font-extrabold tracking-tight text-neutral-900">
              {referrals.totalEarnings.toLocaleString()}
            </span>
            <span className="text-xs font-mono text-orange-600 font-bold">FCFA</span>
          </div>
          <p className="text-[10px] text-neutral-500 font-mono">Commissions versées automatiquement sur votre solde principal</p>
        </div>

        {/* Total affiliates */}
        <div className="glass-panel p-6 rounded-3xl flex flex-col justify-between shadow-md" id="mlm-total-team">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-neutral-50 border border-orange-500/10 p-2 rounded-xl text-center">
              <span className="text-[9px] font-mono text-neutral-500 block uppercase">Niveau 1</span>
              <span className="text-sm font-bold font-mono text-orange-600">{referrals.level1.length} memb.</span>
            </div>
            <div className="bg-neutral-50 border border-orange-500/10 p-2 rounded-xl text-center">
              <span className="text-[9px] font-mono text-neutral-500 block uppercase">Niveau 2</span>
              <span className="text-sm font-bold font-mono text-orange-600">{referrals.level2.length} memb.</span>
            </div>
            <div className="bg-neutral-50 border border-orange-500/10 p-2 rounded-xl text-center">
              <span className="text-[9px] font-mono text-neutral-500 block uppercase">Niveau 3</span>
              <span className="text-sm font-bold font-mono text-orange-600">{referrals.level3.length} memb.</span>
            </div>
          </div>

          <div className="border-t border-orange-500/5 pt-3.5 mt-4 flex justify-between items-center text-xs text-neutral-500">
            <span>Réseau global d'affiliés</span>
            <span className="font-mono font-bold text-orange-600 uppercase bg-orange-500/10 px-2.5 py-0.5 rounded-full border border-orange-500/20">
              {totalReferralsCount} Filleuls
            </span>
          </div>
        </div>
      </div>

      {/* Sharing invitation toolbox card */}
      <div className="glass-panel p-6 rounded-3xl space-y-4 shadow-md" id="mlm-sharing-toolbox">
        <h3 className="font-display font-bold text-base text-neutral-900">Vos Outillages de Recrutement VIP</h3>

        <div className="space-y-3">
          {/* Box 1: Referral identifier code */}
          <div className="flex flex-col sm:flex-row items-center gap-3 bg-neutral-50 border border-orange-500/10 p-3 rounded-2xl justify-between shadow-sm">
            <div className="space-y-0.5 text-center sm:text-left">
              <span className="text-[10px] font-mono text-neutral-500 uppercase">Votre code d’invitation</span>
              <p className="font-display font-bold text-sm text-neutral-900">{user.referralCode}</p>
            </div>
            <button
              id="ref-copy-code-btn"
              onClick={handleCopyCode}
              className="px-4 py-2 bg-white border border-orange-500/15 hover:border-orange-500/30 text-neutral-800 rounded-xl text-xs font-mono font-bold transition-all flex items-center space-x-1.5 cursor-pointer"
            >
              {copiedCodeCode ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="text-emerald-600 font-bold">Copié !</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copier le Code</span>
                </>
              )}
            </button>
          </div>

          {/* Box 2: Invitation Link URL builder */}
          <div className="flex flex-col sm:flex-row items-center gap-3 bg-neutral-50 border border-orange-500/10 p-3 rounded-2xl justify-between shadow-sm">
            <div className="space-y-0.5 text-center sm:text-left truncate max-w-xs">
              <span className="text-[10px] font-mono text-neutral-500 uppercase">Votre lien d’affiliation personnalisé</span>
              <p className="text-xs text-orange-600 font-mono truncate">{inviteUrl}</p>
            </div>
            <button
              id="ref-copy-link-btn"
              onClick={handleCopyLink}
              className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-mono font-bold transition-all flex items-center space-x-1.5 cursor-pointer uppercase shadow-md shadow-orange-500/15"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-100" />
                  <span>Lien Copié !</span>
                </>
              ) : (
                <>
                  <Link className="h-3.5 w-3.5" />
                  <span>Copier mon lien</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Affiliates multi-tabs and active listing nodes */}
      <div className="space-y-4" id="mlm-affiliates-list-container">
        <div className="flex justify-between items-center">
          <h3 className="font-display font-medium text-xs text-neutral-500 tracking-wider uppercase">
            Liste de vos affiliés ({getLevelNodes().length})
          </h3>

          {/* Tab Selector Buttons */}
          <div className="flex space-x-1 border border-orange-500/10 rounded-xl p-1 bg-neutral-100 select-none">
            {[1, 2, 3].map((level) => (
              <button
                key={level}
                id={`btn-ref-level-${level}`}
                onClick={() => setActiveLevel(level as 1 | 2 | 3)}
                className={`px-3 py-1 rounded-lg text-[11px] font-mono font-bold transition-all cursor-pointer ${
                  activeLevel === level 
                    ? 'bg-orange-500 text-white font-bold shadow-sm' 
                    : 'text-neutral-500 hover:text-neutral-800 hover:bg-orange-500/5'
                }`}
              >
                Niveau {level}
              </button>
            ))}
          </div>
        </div>

        {/* Listing of level node users */}
        {getLevelNodes().length === 0 ? (
          <div className="glass-panel p-8 text-center text-neutral-500 text-xs rounded-2xl font-mono shadow-sm">
            Aucun affilié enregistré au Niveau {activeLevel} pour l'instant. Partagez votre lien pour inviter !
          </div>
        ) : (
          <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1" id="referrals-nodes-scroll">
            {getLevelNodes().map((node) => (
              <div 
                key={node.userId} 
                className="p-3 bg-white border border-orange-500/10 rounded-xl flex justify-between items-center text-xs shadow-sm"
                id={`affiliate-node-${node.userId}`}
              >
                <div className="flex items-center space-x-3">
                  <div className="bg-orange-500/10 border border-orange-500/20 p-2 rounded-lg text-orange-600">
                    <UserCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-neutral-900">{node.fullName}</h4>
                    <p className="text-[10px] text-neutral-400 font-mono mt-0.5">{maskPhone(node.phone)}</p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-neutral-400 font-mono block">Inscrit le : {new Date(node.createdAt).toLocaleDateString('fr-FR')}</span>
                  <span className="inline-block mt-0.5 px-2 py-0.5 bg-orange-500/10 text-orange-600 rounded text-[9px] font-mono font-bold border border-orange-500/15">
                    {node.activeInvestmentsCount} Plan(s) VIP actif
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* MLM commission logs list */}
      <div className="space-y-3" id="mlm-commissions-history-block">
        <h3 className="font-display font-medium text-xs text-neutral-500 tracking-wider uppercase">
          Historique des commissions d’équipe ({commissionLogs.length})
        </h3>

        {commissionLogs.length === 0 ? (
          <div className="glass-panel p-6 text-center text-neutral-500 text-xs rounded-2xl font-mono shadow-sm">
            Aucune commission versée pour le moment. Encouragez vos membres de Niveau 1, 2 et 3 à activer des plans pour toucher des revenus instantanés !
          </div>
        ) : (
          <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1" id="commissions-history-scroll">
            {commissionLogs.map((log) => (
              <div 
                key={log.id} 
                className="p-3 bg-white border border-orange-500/10 rounded-xl text-xs flex justify-between items-center shadow-sm"
                id={`comm-log-node-${log.id}`}
              >
                <div className="space-y-1">
                  <p className="font-bold text-emerald-600 uppercase text-[10px] tracking-wider font-mono flex items-center">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    +{(log.amount).toLocaleString()} FCFA
                  </p>
                  <p className="text-[10px] text-neutral-600">{log.details || 'Versement de parrainage multiniveau'}</p>
                </div>
                <span className="text-[9px] text-neutral-400 font-mono flex-shrink-0 ml-4">
                  {new Date(log.createdAt).toLocaleDateString('fr-FR')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
