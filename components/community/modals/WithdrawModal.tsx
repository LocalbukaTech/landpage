"use client";

import { useState } from "react";
import {
  X,
  Building2,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import { useRequestCreatorPayout, useNigerianBanks } from "@/lib/api/services/community.hooks";
import { communityService } from "@/lib/api/services/community.service";

interface WithdrawModalProps {
  isOpen: boolean;
  onClose: () => void;
  availableBalance: number;
  initialBankAccount?: {
    bankCode: string;
    bankName: string;
    accountNumber: string;
    accountName: string;
  } | null;
  onSuccess: (withdrawnAmount: number) => void;
}

const FALLBACK_BANKS = [
  { code: "057", name: "Zenith Bank PLC", slug: "zenith" },
  { code: "058", name: "Guaranty Trust Bank (GTBank)", slug: "gtb" },
  { code: "044", name: "Access Bank", slug: "access" },
  { code: "011", name: "First Bank of Nigeria", slug: "firstbank" },
  { code: "033", name: "United Bank for Africa (UBA)", slug: "uba" },
  { code: "50211", name: "Kuda Microfinance Bank", slug: "kuda" },
  { code: "50515", name: "Moniepoint MFB", slug: "moniepoint" },
  { code: "999992", name: "OPay (PayCom)", slug: "opay" },
  { code: "999991", name: "PalmPay", slug: "palmpay" },
];

function computeTransferFee(amount: number): number {
  if (amount <= 0) return 0;
  if (amount <= 5000) return 10;
  if (amount <= 50000) return 25;
  return 50;
}

export function WithdrawModal({
  isOpen,
  onClose,
  availableBalance,
  initialBankAccount,
  onSuccess,
}: WithdrawModalProps) {
  const { data: liveBanks } = useNigerianBanks();
  const banks = liveBanks && liveBanks.length > 0 ? liveBanks : FALLBACK_BANKS;

  const [selectedBank, setSelectedBank] = useState(
    initialBankAccount?.bankCode || "057"
  );
  const [accountNumber, setAccountNumber] = useState(
    initialBankAccount?.accountNumber || ""
  );
  const [accountName, setAccountName] = useState(
    initialBankAccount?.accountName || ""
  );
  const [isResolvingAccount, setIsResolvingAccount] = useState(false);
  const [accountVerified, setAccountVerified] = useState(false);
  const [amount, setAmount] = useState<string>("");
  const [txRef, setTxRef] = useState("LBK-PYT-000000");
  const [payoutStatus, setPayoutStatus] = useState<string>("pending");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const payoutMutation = useRequestCreatorPayout();

  const triggerAccountResolve = (nextAcct: string, nextBank: string) => {
    if (nextAcct.length !== 10 || !nextBank) {
      setAccountVerified(false);
      return;
    }
    setIsResolvingAccount(true);
    communityService
      .resolveBankAccount(nextAcct, nextBank)
      .then((res) => {
        if (res?.data?.verified && res.data.accountName) {
          setAccountName(res.data.accountName);
          setAccountVerified(true);
          setError(null);
        } else {
          setAccountVerified(false);
        }
      })
      .catch((err: any) => {
        setAccountVerified(false);
        const msg = err?.response?.data?.message;
        if (msg) setError(msg);
      })
      .finally(() => {
        setIsResolvingAccount(false);
      });
  };

  if (!isOpen) return null;

  const numericAmount = parseFloat(amount.replace(/,/g, "")) || 0;
  const transferFee = computeTransferFee(numericAmount);

  const handleQuickPercent = (pct: number) => {
    const val = Math.floor((availableBalance * pct) / 100);
    setAmount(val.toString());
    setError(null);
  };

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (numericAmount < 2000) {
      setError("Minimum withdrawal amount is ₦2,000.");
      return;
    }

    if (numericAmount > availableBalance) {
      setError("Withdrawal amount cannot exceed your unlocked available balance.");
      return;
    }

    if (accountNumber.trim().length !== 10) {
      setError("Please enter a valid 10-digit Nigerian NUBAN account number.");
      return;
    }

    if (!accountName.trim()) {
      setError("Please enter your bank account holder name.");
      return;
    }

    setIsSubmitting(true);
    const bankLabel =
      banks.find((b) => b.code === selectedBank || b.slug === selectedBank)?.name ||
      selectedBank;

    payoutMutation.mutate(
      {
        amount: numericAmount,
        bankCode: selectedBank,
        bankName: bankLabel,
        accountNumber: accountNumber.trim(),
        accountName: accountName.trim(),
      },
      {
        onSuccess: (res) => {
          setTxRef(res?.data?.reference || `LBK-PYT-${Date.now().toString().slice(-6)}`);
          setPayoutStatus(res?.data?.status || "pending");
          setIsSubmitting(false);
          setIsCompleted(true);
          onSuccess(numericAmount);
        },
        onError: (err: any) => {
          setIsSubmitting(false);
          setError(
            err?.response?.data?.message ||
              err?.message ||
              "Could not submit payout request. Please try again."
          );
        },
      },
    );
  };

  const handleClose = () => {
    setIsCompleted(false);
    setError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-3xl border border-white/10 bg-[#171717] p-6 sm:p-7 shadow-2xl text-white">
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-5 right-5 rounded-full p-2 text-white/50 hover:bg-white/10 hover:text-white transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {!isCompleted ? (
          <form onSubmit={handleWithdraw} className="space-y-5">
            <div>
              <div className="flex items-center gap-2 text-[#f5c94d]">
                <Building2 className="h-5 w-5" />
                <span className="text-xs uppercase tracking-wider font-semibold">
                  LocalBuka Paystack Payouts
                </span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-white mt-1">
                Withdraw to Bank Account
              </h2>
              <p className="text-xs text-white/60 mt-0.5">
                Funds that have cleared the 7-day holding period settle to your verified Nigerian bank account.
              </p>
            </div>

            <div className="flex items-center justify-between rounded-2xl bg-[#222222] border border-white/5 p-4">
              <div>
                <span className="text-xs text-white/50">Unlocked Available Balance</span>
                <p className="text-xl font-bold text-[#f5c94d]">
                  ₦{availableBalance.toLocaleString("en-NG", { minimumFractionDigits: 2 })}
                </p>
              </div>
              <span className="rounded-full bg-[#4ade80]/10 px-3 py-1 text-xs font-semibold text-[#4ade80]">
                Min ₦2,000
              </span>
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-xl bg-red-500/10 border border-red-500/30 px-3.5 py-2.5 text-xs text-red-400">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-medium text-white/80">
                Amount to withdraw (NGN)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-white/50">
                  ₦
                </span>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    setError(null);
                  }}
                  placeholder="2000"
                  className="w-full rounded-2xl bg-[#252525] border border-white/10 pl-10 pr-4 py-3 text-base font-semibold text-white placeholder-white/30 focus:border-[#f5c94d] focus:outline-none transition-colors"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                {[
                  { label: "25%", val: 25 },
                  { label: "50%", val: 50 },
                  { label: "75%", val: 75 },
                  { label: "Max", val: 100 },
                ].map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => handleQuickPercent(chip.val)}
                    className="flex-1 rounded-xl bg-[#222222] hover:bg-[#2c2c2c] border border-white/5 py-1.5 text-xs font-medium text-white/80 hover:text-white transition-all text-center cursor-pointer"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3.5">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-white/80">
                  Select Destination Bank
                </label>
                <select
                  value={selectedBank}
                  onChange={(e) => {
                    const nextBank = e.target.value;
                    setSelectedBank(nextBank);
                    triggerAccountResolve(accountNumber, nextBank);
                  }}
                  className="w-full rounded-2xl bg-[#252525] border border-white/10 px-4 py-3 text-sm font-medium text-white focus:border-[#f5c94d] focus:outline-none"
                >
                  {banks.map((bank) => (
                    <option key={bank.code} value={bank.code} className="bg-[#202020]">
                      {bank.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-white/80">
                  10-Digit NUBAN Account Number
                </label>
                <input
                  type="text"
                  maxLength={10}
                  value={accountNumber}
                  onChange={(e) => {
                    const cleaned = e.target.value.replace(/\D/g, "");
                    setAccountNumber(cleaned);
                    triggerAccountResolve(cleaned, selectedBank);
                  }}
                  placeholder="0123456789"
                  className="w-full rounded-2xl bg-[#252525] border border-white/10 px-4 py-3 text-sm font-semibold tracking-wide text-white focus:border-[#f5c94d] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-white/80 flex items-center justify-between">
                  <span>Account Holder Name</span>
                  {isResolvingAccount && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#f5c94d]">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      <span>Verifying with Paystack...</span>
                    </span>
                  )}
                </label>
                <input
                  type="text"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  placeholder="Account holder name"
                  className="w-full rounded-2xl bg-[#252525] border border-white/10 px-4 py-3 text-sm font-medium text-white placeholder-white/30 focus:border-[#f5c94d] focus:outline-none"
                />
                {accountName.trim() && accountNumber.length === 10 && (
                  <div className="flex items-center gap-1.5 pt-0.5 text-xs text-[#4ade80]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>
                      {accountVerified ? "Verified via Paystack: " : "Ready for payout: "}
                      {accountName.trim()}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-2xl bg-[#202020] border border-white/5 p-3.5 space-y-2 text-xs text-white/70">
              <div className="flex justify-between">
                <span>Paystack NGN Transfer Fee</span>
                <span className="text-white">₦{transferFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-semibold text-white pt-1 border-t border-white/5">
                <span>Net Settlement to Bank</span>
                <span className="text-[#f5c94d]">
                  ₦
                  {Math.max(0, numericAmount - transferFee).toLocaleString("en-NG", {
                    minimumFractionDigits: 2,
                  })}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || isResolvingAccount || numericAmount <= 0}
              className="w-full flex items-center justify-center gap-2 rounded-full bg-[#f5c94d] py-3.5 text-sm font-bold text-black hover:bg-[#eab308] active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Submitting Payout Request...</span>
                </>
              ) : (
                <>
                  <span>Withdraw ₦{numericAmount.toLocaleString("en-NG")}</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        ) : (
          <div className="text-center py-6 space-y-5 animate-in zoom-in-95 duration-200">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#4ade80]/15 text-[#4ade80] ring-8 ring-[#4ade80]/10">
              <CheckCircle2 className="h-10 w-10" />
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl font-bold text-white">
                {payoutStatus === "paid" ? "Withdrawal Disbursed!" : "Withdrawal Queued!"}
              </h3>
              <p className="text-sm text-white/60 max-w-sm mx-auto">
                <span className="font-semibold text-white">
                  ₦{Math.max(0, numericAmount - transferFee).toLocaleString("en-NG", { minimumFractionDigits: 2 })}
                </span>{" "}
                net settlement to {accountName} (
                {banks.find((b) => b.code === selectedBank || b.slug === selectedBank)?.name}).
              </p>
            </div>

            <div className="rounded-2xl bg-[#222222] border border-white/5 p-4 text-xs text-white/70 text-left space-y-2">
              <div className="flex justify-between">
                <span>Payout Reference</span>
                <span className="font-mono text-white">{txRef}</span>
              </div>
              <div className="flex justify-between">
                <span>Status</span>
                <span className="text-[#4ade80] font-medium capitalize">{payoutStatus}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="w-full rounded-full bg-[#f5c94d] py-3 text-sm font-bold text-black hover:bg-[#eab308] active:scale-95 transition-all shadow-md cursor-pointer"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
