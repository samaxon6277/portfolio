'use client';

import React, { useState, useMemo } from 'react';
import {
  FileText, Plus, Trash2, Printer, Save,
  RotateCcw, Building2, User, AlertTriangle
} from 'lucide-react';
import CustomSelect from '../CustomSelect';
import FormField from '../ui/FormField';
import CustomInput from '../ui/CustomInput';
import CustomBadge from '../ui/CustomBadge';
import { UploadButton } from '../ui/CustomDropzone';
import { useCustomUi } from '../../context/CustomUiContext';

export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: string;
  unitPrice: string;
  taxPercent: string;
}

export type CurrencySymbol = '₹' | '$' | '€' | '£' | 'AED ' | 'C$' | 'A$';

const CURRENCIES: { code: string; label: string; symbol: CurrencySymbol }[] = [
  { code: 'INR', label: 'INR (₹ - Indian Rupee)', symbol: '₹' },
  { code: 'USD', label: 'USD ($ - US Dollar)', symbol: '$' },
  { code: 'EUR', label: 'EUR (€ - Euro)', symbol: '€' },
  { code: 'GBP', label: 'GBP (£ - British Pound)', symbol: '£' },
  { code: 'AED', label: 'AED (د.إ - UAE Dirham)', symbol: 'AED ' }
];

// Local timezone-safe YYYY-MM-DD (never UTC off-by-one for IST)
function getLocalIsoDate(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function InvoiceGenerator() {
  const { showToast, showConfirm } = useCustomUi();

  const [invoiceNumber, setInvoiceNumber] = useState('INV-001');
  const [invoiceDate, setInvoiceDate] = useState(() => getLocalIsoDate(0));
  const [dueDate, setDueDate] = useState(() => getLocalIsoDate(15));
  const [currencyCode, setCurrencyCode] = useState('INR');

  // Business & Client Details start blank so no fake GSTIN/bank details appear
  const [fromName, setFromName] = useState('');
  const [fromEmail, setFromEmail] = useState('');
  const [fromAddress, setFromAddress] = useState('');
  const [fromTaxId, setFromTaxId] = useState('');

  const [toName, setToName] = useState('');
  const [toEmail, setToEmail] = useState('');
  const [toAddress, setToAddress] = useState('');
  const [toTaxId, setToTaxId] = useState('');

  // Store numeric inputs as strings so invalid entries show errors instead of silently mangling
  const [items, setItems] = useState<InvoiceLineItem[]>([
    {
      id: '1',
      description: '',
      quantity: '1',
      unitPrice: '0',
      taxPercent: '18'
    }
  ]);

  const [discountInput, setDiscountInput] = useState<string>('0');
  const [shippingInput, setShippingInput] = useState<string>('0');
  const [notes, setNotes] = useState('Payment is due within 15 days of invoice date.');
  const [paymentTerms, setPaymentTerms] = useState('');
  const [logoUrl, setLogoUrl] = useState<string | null>(null);

  const currencySymbol = useMemo(() => {
    return CURRENCIES.find(c => c.code === currencyCode)?.symbol || '₹';
  }, [currencyCode]);

  const formatAmount = (num: number): string => {
    return `${currencySymbol}${num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  // Validate required invoice fields honestly so an empty invoice cannot be printed
  const validationErrors = useMemo(() => {
    const errs: string[] = [];
    const discountNum = Number(discountInput);
    const shippingNum = Number(shippingInput);

    if (!fromName.trim()) {
      errs.push('Enter your business name (From).');
    }
    if (!toName.trim()) {
      errs.push('Enter the client name (Bill To).');
    }
    if (!invoiceNumber.trim()) {
      errs.push('Invoice number is required.');
    }
    if (discountInput.trim() === '' || Number.isNaN(discountNum) || discountNum < 0 || discountNum > 100) {
      errs.push('Discount % must be between 0 and 100.');
    }
    if (shippingInput.trim() === '' || Number.isNaN(shippingNum) || shippingNum < 0) {
      errs.push('Shipping / extra fee must be 0 or higher.');
    }

    let hasBillableItem = false;
    items.forEach((item, idx) => {
      const qty = Number(item.quantity);
      const price = Number(item.unitPrice);
      const tax = Number(item.taxPercent);
      if (item.quantity.trim() === '' || Number.isNaN(qty) || qty < 1) {
        errs.push(`Item #${idx + 1}: Quantity must be at least 1.`);
      }
      if (item.unitPrice.trim() === '' || Number.isNaN(price) || price < 0) {
        errs.push(`Item #${idx + 1}: Unit price must be 0 or higher.`);
      }
      if (item.taxPercent.trim() === '' || Number.isNaN(tax) || tax < 0 || tax > 100) {
        errs.push(`Item #${idx + 1}: Tax % must be between 0 and 100.`);
      }
      if (item.description.trim() !== '' && !Number.isNaN(qty) && qty >= 1 && !Number.isNaN(price) && price > 0) {
        hasBillableItem = true;
      }
    });

    if (!hasBillableItem) {
      errs.push('Add at least one line item with a description and price above 0.');
    }

    return errs;
  }, [fromName, toName, discountInput, shippingInput, invoiceNumber, items]);

  const discountError = useMemo(() => {
    const n = Number(discountInput);
    if (discountInput.trim() === '' || Number.isNaN(n) || n < 0 || n > 100) {
      return 'Enter a value between 0 and 100.';
    }
    return null;
  }, [discountInput]);

  const shippingError = useMemo(() => {
    const n = Number(shippingInput);
    if (shippingInput.trim() === '' || Number.isNaN(n) || n < 0) {
      return 'Enter 0 or a positive amount.';
    }
    return null;
  }, [shippingInput]);

  // GST is calculated on the discounted taxable amount
  const calculations = useMemo(() => {
    const discountNum = Number(discountInput);
    const shippingNum = Number(shippingInput);
    const safeDiscount = !Number.isNaN(discountNum) && discountNum >= 0 && discountNum <= 100 ? discountNum : 0;
    const safeShipping = !Number.isNaN(shippingNum) && shippingNum >= 0 ? shippingNum : 0;
    const discountFactor = 1 - safeDiscount / 100;

    let subtotal = 0;
    let totalTax = 0;

    items.forEach(item => {
      const qty = Number(item.quantity);
      const price = Number(item.unitPrice);
      const tax = Number(item.taxPercent);
      if (Number.isNaN(qty) || qty < 0 || Number.isNaN(price) || price < 0 || Number.isNaN(tax) || tax < 0 || tax > 100) {
        return;
      }
      const lineSubtotal = qty * price;
      const discountedLine = lineSubtotal * discountFactor;
      const lineTax = discountedLine * (tax / 100);
      subtotal += lineSubtotal;
      totalTax += lineTax;
    });

    const discountAmount = subtotal * (safeDiscount / 100);
    const taxableAmount = Math.max(0, subtotal - discountAmount);
    const grandTotal = Math.max(0, taxableAmount + totalTax + safeShipping);

    return {
      subtotal,
      discountAmount,
      taxableAmount,
      totalTax,
      grandTotal,
      safeDiscount,
      safeShipping
    };
  }, [items, discountInput, shippingInput]);

  const handleAddItem = () => {
    setItems([
      ...items,
      {
        id: String(Date.now()),
        description: '',
        quantity: '1',
        unitPrice: '0',
        taxPercent: '18'
      }
    ]);
  };

  const handleRemoveItem = (id: string) => {
    if (items.length <= 1) {
      showToast('Invoice must contain at least one line item.', 'warning');
      return;
    }
    setItems(items.filter(i => i.id !== id));
  };

  const handleUpdateItem = (id: string, field: keyof InvoiceLineItem, value: string) => {
    setItems(items.map(item => (item.id === id ? { ...item, [field]: value } : item)));
  };

  const handleLogoFileSelected = (file: File) => {
    if (!file.type.startsWith('image/')) {
      showToast('Please upload an image file (PNG or JPG).', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = (loadEvt) => {
      setLogoUrl(loadEvt.target?.result as string);
      showToast('Brand logo added to invoice.', 'success');
    };
    reader.readAsDataURL(file);
  };

  const handlePrint = () => {
    if (validationErrors.length > 0) {
      showToast('Please fix the highlighted input errors before printing or saving as PDF.', 'warning');
      return;
    }
    window.print();
  };

  const handleSaveToStorage = () => {
    const payload = {
      invoiceNumber,
      invoiceDate,
      dueDate,
      currencyCode,
      fromName,
      fromEmail,
      fromAddress,
      fromTaxId,
      toName,
      toEmail,
      toAddress,
      toTaxId,
      items,
      discountInput,
      shippingInput,
      notes,
      paymentTerms,
      logoUrl
    };
    localStorage.setItem('samaxon_saved_invoice_template', JSON.stringify(payload));
    showToast('Invoice draft saved in this browser.', 'success');
  };

  const handleLoadFromStorage = () => {
    const saved = localStorage.getItem('samaxon_saved_invoice_template');
    if (!saved) {
      showToast('No saved invoice draft found in this browser.', 'info');
      return;
    }
    try {
      const p = JSON.parse(saved);
      if (typeof p.invoiceNumber === 'string' && p.invoiceNumber) setInvoiceNumber(p.invoiceNumber);
      if (typeof p.invoiceDate === 'string') setInvoiceDate(p.invoiceDate);
      if (typeof p.dueDate === 'string') setDueDate(p.dueDate);
      if (typeof p.fromName === 'string') setFromName(p.fromName);
      if (typeof p.fromEmail === 'string') setFromEmail(p.fromEmail);
      if (typeof p.fromAddress === 'string') setFromAddress(p.fromAddress);
      if (typeof p.fromTaxId === 'string') setFromTaxId(p.fromTaxId);
      if (typeof p.toName === 'string') setToName(p.toName);
      if (typeof p.toEmail === 'string') setToEmail(p.toEmail);
      if (typeof p.toAddress === 'string') setToAddress(p.toAddress);
      if (typeof p.toTaxId === 'string') setToTaxId(p.toTaxId);
      if (p.discountInput !== undefined) setDiscountInput(String(p.discountInput));
      else if (typeof p.discountPercent === 'number') setDiscountInput(String(p.discountPercent));
      if (p.shippingInput !== undefined) setShippingInput(String(p.shippingInput));
      else if (typeof p.shippingFee === 'number') setShippingInput(String(p.shippingFee));
      if (p.currencyCode) setCurrencyCode(p.currencyCode);
      if (Array.isArray(p.items)) {
        setItems(
          p.items.map((it: any, i: number) => ({
            id: String(it.id ?? i + 1),
            description: String(it.description ?? ''),
            quantity: String(it.quantity ?? '1'),
            unitPrice: String(it.unitPrice ?? '0'),
            taxPercent: String(it.taxPercent ?? '18')
          }))
        );
      }
      if (typeof p.notes === 'string') setNotes(p.notes);
      if (typeof p.paymentTerms === 'string') setPaymentTerms(p.paymentTerms);
      if (p.logoUrl) setLogoUrl(p.logoUrl);
      showToast('Saved invoice draft restored.', 'success');
    } catch {
      showToast('Could not restore the saved draft.', 'error');
    }
  };

  const handleReset = () => {
    showConfirm({
      title: 'Clear Invoice Draft?',
      message: 'This clears all fields and resets dates to today. Any unsaved changes will be lost.',
      confirmText: 'Clear Draft',
      onConfirm: () => {
        setInvoiceNumber('INV-001');
        setInvoiceDate(getLocalIsoDate(0));
        setDueDate(getLocalIsoDate(15));
        setFromName('');
        setFromEmail('');
        setFromAddress('');
        setFromTaxId('');
        setToName('');
        setToEmail('');
        setToAddress('');
        setToTaxId('');
        setItems([{ id: '1', description: '', quantity: '1', unitPrice: '0', taxPercent: '18' }]);
        setDiscountInput('0');
        setShippingInput('0');
        setPaymentTerms('');
        setNotes('Payment is due within 15 days of invoice date.');
        setLogoUrl(null);
        showToast('Invoice cleared to a blank draft.', 'info');
      }
    });
  };

  const hasMissingParties = !fromName.trim() || !toName.trim();

  return (
    <div className="space-y-6 text-left scroll-mt-28" id="invoice-generator-tool">
      {/* Compact context bar (no duplicate H2 repeating the page hero H1) */}
      <div className="print:hidden flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#F6F7FA] border border-slate-200/80">
        <div className="flex flex-wrap items-center gap-2.5">
          <CustomBadge variant="gold" size="md" icon={<FileText className="w-3 h-3" />}>
            GST Invoice Generator
          </CustomBadge>
          <span className="text-[11px] font-medium text-[#5C6475]">
            Discount-adjusted GST calculation (does not auto-split CGST/SGST/IGST or validate HSN/SAC). Print or save as PDF in your browser.
          </span>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Editor */}
        <div className="print:hidden lg:col-span-5 soft-card-elevated p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200/70 pb-4">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#6355E8] font-bold">Invoice Editor</span>
              <h3 className="font-display text-lg font-bold text-[#141720]">Invoice Details</h3>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleSaveToStorage}
                aria-label="Save Draft"
                title="Save draft in this browser"
                className="p-2 bg-[#F6F7FA] hover:bg-[#E9ECF1] text-[#141720] border border-slate-200/80 rounded-xl transition-all cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleLoadFromStorage}
                aria-label="Restore Saved Draft"
                title="Restore saved draft from this browser"
                className="p-2 bg-[#F6F7FA] hover:bg-[#E9ECF1] text-[#141720] border border-slate-200/80 rounded-xl transition-all cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Invoice Number" required>
              <CustomInput
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                placeholder="e.g. INV-001"
              />
            </FormField>

            <FormField label="Currency">
              <CustomSelect
                value={currencyCode}
                onChange={(val) => setCurrencyCode(String(val))}
                options={CURRENCIES.map(c => ({ value: c.code, label: c.label }))}
              />
            </FormField>

            <FormField label="Issue Date">
              <CustomInput
                type="date"
                value={invoiceDate}
                onChange={(e) => setInvoiceDate(e.target.value)}
              />
            </FormField>

            <FormField label="Due Date">
              <CustomInput
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </FormField>
          </div>

          <div className="space-y-4 pt-2 border-t border-slate-200/70">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#141720] flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-[#6355E8]" />
              <span>Seller / Your Business</span>
            </h4>
            <div className="space-y-2.5">
              <CustomInput value={fromName} onChange={(e) => setFromName(e.target.value)} placeholder="Your business name" />
              <CustomInput type="email" value={fromEmail} onChange={(e) => setFromEmail(e.target.value)} placeholder="e.g. billing@example.com" />
              <CustomInput value={fromAddress} onChange={(e) => setFromAddress(e.target.value)} placeholder="Business address, city, postal code" />
              <CustomInput value={fromTaxId} onChange={(e) => setFromTaxId(e.target.value)} placeholder="GSTIN / Tax ID (optional)" />
            </div>
          </div>

          <div className="space-y-4 pt-2 border-t border-slate-200/70">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#141720] flex items-center gap-1.5">
              <User className="w-4 h-4 text-[#6355E8]" />
              <span>Client / Bill To</span>
            </h4>
            <div className="space-y-2.5">
              <CustomInput value={toName} onChange={(e) => setToName(e.target.value)} placeholder="Client name or company" />
              <CustomInput type="email" value={toEmail} onChange={(e) => setToEmail(e.target.value)} placeholder="e.g. client@example.com" />
              <CustomInput value={toAddress} onChange={(e) => setToAddress(e.target.value)} placeholder="Client address, city" />
              <CustomInput value={toTaxId} onChange={(e) => setToTaxId(e.target.value)} placeholder="Client GSTIN / Tax ID (optional)" />
            </div>
          </div>

          {/* Line Items */}
          <div className="space-y-3 pt-2 border-t border-slate-200/70">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#141720]">
                Line Items ({items.length})
              </h4>
              <button
                type="button"
                onClick={handleAddItem}
                className="soft-pill-primary px-3 py-1.5 text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Add Item</span>
              </button>
            </div>

            <div data-lenis-prevent className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {items.map((item, idx) => {
                const qtyNum = Number(item.quantity);
                const priceNum = Number(item.unitPrice);
                const taxNum = Number(item.taxPercent);
                const qtyErr = item.quantity.trim() === '' || Number.isNaN(qtyNum) || qtyNum < 1;
                const priceErr = item.unitPrice.trim() === '' || Number.isNaN(priceNum) || priceNum < 0;
                const taxErr = item.taxPercent.trim() === '' || Number.isNaN(taxNum) || taxNum < 0 || taxNum > 100;

                return (
                  <div key={item.id} className="p-3 bg-[#F6F7FA] border border-slate-200/80 rounded-xl space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-[10px] text-[#6355E8]">#{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item.id)}
                        aria-label="Remove item"
                        className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <CustomInput
                      value={item.description}
                      onChange={(e) => handleUpdateItem(item.id, 'description', e.target.value)}
                      placeholder="Item description or service"
                    />
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <span className="text-[9px] text-[#8C94A6] block">Qty (min 1)</span>
                        <CustomInput
                          type="number"
                          value={item.quantity}
                          aria-invalid={qtyErr}
                          onChange={(e) => handleUpdateItem(item.id, 'quantity', e.target.value)}
                        />
                        {qtyErr && <span className="text-[10px] text-rose-600 block mt-0.5">Min 1</span>}
                      </div>
                      <div>
                        <span className="text-[9px] text-[#8C94A6] block">Unit Price</span>
                        <CustomInput
                          type="number"
                          value={item.unitPrice}
                          aria-invalid={priceErr}
                          onChange={(e) => handleUpdateItem(item.id, 'unitPrice', e.target.value)}
                        />
                        {priceErr && <span className="text-[10px] text-rose-600 block mt-0.5">0 or more</span>}
                      </div>
                      <div>
                        <span className="text-[9px] text-[#8C94A6] block">Tax % (0–100)</span>
                        <CustomInput
                          type="number"
                          value={item.taxPercent}
                          aria-invalid={taxErr}
                          onChange={(e) => handleUpdateItem(item.id, 'taxPercent', e.target.value)}
                        />
                        {taxErr && <span className="text-[10px] text-rose-600 block mt-0.5">0–100 only</span>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-200/70">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#141720]">
              Adjustments &amp; Payment Details
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Discount %">
                <CustomInput
                  type="number"
                  value={discountInput}
                  aria-invalid={Boolean(discountError)}
                  onChange={(e) => setDiscountInput(e.target.value)}
                />
                {discountError && <p className="text-[11px] text-rose-600 mt-1">{discountError}</p>}
              </FormField>
              <FormField label="Shipping / Extra Fee">
                <CustomInput
                  type="number"
                  value={shippingInput}
                  aria-invalid={Boolean(shippingError)}
                  onChange={(e) => setShippingInput(e.target.value)}
                />
                {shippingError && <p className="text-[11px] text-rose-600 mt-1">{shippingError}</p>}
              </FormField>
            </div>
            <FormField label="Bank / UPI Details (Optional)">
              <CustomInput
                value={paymentTerms}
                onChange={(e) => setPaymentTerms(e.target.value)}
                placeholder="e.g. Bank name, account number, IFSC, or UPI ID"
              />
            </FormField>
            <FormField label="Notes / Terms">
              <CustomInput
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Payment is due within 15 days."
              />
            </FormField>
          </div>

          <div className="p-3.5 bg-[#F6F7FA] rounded-xl flex items-center justify-between border border-slate-200/80">
            <div>
              <span className="text-xs font-bold text-[#141720] block">Add Company Logo</span>
              <span className="text-[10px] text-[#5C6475]">Shown at top-left on the printed invoice</span>
            </div>
            <UploadButton
              onFileSelected={handleLogoFileSelected}
              accept="image/png,image/jpeg"
              label={logoUrl ? 'Change Logo' : 'Upload Logo'}
            />
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="soft-pill-secondary w-full py-2.5 text-xs font-bold cursor-pointer"
          >
            Clear to Blank Draft
          </button>
        </div>

        {/* Right Column: Live Preview */}
        <div className="lg:col-span-7 space-y-6">
          <div className="print:hidden soft-card-elevated p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${validationErrors.length > 0 ? 'bg-rose-500' : 'bg-emerald-500'}`} />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#141720]">
                Live Document Preview
              </span>
            </div>

            <button
              type="button"
              onClick={handlePrint}
              disabled={validationErrors.length > 0}
              className="soft-pill-primary px-5 py-2.5 text-xs font-bold uppercase tracking-wider cursor-pointer flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save as PDF</span>
            </button>
          </div>

          {validationErrors.length > 0 && (
            <div className="print:hidden p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Fix these values before printing:</span>
              </div>
              <ul className="list-disc list-inside space-y-0.5 pl-1">
                {validationErrors.map((err, i) => <li key={i}>{err}</li>)}
              </ul>
            </div>
          )}

          {hasMissingParties && (
            <div className="print:hidden p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              Blank draft — enter your business name and client details on the left before sending this invoice.
            </div>
          )}

          <div
            id="samaxon-printable-invoice"
            className="soft-card-elevated p-8 sm:p-12 print:shadow-none print:border-none print:p-0 text-left space-y-8 min-h-[750px] flex flex-col justify-between"
          >
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 border-b border-slate-200/80 pb-6">
                <div className="space-y-2 max-w-sm">
                  {logoUrl ? (
                    <img src={logoUrl} alt="Logo" className="h-10 object-contain mb-2" />
                  ) : (
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-[#6355E8] flex items-center justify-center text-white font-black text-xs font-display">
                        {(fromName || 'B').charAt(0).toUpperCase()}
                      </div>
                      <span className="font-display font-black text-lg tracking-tight text-[#141720]">
                        {fromName || 'Your Business Name'}
                      </span>
                    </div>
                  )}
                  {fromAddress && <p className="text-xs text-[#5C6475] leading-relaxed">{fromAddress}</p>}
                  {fromEmail && <p className="text-xs text-[#5C6475]">{fromEmail}</p>}
                  {fromTaxId && <p className="text-[10.5px] font-mono text-[#6355E8] font-bold">{fromTaxId}</p>}
                </div>

                <div className="text-left sm:text-right space-y-1">
                  <span className="text-2xl sm:text-3xl font-display font-black uppercase tracking-widest text-[#141720] block">
                    INVOICE
                  </span>
                  <p className="text-xs font-mono font-bold text-[#6355E8]">
                    Invoice #: {invoiceNumber || '—'}
                  </p>
                  <div className="pt-2 text-xs text-[#5C6475] space-y-0.5">
                    <div>Date: <strong className="text-[#141720]">{invoiceDate}</strong></div>
                    <div>Due Date: <strong className="text-[#141720]">{dueDate}</strong></div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#6355E8] font-bold block">
                    Billed To
                  </span>
                  <h4 className="font-display text-base font-bold text-[#141720]">
                    {toName || 'Client Name'}
                  </h4>
                  {toAddress && <p className="text-xs text-[#5C6475] leading-relaxed">{toAddress}</p>}
                  {toEmail && <p className="text-xs text-[#5C6475]">{toEmail}</p>}
                  {toTaxId && <p className="text-[10.5px] font-mono text-[#6355E8]">{toTaxId}</p>}
                </div>
              </div>

              <div className="pt-4 overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="border-b-2 border-[#141720] text-[10px] font-mono font-bold uppercase tracking-wider text-[#141720]">
                      <th className="py-3 px-2">Item / Service</th>
                      <th className="py-3 px-2 text-center">Qty</th>
                      <th className="py-3 px-2 text-right">Unit Price</th>
                      <th className="py-3 px-2 text-right">Tax Rate</th>
                      <th className="py-3 px-2 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80">
                    {items.map((item) => {
                      const q = Number(item.quantity);
                      const p = Number(item.unitPrice);
                      const t = Number(item.taxPercent);
                      const lineValid = !Number.isNaN(q) && q >= 1 && !Number.isNaN(p) && p >= 0;
                      const lineAmt = lineValid ? q * p : 0;
                      return (
                        <tr key={item.id} className="text-[#5C6475]">
                          <td className="py-3 px-2 font-semibold text-[#141720]">
                            {item.description || '—'}
                          </td>
                          <td className="py-3 px-2 text-center font-mono">
                            {Number.isNaN(q) ? '—' : q}
                          </td>
                          <td className="py-3 px-2 text-right font-mono">
                            {Number.isNaN(p) ? '—' : formatAmount(p)}
                          </td>
                          <td className="py-3 px-2 text-right font-mono text-[#8C94A6]">
                            {Number.isNaN(t) ? '—' : `${t}%`}
                          </td>
                          <td className="py-3 px-2 text-right font-mono font-bold text-[#141720]">
                            {lineValid ? formatAmount(lineAmt) : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col sm:flex-row sm:justify-end pt-4">
                <div className="w-full sm:w-72 space-y-2 text-xs">
                  <div className="flex justify-between text-[#5C6475]">
                    <span>Subtotal:</span>
                    <span className="font-mono text-[#141720] font-semibold">{formatAmount(calculations.subtotal)}</span>
                  </div>

                  {calculations.discountAmount > 0 && (
                    <>
                      <div className="flex justify-between text-emerald-700">
                        <span>Discount ({calculations.safeDiscount}%):</span>
                        <span className="font-mono font-semibold">-{formatAmount(calculations.discountAmount)}</span>
                      </div>
                      <div className="flex justify-between text-[#5C6475]">
                        <span>Taxable Amount:</span>
                        <span className="font-mono text-[#141720] font-semibold">{formatAmount(calculations.taxableAmount)}</span>
                      </div>
                    </>
                  )}

                  <div className="flex justify-between text-[#5C6475]">
                    <span>Tax / GST {calculations.discountAmount > 0 ? '(after discount)' : ''}:</span>
                    <span className="font-mono text-[#141720] font-semibold">{formatAmount(calculations.totalTax)}</span>
                  </div>

                  {calculations.safeShipping > 0 && (
                    <div className="flex justify-between text-[#5C6475]">
                      <span>Shipping / Extra Fee:</span>
                      <span className="font-mono text-[#141720] font-semibold">{formatAmount(calculations.safeShipping)}</span>
                    </div>
                  )}

                  <div className="flex justify-between border-t-2 border-[#141720] pt-2 text-sm font-bold text-[#141720]">
                    <span className="font-display">Total Balance Due:</span>
                    <span className="font-mono text-base font-black text-[#6355E8]">
                      {formatAmount(calculations.grandTotal)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200/80 pt-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-[#5C6475]">
                <div>
                  <span className="font-bold text-[#141720] block mb-1 uppercase tracking-wider text-[10px] font-mono">
                    Payment Instructions:
                  </span>
                  <p className="font-mono text-[11px] leading-relaxed text-[#141720]">
                    {paymentTerms || 'Add your bank account or UPI details on the left.'}
                  </p>
                </div>

                <div>
                  <span className="font-bold text-[#141720] block mb-1 uppercase tracking-wider text-[10px] font-mono">
                    Terms &amp; Notes:
                  </span>
                  <p className="leading-relaxed">
                    {notes}
                  </p>
                </div>
              </div>

              <div className="pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[10px] font-mono text-[#8C94A6] border-t border-slate-100">
                <span>Commercial Invoice</span>
                <span>Generated via SamaXon Invoice Generator · https://samaxon.site</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
