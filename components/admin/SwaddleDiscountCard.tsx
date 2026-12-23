import React, { useState, useEffect } from 'react';
import { SwaddleDiscountConfig } from '../../types';
import { Tag, Check, Edit2, Loader2, Power, AlertTriangle, X } from 'lucide-react';
import { updateSwaddleDiscountConfigInDb } from '../../firebase';
import { DEFAULT_SWADDLE_DISCOUNT_CONFIG, formatRMPrice } from '../../constants';

interface SwaddleDiscountCardProps {
  discountConfig?: SwaddleDiscountConfig;
  referenceSwaddlePrice?: number;
  compact?: boolean;
}

export const SwaddleDiscountCard: React.FC<SwaddleDiscountCardProps> = ({
  discountConfig,
  referenceSwaddlePrice = 128,
  compact = false,
}) => {
  const activeConfig = discountConfig || DEFAULT_SWADDLE_DISCOUNT_CONFIG;
  const [isEditing, setIsEditing] = useState(false);
  const [discountAmountInput, setDiscountAmountInput] = useState<string>(String(activeConfig.discountAmount ?? 18));
  const [labelInput, setLabelInput] = useState<string>(activeConfig.label || '');
  const [isSaving, setIsSaving] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isEditing) {
      setDiscountAmountInput(String(activeConfig.discountAmount ?? 18));
      setLabelInput(activeConfig.label || '');
    }
  }, [activeConfig.discountAmount, activeConfig.label, isEditing]);

  const parsedDiscount = Math.max(0, Number(discountAmountInput) || 0);
  const previewDiscount = isEditing ? parsedDiscount : Math.max(0, Number(activeConfig.discountAmount) || 0);
  const previewFinalPrice = Math.max(0, referenceSwaddlePrice - previewDiscount);

  const showSaved = (msg: string) => {
    setSavedMsg(msg);
    setTimeout(() => setSavedMsg(null), 3500);
  };

  const handleToggleActive = async () => {
    setIsToggling(true);
    setErrorMsg(null);
    setSavedMsg(null);
    try {
      const nextEnabled = !activeConfig.enabled;
      await updateSwaddleDiscountConfigInDb({
        enabled: nextEnabled,
        discountAmount: Math.max(0, Number(activeConfig.discountAmount) || 0),
        label: activeConfig.label || '',
      });
      showSaved(nextEnabled ? 'Swaddle discount activated.' : 'Swaddle discount deactivated.');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to update discount status.');
    } finally {
      setIsToggling(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedDiscount < 0 || parsedDiscount > referenceSwaddlePrice) {
      setErrorMsg(`Please enter a discount between RM 0 and RM ${referenceSwaddlePrice}.`);
      return;
    }
    setIsSaving(true);
    setErrorMsg(null);
    setSavedMsg(null);
    try {
      const cleanedLabel = labelInput.trim();
      await updateSwaddleDiscountConfigInDb({
        enabled: activeConfig.enabled,
        discountAmount: parsedDiscount,
        label: cleanedLabel || `RM ${formatRMPrice(parsedDiscount)} Off`,
      });
      setIsEditing(false);
      showSaved('Swaddle discount updated.');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to save discount changes.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleStartEdit = () => {
    setDiscountAmountInput(String(activeConfig.discountAmount ?? 18));
    setLabelInput(activeConfig.label || '');
    setErrorMsg(null);
    setIsEditing(true);
  };

  const handleFinalPriceChange = (val: string) => {
    if (val === '') {
      setDiscountAmountInput(String(referenceSwaddlePrice));
      return;
    }
    const target = Number(val);
    if (!Number.isNaN(target)) {
      const clampedTarget = Math.max(0, Math.min(referenceSwaddlePrice, target));
      setDiscountAmountInput(String(referenceSwaddlePrice - clampedTarget));
    }
  };

  return (
    <div className={`bg-white border border-brand-latte/20 rounded-[2px] shadow-sm ${compact ? 'p-4' : 'p-6'} space-y-4`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${
            activeConfig.enabled ? 'bg-brand-flamingo/10 text-brand-flamingo' : 'bg-gray-100 text-gray-400'
          }`}>
            <Tag size={17} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className={`font-serif text-gray-900 ${compact ? 'text-base font-bold' : 'text-xl'}`}>
                Swaddle Discount
              </h3>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border whitespace-nowrap ${
                activeConfig.enabled
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-gray-100 border-gray-200 text-gray-500'
              }`}>
                {activeConfig.enabled
                  ? `Active • RM ${formatRMPrice(activeConfig.discountAmount)} Off`
                  : 'Inactive'}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              {activeConfig.enabled ? (
                <>
                  Customers see{' '}
                  <span className="line-through text-gray-400">RM {formatRMPrice(referenceSwaddlePrice)}</span>{' '}
                  <strong className="text-brand-flamingo">RM {formatRMPrice(Math.max(0, referenceSwaddlePrice - activeConfig.discountAmount))}</strong>{' '}
                  <span className="text-gray-400">(RM {formatRMPrice(activeConfig.discountAmount)} off)</span> on the online store.
                </>
              ) : (
                <>Swaddles currently show their regular price of RM {formatRMPrice(referenceSwaddlePrice)}.</>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
          {!isEditing && (
            <button
              type="button"
              onClick={handleStartEdit}
              className="px-3.5 py-2 text-[10px] font-bold uppercase tracking-widest border border-brand-latte/40 bg-white text-gray-700 hover:border-brand-flamingo hover:text-brand-flamingo rounded-[2px] transition-colors flex items-center gap-1.5"
            >
              <Edit2 size={12} /> Edit
            </button>
          )}
          <button
            type="button"
            onClick={handleToggleActive}
            disabled={isToggling}
            className={`px-3.5 py-2 text-[10px] font-bold uppercase tracking-widest rounded-[2px] transition-colors flex items-center gap-1.5 disabled:opacity-60 ${
              activeConfig.enabled
                ? 'bg-gray-100 hover:bg-red-50 text-gray-700 hover:text-red-600 border border-gray-200 hover:border-red-200'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white'
            }`}
          >
            {isToggling ? <Loader2 size={12} className="animate-spin" /> : <Power size={12} />}
            {activeConfig.enabled ? 'Deactivate' : 'Activate'}
          </button>
        </div>
      </div>

      {isEditing && (
        <form onSubmit={handleSaveEdit} className="border-t border-brand-latte/15 pt-4 space-y-4 animate-fade-in">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                Discount Amount (RM Off)
              </label>
              <input
                type="number"
                min="0"
                max={referenceSwaddlePrice}
                step="0.5"
                required
                value={discountAmountInput}
                onChange={e => setDiscountAmountInput(e.target.value)}
                className="w-full border border-brand-latte/30 p-2.5 text-sm bg-white focus:border-brand-flamingo outline-none rounded-[2px]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                Sale Price (RM)
              </label>
              <input
                type="number"
                min="0"
                max={referenceSwaddlePrice}
                step="0.5"
                value={previewFinalPrice}
                onChange={e => handleFinalPriceChange(e.target.value)}
                className="w-full border border-brand-latte/30 p-2.5 text-sm bg-white focus:border-brand-flamingo outline-none rounded-[2px]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                Badge Label (Optional)
              </label>
              <input
                type="text"
                value={labelInput}
                onChange={e => setLabelInput(e.target.value)}
                placeholder={`RM ${formatRMPrice(parsedDiscount)} Off`}
                maxLength={24}
                className="w-full border border-brand-latte/30 p-2.5 text-sm bg-white focus:border-brand-flamingo outline-none rounded-[2px]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 bg-brand-grey/5 px-3.5 py-2.5 rounded-[2px] border border-brand-latte/15 text-xs">
            <span className="text-gray-600">
              Preview:{' '}
              <span className="line-through text-gray-400">RM {formatRMPrice(referenceSwaddlePrice)}</span>{' '}
              <strong className="text-brand-flamingo">RM {formatRMPrice(previewFinalPrice)}</strong>{' '}
              <span className="ml-1 inline-block px-2 py-0.5 rounded-full bg-brand-flamingo text-white text-[9px] font-bold uppercase tracking-wider">
                {labelInput.trim() || `RM ${formatRMPrice(parsedDiscount)} Off`}
              </span>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setErrorMsg(null);
                }}
                className="px-3.5 py-2 text-[10px] font-bold uppercase tracking-widest text-gray-500 hover:text-gray-900 flex items-center gap-1"
              >
                <X size={12} /> Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="bg-gray-900 hover:bg-brand-flamingo text-white px-4 py-2 text-[10px] font-bold uppercase tracking-widest rounded-[2px] transition-colors flex items-center gap-1.5 disabled:opacity-50"
              >
                {isSaving ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />}
                {isSaving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </form>
      )}

      {savedMsg && (
        <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-[2px] flex items-center gap-1.5 font-medium">
          <Check size={14} /> {savedMsg}
        </div>
      )}
      {errorMsg && (
        <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-[2px] flex items-center gap-1.5 font-medium">
          <AlertTriangle size={14} /> {errorMsg}
        </div>
      )}
    </div>
  );
};
