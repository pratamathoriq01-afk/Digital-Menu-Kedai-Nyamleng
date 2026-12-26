import React, { useState, useEffect } from 'react';
import { X, Plus, Minus, Check, MessageSquare, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { MenuItem, SelectedAddOn, SelectedVariant, AddOnOption } from '@/types/pos';
import { useCartStore } from '@/store/useCartStore';
import { ResponsiveModal } from '@/components/ui/responsive-modal';

interface ItemCustomizeModalProps {
  item: MenuItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ItemCustomizeModal: React.FC<ItemCustomizeModalProps> = ({
  item,
  isOpen,
  onClose,
}) => {
  const { addToCart } = useCartStore();

  const lastItemRef = React.useRef<MenuItem | null>(item);
  if (item) {
    lastItemRef.current = item;
  }
  const displayItem = item || lastItemRef.current;

  const [selectedVariants, setSelectedVariants] = useState<SelectedVariant[]>([]);
  const [selectedAddOns, setSelectedAddOns] = useState<SelectedAddOn[]>([]);
  const [itemNotes, setItemNotes] = useState('');
  const [quantity, setQuantity] = useState(1);

  // Initialize defaults whenever item changes
  useEffect(() => {
    if (displayItem) {
      setQuantity(1);
      setItemNotes('');
      setSelectedAddOns([]);

      // Auto-select first variant in required groups
      const defaultVariants: SelectedVariant[] = [];
      displayItem.variantGroups?.forEach((group) => {
        if (group.options.length > 0) {
          defaultVariants.push({
            groupId: group.id,
            groupName: group.name,
            optionId: group.options[0].id,
            optionName: group.options[0].name,
            priceModifier: group.options[0].priceModifier,
          });
        }
      });
      setSelectedVariants(defaultVariants);
    }
  }, [displayItem]);

  if (!displayItem) return null;

  const handleVariantSelect = (groupId: string, groupName: string, optionId: string, optionName: string, priceModifier: number) => {
    setSelectedVariants((prev) => {
      const filtered = prev.filter((v) => v.groupId !== groupId);
      return [
        ...filtered,
        { groupId, groupName, optionId, optionName, priceModifier },
      ];
    });
  };

  const handleAddOnToggle = (
    optionId: string,
    optionName: string,
    price: number,
    groupOptions?: AddOnOption[],
    isSingleSelect?: boolean
  ) => {
    setSelectedAddOns((prev) => {
      const exists = prev.some((a) => a.optionId === optionId);
      if (isSingleSelect && groupOptions) {
        const groupOptionIds = groupOptions.map((g) => g.id);
        const filtered = prev.filter((a) => !groupOptionIds.includes(a.optionId));
        if (exists) {
          return filtered; // deselect if clicked again
        }
        return [...filtered, { optionId, optionName, price }];
      }

      if (exists) {
        return prev.filter((a) => a.optionId !== optionId);
      } else {
        return [...prev, { optionId, optionName, price }];
      }
    });
  };

  const variantExtra = selectedVariants.reduce((acc, v) => acc + v.priceModifier, 0);
  const addOnExtra = selectedAddOns.reduce((acc, a) => acc + a.price, 0);
  const unitPrice = displayItem.price + variantExtra + addOnExtra;
  const totalPrice = unitPrice * quantity;

  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleConfirmAddToCart = () => {
    if (!displayItem) return;
    addToCart(displayItem, selectedVariants, selectedAddOns, itemNotes, quantity);
    toast.success(`${quantity}x ${displayItem.name} masuk keranjang`);
    onClose();
  };

  return (
    <ResponsiveModal
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      showCloseButton={false}
      desktopClassName="sm:max-w-lg p-0 overflow-hidden rounded-3xl border-none shadow-2xl bg-white"
      mobileClassName="max-h-[92vh] p-0 overflow-hidden rounded-t-3xl border-none shadow-2xl bg-white"
    >
      <div className="w-full max-h-[90vh] flex flex-col overflow-hidden bg-white">
        {/* Header with image */}
        <div className="relative w-full h-48 sm:h-56 bg-parchment-soft shrink-0">
          <img
            src={displayItem.image}
            alt={displayItem.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-black/80 text-white rounded-full transition-colors z-10 cursor-pointer"
            aria-label="Tutup Modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-4 right-4 text-white">
            <span className="text-[10px] uppercase font-bold tracking-wider text-amber-300">
              SKU: {displayItem.posSku}
            </span>
            <h2 className="text-xl font-extrabold">{displayItem.name}</h2>
            {displayItem.preparationTimeMinutes && (
              <p className="text-xs text-gray-200 flex items-center gap-1 mt-0.5">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                Estimasi waktu saji: ~{displayItem.preparationTimeMinutes} menit
              </p>
            )}
          </div>
        </div>

        {/* Scrollable Form Body */}
        <div className="p-5 overflow-y-auto space-y-6 flex-1 text-charcoal">
          {/* Description */}
          <p className="text-xs sm:text-sm text-gray-600 leading-relaxed bg-parchment-soft p-3 rounded-xl border border-parchment-border">
            {displayItem.description}
          </p>

          {/* Variant Groups (Radio style) */}
          {displayItem.variantGroups?.map((group) => (
            <div key={group.id} className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-sm text-charcoal">{group.name}</h4>
                {group.required && (
                  <span className="text-[10px] font-bold uppercase tracking-wider text-brand-600 bg-brand-50 px-2 py-0.5 rounded-md border border-brand-200/70">
                    Wajib Pilih
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {group.options.map((option) => {
                  const isSelected = selectedVariants.some(
                    (v) => v.groupId === group.id && v.optionId === option.id
                  );

                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() =>
                        handleVariantSelect(
                          group.id,
                          group.name,
                          option.id,
                          option.name,
                          option.priceModifier
                        )
                      }
                      className={`flex items-center justify-between p-3 rounded-xl border text-xs font-semibold transition-all ${isSelected
                        ? 'border-nyamleng-500 bg-nyamleng-50 text-nyamleng-600 shadow-xs'
                        : 'border-parchment-border hover:bg-parchment-soft text-gray-700'
                        }`}
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-4 h-4 rounded-full border flex items-center justify-center ${isSelected
                            ? 'border-nyamleng-500 bg-nyamleng-500'
                            : 'border-gray-300'
                            }`}
                        >
                          {isSelected && <Check className="w-2.5 h-2.5 text-white" />}
                        </div>
                        <span>{option.name}</span>
                      </div>
                      {option.priceModifier > 0 && (
                        <span className="text-[11px] font-bold text-nyamleng-600">
                          +{formatRupiah(option.priceModifier)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Add-On Groups (Kasir App Match) */}
          {(!displayItem.addOnGroups || displayItem.addOnGroups.length === 0 || displayItem.addOnGroups.every(g => g.options.length === 0)) ? (
            <div className="text-center py-6 bg-parchment-soft rounded-2xl border border-parchment-border p-4 text-xs text-gray-500">
              <p className="font-bold text-charcoal">Tidak Ada Add-On Khusus</p>
              <p className="mt-0.5">Menu ini dapat langsung dimasukkan ke keranjang.</p>
            </div>
          ) : (
            displayItem.addOnGroups?.map((group) => (
              <div key={group.id} className="space-y-2.5 pt-2 border-t border-parchment-border">
                <div className="flex items-center justify-between">
                  <h4 className="font-heading font-bold text-sm text-ink-primary">
                    {group.name.replace(/^[\p{Emoji}\s]+/u, '').trim() || group.name}
                  </h4>
                  <span className="text-[10px] text-brand-700 font-semibold bg-brand-50 px-2 py-0.5 rounded-md border border-brand-200/70">
                    {group.isSingleSelect ? 'Pilih 1 (Opsional)' : 'Bisa Pilih Banyak'}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {group.options.map((option) => {
                    const isSelected = selectedAddOns.some(
                      (a) => a.optionId === option.id
                    );

                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() =>
                          handleAddOnToggle(
                            option.id,
                            option.name,
                            option.price,
                            group.options,
                            group.isSingleSelect
                          )
                        }
                        className={`w-full flex items-center justify-between p-3 rounded-xl border text-xs font-semibold transition-all ${isSelected
                          ? 'border-nyamleng-500 bg-nyamleng-50 text-nyamleng-600 shadow-xs'
                          : 'border-parchment-border hover:bg-parchment-soft text-gray-700'
                          }`}
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-4 h-4 border flex items-center justify-center transition-all ${group.isSingleSelect ? 'rounded-full' : 'rounded-md'
                              } ${isSelected
                                ? 'border-nyamleng-500 bg-nyamleng-500'
                                : 'border-gray-300 bg-white'
                              }`}
                          >
                            {isSelected && <Check className="w-3 h-3 text-white" />}
                          </div>
                          <span>{option.name}</span>
                        </div>
                        <span className="text-[11px] font-bold text-nyamleng-600">
                          {option.price > 0 ? `+ ${formatRupiah(option.price)}` : 'Gratis'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}

          {/* Special Kitchen Notes */}
          <div className="space-y-2 pt-2 border-t border-parchment-border">
            <label className="flex items-center gap-1.5 font-bold text-sm text-charcoal">
              <MessageSquare className="w-4 h-4 text-nyamleng-500" />
              Catatan Khusus untuk Dapur
            </label>
            <input
              type="text"
              placeholder="Contoh: Sambal dipisah, tidak pakai daun bawang..."
              value={itemNotes}
              onChange={(e) => setItemNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs bg-parchment-soft rounded-xl border border-parchment-border focus:outline-none focus:ring-2 focus:ring-nyamleng-500 focus:bg-white"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-white border-t border-parchment-border flex items-center gap-4">
          {/* Quantity Controls */}
          <div className="flex items-center border border-parchment-border rounded-xl p-1 bg-parchment-soft">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white text-charcoal transition-colors disabled:opacity-40"
              disabled={quantity <= 1}
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-8 text-center font-extrabold text-sm text-charcoal">
              {quantity}
            </span>
            <button
              onClick={() => setQuantity((q) => q + 1)}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white text-charcoal transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Add to Cart CTA */}
          <button
            type="button"
            onClick={handleConfirmAddToCart}
            className="flex-1 py-3 px-4 bg-brand-500 hover:bg-brand-600 active:scale-[0.99] text-white font-heading font-bold text-sm rounded-xl shadow-md shadow-brand-500/20 flex items-center justify-between transition-all cursor-pointer"
          >
            <span>Tambah ke Keranjang</span>
            <span className="tabular-nums">{formatRupiah(totalPrice)}</span>
          </button>
        </div>
      </div>
    </ResponsiveModal>
  );
};
