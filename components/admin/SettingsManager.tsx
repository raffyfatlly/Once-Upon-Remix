
import React, { useState, useEffect } from 'react';
import { SiteConfig, NextDayPickupConfig, SwaddleDiscountConfig, Product } from '../../types';
import { Upload, Loader2, Database, AlertTriangle, Check, CreditCard, Copy, Globe, MapPin, Calendar, Clock } from 'lucide-react';
import { resetOrderSystem, uploadImage, updateNextDayPickupConfigInDb } from '../../firebase';
import { DEFAULT_NEXT_DAY_PICKUP_CONFIG, getMalaysiaDateStr, isNextDayPickupWindowActive, isSwaddleProductType } from '../../constants';
import { SwaddleDiscountCard } from './SwaddleDiscountCard';

interface SettingsManagerProps {
  siteConfig: SiteConfig;
  onUpdateSiteConfig: (config: SiteConfig) => void;
  installPrompt: any;
  pickupConfig?: NextDayPickupConfig;
  products?: Product[];
  swaddleDiscountConfig?: SwaddleDiscountConfig;
}

export const SettingsManager: React.FC<SettingsManagerProps> = ({ siteConfig, onUpdateSiteConfig, installPrompt, pickupConfig, products, swaddleDiscountConfig }) => {
  const referenceSwaddlePrice = products?.find(p => isSwaddleProductType(p) && p.isLive !== false)?.price
    ?? products?.find(p => isSwaddleProductType(p))?.price
    ?? 128;
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<'none' | 'success' | 'fail'>('none');
  const [testMessage, setTestMessage] = useState('');
  const [isResetting, setIsResetting] = useState(false);
  const [installUsed, setInstallUsed] = useState(false);
  const [copiedProdWebhook, setCopiedProdWebhook] = useState(false);
  const [chipStatus, setChipStatus] = useState<any>(null);
  const [isCheckingChip, setIsCheckingChip] = useState(false);

  const [pickupForm, setPickupForm] = useState<NextDayPickupConfig>(pickupConfig || DEFAULT_NEXT_DAY_PICKUP_CONFIG);
  const [isSavingPickup, setIsSavingPickup] = useState(false);
  const [pickupSavedMsg, setPickupSavedMsg] = useState<string | null>(null);
  const [pickupErrorMsg, setPickupErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (pickupConfig) {
      setPickupForm(pickupConfig);
    }
  }, [pickupConfig]);

  const todayMYT = getMalaysiaDateStr();
  const isPickupLiveNow = isNextDayPickupWindowActive(pickupForm);

  const handleSavePickupConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingPickup(true);
    setPickupSavedMsg(null);
    setPickupErrorMsg(null);
    try {
      await updateNextDayPickupConfigInDb({
        enabled: Boolean(pickupForm.enabled),
        startDate: pickupForm.startDate || '',
        endDate: pickupForm.endDate || '',
        address: pickupForm.address.trim() || DEFAULT_NEXT_DAY_PICKUP_CONFIG.address,
        hours: pickupForm.hours.trim() || DEFAULT_NEXT_DAY_PICKUP_CONFIG.hours,
      });
      setPickupSavedMsg('Next-Day Pickup settings saved.');
      setTimeout(() => setPickupSavedMsg(null), 4000);
    } catch (err: any) {
      setPickupErrorMsg(err.message || 'Failed to save Next-Day Pickup settings.');
    } finally {
      setIsSavingPickup(false);
    }
  };

  const prodWebhookUrl = 'https://onceuponmy.com/api/chip/webhook';

  const handleCopyProdWebhook = () => {
    navigator.clipboard.writeText(prodWebhookUrl);
    setCopiedProdWebhook(true);
    setTimeout(() => setCopiedProdWebhook(false), 3000);
  };

  const handleCheckChip = async () => {
    setIsCheckingChip(true);
    try {
      const res = await fetch('/api/chip/status');
      const data = await res.json();
      setChipStatus(data);
    } catch (e: any) {
      setChipStatus({ configured: false, error: e.message });
    } finally {
      setIsCheckingChip(false);
    }
  };

  const handleConnectionTest = async () => {
    setIsTesting(true);
    setTestResult('none');
    setTestMessage('');
    try {
      const blob = new Blob(["test"], { type: 'text/plain' });
      const testFile = new File([blob], "connection_test.txt", { type: "text/plain" });
      await uploadImage(testFile);
      setTestResult('success');
      setTestMessage("Success! Storage is connected and writable.");
    } catch (error: any) {
      setTestResult('fail');
      setTestMessage(error.message || "Unknown error occurred");
    } finally {
      setIsTesting(false);
    }
  };

  const handleResetOrders = async () => {
    if (!window.confirm("Are you sure? This will DELETE ALL EXISTING ORDERS and reset the order ID counter to 1000. This cannot be undone.")) return;
    setIsResetting(true);
    try {
      await resetOrderSystem();
      alert("System Reset! Order counter is now 1000. All old orders are gone.");
    } catch (error: any) {
      alert("Reset failed: " + error.message);
    } finally {
      setIsResetting(false);
    }
  };

  const handleInstallClick = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    console.log(`User response to the install prompt: ${outcome}`);
    setInstallUsed(true);
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in space-y-8">

        {/* Swaddle Discount Controller */}
        <SwaddleDiscountCard
          discountConfig={swaddleDiscountConfig}
          referenceSwaddlePrice={referenceSwaddlePrice}
        />

        {/* Next-Day Self Pickup Controller */}
        <form onSubmit={handleSavePickupConfig} className="bg-white p-6 border border-brand-latte/20 rounded-[2px] shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <h3 className="font-serif text-xl text-gray-900 flex items-center gap-2">
                  <MapPin size={20} className="text-brand-flamingo" /> Next-Day Self Pickup
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Limited-duration store pickup option for in-stock Baby Blankets (1 Once Upon 4th Edition Box per blanket) &amp; Swaddles (RM 0 shipping).
                </p>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border whitespace-nowrap self-start ${
                isPickupLiveNow
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : !pickupForm.enabled
                    ? 'bg-gray-100 border-gray-200 text-gray-500'
                    : (pickupForm.startDate && todayMYT < pickupForm.startDate)
                      ? 'bg-amber-50 border-amber-200 text-amber-700'
                      : 'bg-red-50 border-red-200 text-red-600'
              }`}>
                {isPickupLiveNow
                  ? 'Active Now (Live)'
                  : !pickupForm.enabled
                    ? 'Disabled'
                    : (pickupForm.startDate && todayMYT < pickupForm.startDate)
                      ? 'Scheduled'
                      : 'Ended'}
              </span>
            </div>

            <label className="flex items-center justify-between p-3.5 bg-brand-grey/5 border border-brand-latte/20 rounded-[2px] cursor-pointer">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-gray-900 block">Enable Next-Day Pickup Option</span>
                <span className="text-[11px] text-gray-500">Automatically goes live during the date window below (Malaysia time: {todayMYT}).</span>
              </div>
              <input
                type="checkbox"
                checked={Boolean(pickupForm.enabled)}
                onChange={e => setPickupForm(prev => ({ ...prev, enabled: e.target.checked }))}
                className="accent-brand-flamingo w-5 h-5 cursor-pointer"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center gap-1">
                  <Calendar size={11} /> Start Date (MYT)
                </label>
                <input
                  type="date"
                  required
                  value={pickupForm.startDate}
                  onChange={e => setPickupForm(prev => ({ ...prev, startDate: e.target.value }))}
                  className="w-full border border-brand-latte/30 p-2.5 text-sm bg-white focus:border-brand-flamingo outline-none rounded-[2px]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center gap-1">
                  <Calendar size={11} /> End Date (MYT)
                </label>
                <input
                  type="date"
                  required
                  value={pickupForm.endDate}
                  onChange={e => setPickupForm(prev => ({ ...prev, endDate: e.target.value }))}
                  className="w-full border border-brand-latte/30 p-2.5 text-sm bg-white focus:border-brand-flamingo outline-none rounded-[2px]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center gap-1">
                <MapPin size={11} /> Pickup Address
              </label>
              <textarea
                rows={2}
                required
                value={pickupForm.address}
                onChange={e => setPickupForm(prev => ({ ...prev, address: e.target.value }))}
                className="w-full border border-brand-latte/30 p-2.5 text-sm bg-white focus:border-brand-flamingo outline-none rounded-[2px]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center gap-1">
                <Clock size={11} /> Pickup Hours
              </label>
              <input
                type="text"
                required
                value={pickupForm.hours}
                onChange={e => setPickupForm(prev => ({ ...prev, hours: e.target.value }))}
                placeholder="e.g. 12 PM - 8 PM"
                className="w-full border border-brand-latte/30 p-2.5 text-sm bg-white focus:border-brand-flamingo outline-none rounded-[2px]"
              />
            </div>

            {pickupSavedMsg && (
              <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-[2px] flex items-center gap-1.5 font-medium">
                <Check size={14} /> {pickupSavedMsg}
              </div>
            )}
            {pickupErrorMsg && (
              <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-[2px] flex items-center gap-1.5 font-medium">
                <AlertTriangle size={14} /> {pickupErrorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={isSavingPickup}
              className="bg-gray-900 hover:bg-brand-flamingo text-white px-5 py-2.5 text-[10px] font-bold uppercase tracking-widest rounded-[2px] transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              {isSavingPickup ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />}
              {isSavingPickup ? 'Saving...' : 'Save Pickup Settings'}
            </button>
        </form>
        
        {/* CHIP Payment Gateway & Webhook Info */}
        <div className="bg-white p-6 border border-brand-latte/20 rounded-[2px] shadow-sm space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-serif text-xl text-gray-900 flex items-center gap-2">
                    <CreditCard size={20} className="text-brand-flamingo" /> CHIP Payment Gateway & Webhook
                </h3>
                <p className="text-xs text-gray-500 mt-1">Configure your server webhook URL in CHIP Portal (<a href="https://gate.chip-in.asia" target="_blank" rel="noreferrer" className="underline font-bold text-brand-flamingo">gate.chip-in.asia</a>)</p>
              </div>
              <button 
                onClick={handleCheckChip}
                disabled={isCheckingChip}
                className="bg-brand-grey/10 hover:bg-brand-flamingo hover:text-white text-gray-700 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-[2px] transition-colors flex items-center gap-1.5"
              >
                {isCheckingChip ? <Loader2 size={12} className="animate-spin" /> : <Globe size={12} />}
                {isCheckingChip ? 'Checking...' : 'Check Status'}
              </button>
            </div>

            {chipStatus && (
              <div className={`text-xs p-3 rounded-[2px] border ${chipStatus.configured ? 'bg-green-50 border-green-200 text-green-800' : 'bg-amber-50 border-amber-200 text-amber-800'}`}>
                {chipStatus.configured ? (
                  <p className="font-bold flex items-center gap-1.5">
                    <Check size={14} className="text-green-600" /> CHIP Gateway is active & configured (Brand ID: {chipStatus.brandIdPreview})
                  </p>
                ) : (
                  <p className="font-bold flex items-center gap-1.5">
                    <AlertTriangle size={14} className="text-amber-600" /> CHIP Gateway keys not detected. Check Settings &gt; Secrets.
                  </p>
                )}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold uppercase tracking-widest text-emerald-900">
                Production Webhook URL (For CHIP Portal)
              </label>
              <div className="flex items-center gap-2 bg-emerald-50/50 p-2.5 rounded-[2px] border border-emerald-200 font-mono text-xs text-emerald-950 break-all select-all">
                <span className="flex-1 font-bold">{prodWebhookUrl}</span>
                <button 
                  onClick={handleCopyProdWebhook}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-[2px] flex items-center gap-1 shrink-0 transition-colors shadow-xs"
                >
                  {copiedProdWebhook ? <Check size={12} /> : <Copy size={12} />}
                  {copiedProdWebhook ? 'Copied' : 'Copy URL'}
                </button>
              </div>
              <p className="text-[10px] text-gray-500">
                Paste this into <strong>gate.chip-in.asia &rarr; Developers &rarr; Webhooks</strong> and subscribe to <code>purchase.paid</code>.
              </p>
            </div>
        </div>

        {/* Diagnostics */}
        <div className="bg-white p-6 border border-brand-latte/20 rounded-[2px] shadow-sm">
            <h3 className="font-serif text-xl text-gray-900 mb-4 flex items-center gap-2">
                <Database size={20} className="text-brand-flamingo" /> System Diagnostics
            </h3>
            
            <div className="space-y-4">
                <div>
                    <p className="text-sm text-gray-600 mb-2">Test Storage Connection</p>
                    <button 
                        onClick={handleConnectionTest} 
                        disabled={isTesting}
                        className="bg-brand-grey/10 text-gray-600 hover:bg-brand-flamingo hover:text-white px-4 py-2 text-[10px] font-bold uppercase tracking-widest rounded-[2px] transition-colors flex items-center gap-2"
                    >
                        {isTesting ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />} Test Upload
                    </button>
                    {testResult !== 'none' && (
                        <div className={`mt-2 text-xs p-2 rounded ${testResult === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                            {testMessage}
                        </div>
                    )}
                </div>
            </div>
        </div>

        {/* Danger Zone */}
        <div className="bg-red-50 p-6 border border-red-100 rounded-[2px]">
            <h3 className="font-serif text-xl text-red-800 mb-4 flex items-center gap-2">
                <AlertTriangle size={20} /> Danger Zone
            </h3>
            
            <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <div>
                        <p className="text-sm font-bold text-red-700">Reset Order System</p>
                        <p className="text-xs text-red-600/70">Deletes all orders and resets ID counter.</p>
                    </div>
                    <button 
                        onClick={handleResetOrders} 
                        disabled={isResetting}
                        className="bg-white border border-red-200 text-red-600 hover:bg-red-600 hover:text-white px-4 py-2 text-[10px] font-bold uppercase tracking-widest rounded-[2px] transition-colors"
                    >
                       {isResetting ? 'Resetting...' : 'Reset System'}
                    </button>
                </div>
            </div>
        </div>

        {/* PWA Install */}
        {installPrompt && !installUsed && (
            <div className="bg-brand-grey/5 p-6 border border-brand-latte/20 rounded-[2px] flex justify-between items-center">
                <div>
                    <h3 className="font-serif text-lg text-gray-900">Install App</h3>
                    <p className="text-xs text-gray-500">Install admin dashboard on your device.</p>
                </div>
                <button 
                    onClick={handleInstallClick} 
                    className="bg-brand-gold text-white px-4 py-2 text-[10px] font-bold uppercase tracking-widest rounded-[2px] hover:bg-brand-flamingo transition-colors"
                >
                    Install
                </button>
            </div>
        )}

    </div>
  );
};
