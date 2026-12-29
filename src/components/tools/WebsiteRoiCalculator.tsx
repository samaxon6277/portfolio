'use client';

import React, { useState, useMemo } from 'react';
import {
  TrendingUp, DollarSign, Clock, AlertTriangle,
  ArrowRight, RefreshCw, Copy, Check, Info
} from 'lucide-react';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis,
  Tooltip, CartesianGrid, Legend
} from 'recharts';
import CustomSelect from '../CustomSelect';
import CustomSlider from '../ui/CustomSlider';
import FormField from '../ui/FormField';
import CustomInput from '../ui/CustomInput';
import CustomBadge from '../ui/CustomBadge';
import RollingNumber from '../ui/RollingNumber';
import { useCustomUi } from '../../context/CustomUiContext';
import {
  DEFAULT_TOOLS_COPY,
  fetchToolsCopyFromServer,
  getLocalToolsCopy,
  TOOLS_COPY_UPDATED_EVENT,
  ToolsCopyConfig,
} from '../../utils/toolsCopyConfig';

export type BusinessModel = 'ecommerce' | 'leadgen' | 'service' | 'booking' | 'subscription';
export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED';

interface BusinessModelConfig {
  id: BusinessModel;
  name: string;
  unitLabel: string;
  exampleVisitors: string;
  exampleConvRate: string;
  exampleAvgValue: string;
  exampleCost: string;
  exampleUplift: number;
  description: string;
}

const BUSINESS_MODELS: BusinessModelConfig[] = [
  {
    id: 'leadgen',
    name: 'Lead Generation & Inquiries',
    unitLabel: 'Average Deal / Lead Value',
    exampleVisitors: '1200',
    exampleConvRate: '1.5',
    exampleAvgValue: '5000',
    exampleCost: '35000',
    exampleUplift: 25,
    description: 'Qualified inquiries, quote requests, and consultation calls.'
  },
  {
    id: 'ecommerce',
    name: 'E-Commerce / Direct-to-Consumer',
    unitLabel: 'Average Order Value (AOV)',
    exampleVisitors: '10000',
    exampleConvRate: '1.8',
    exampleAvgValue: '2400',
    exampleCost: '95000',
    exampleUplift: 40,
    description: 'Online store orders and product checkouts.'
  },
  {
    id: 'service',
    name: 'Professional Services',
    unitLabel: 'Average Client Value',
    exampleVisitors: '2500',
    exampleConvRate: '1.5',
    exampleAvgValue: '25000',
    exampleCost: '65000',
    exampleUplift: 35,
    description: 'Retainers, consulting contracts, and advisory firms.'
  },
  {
    id: 'booking',
    name: 'Venues, Resorts & Bookings',
    unitLabel: 'Average Booking Value',
    exampleVisitors: '4000',
    exampleConvRate: '2.0',
    exampleAvgValue: '40000',
    exampleCost: '80000',
    exampleUplift: 35,
    description: 'Event venues, hotel stays, and appointment bookings.'
  },
  {
    id: 'subscription',
    name: 'SaaS & Memberships',
    unitLabel: 'Customer Lifetime Value',
    exampleVisitors: '6000',
    exampleConvRate: '2.5',
    exampleAvgValue: '12000',
    exampleCost: '110000',
    exampleUplift: 30,
    description: 'Recurring plans, annual passes, and memberships.'
  }
];

const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
  AED: 'AED '
};

export default function WebsiteRoiCalculator() {
  const { showToast } = useCustomUi();
  const [model, setModel] = useState<BusinessModel>('leadgen');
  const [currency, setCurrency] = useState<CurrencyCode>('INR');

  // Start blank so visitors never mistake example numbers for their own outcome
  const [monthlyVisitors, setMonthlyVisitors] = useState<string>('');
  const [currentConvRate, setCurrentConvRate] = useState<string>('');
  const [avgValue, setAvgValue] = useState<string>('');
  const [projectCost, setProjectCost] = useState<string>('');
  const [expectedUpliftPercent, setExpectedUpliftPercent] = useState<number>(25);
  const [monthlyMaintenance, setMonthlyMaintenance] = useState<string>('0');
  const [timeHorizonMonths, setTimeHorizonMonths] = useState<number>(12);
  const [isExampleLoaded, setIsExampleLoaded] = useState<boolean>(false);

  const [copiedSummary, setCopiedSummary] = useState(false);
  const [toolsCopy, setToolsCopy] = useState<ToolsCopyConfig>(() => getLocalToolsCopy());

  React.useEffect(() => {
    fetchToolsCopyFromServer().then(setToolsCopy);
    const onSync = () => setToolsCopy(getLocalToolsCopy());
    window.addEventListener(TOOLS_COPY_UPDATED_EVENT, onSync);
    return () => window.removeEventListener(TOOLS_COPY_UPDATED_EVENT, onSync);
  }, []);

  const getUpliftQualifier = (pct: number): { key: 'conservative' | 'moderate' | 'optimistic' | 'custom'; label: string } => {
    if (pct <= 15) return { key: 'conservative', label: toolsCopy.roiConservativeLabel || DEFAULT_TOOLS_COPY.roiConservativeLabel };
    if (pct <= 40) return { key: 'moderate', label: toolsCopy.roiModerateLabel || DEFAULT_TOOLS_COPY.roiModerateLabel };
    if (pct <= 100) return { key: 'optimistic', label: toolsCopy.roiOptimisticLabel || DEFAULT_TOOLS_COPY.roiOptimisticLabel };
    return { key: 'custom', label: 'Custom (High)' };
  };

  const scenarioPresets = useMemo(() => ([
    { key: 'conservative' as const, name: toolsCopy.roiConservativeLabel || 'Conservative', upliftPercent: 15 },
    { key: 'moderate' as const, name: toolsCopy.roiModerateLabel || 'Moderate', upliftPercent: 25 },
    { key: 'optimistic' as const, name: toolsCopy.roiOptimisticLabel || 'Optimistic', upliftPercent: 50 },
  ]), [toolsCopy]);

  const currentQualifier = getUpliftQualifier(expectedUpliftPercent);

  const symbol = CURRENCY_SYMBOLS[currency];

  const formatMoney = (amount: number): string => {
    return `${symbol}${Math.round(amount).toLocaleString('en-IN')}`;
  };

  const handleLoadExample = () => {
    const preset = BUSINESS_MODELS.find(m => m.id === model) || BUSINESS_MODELS[0];
    setMonthlyVisitors(preset.exampleVisitors);
    setCurrentConvRate(preset.exampleConvRate);
    setAvgValue(preset.exampleAvgValue);
    setProjectCost(preset.exampleCost);
    setExpectedUpliftPercent(preset.exampleUplift);
    setMonthlyMaintenance('0');
    setIsExampleLoaded(true);
    showToast('Loaded example numbers — replace them with your own for a personalized estimate.', 'info');
  };

  const handleClear = () => {
    setMonthlyVisitors('');
    setCurrentConvRate('');
    setAvgValue('');
    setProjectCost('');
    setExpectedUpliftPercent(25);
    setMonthlyMaintenance('0');
    setIsExampleLoaded(false);
    showToast('Inputs cleared.', 'info');
  };

  const handleModelChange = (newModelId: BusinessModel) => {
    setModel(newModelId);
    if (isExampleLoaded) {
      const preset = BUSINESS_MODELS.find(m => m.id === newModelId);
      if (preset) {
        setMonthlyVisitors(preset.exampleVisitors);
        setCurrentConvRate(preset.exampleConvRate);
        setAvgValue(preset.exampleAvgValue);
        setProjectCost(preset.exampleCost);
        setExpectedUpliftPercent(preset.exampleUplift);
      }
    }
  };

  // Validate required inputs explicitly
  const hasCoreInputs =
    monthlyVisitors.trim() !== '' &&
    currentConvRate.trim() !== '' &&
    avgValue.trim() !== '' &&
    projectCost.trim() !== '';

  const errors = useMemo(() => {
    const vis = Number(monthlyVisitors);
    const conv = Number(currentConvRate);
    const val = Number(avgValue);
    const cost = Number(projectCost);
    const maint = Number(monthlyMaintenance);

    return {
      visitors: monthlyVisitors.trim() !== '' && (Number.isNaN(vis) || vis < 0)
        ? 'Monthly visitors must be 0 or higher.'
        : null,
      convRate: currentConvRate.trim() !== '' && (Number.isNaN(conv) || conv < 0 || conv > 100)
        ? 'Conversion rate must be between 0% and 100%.'
        : null,
      avgValue: avgValue.trim() !== '' && (Number.isNaN(val) || val < 0)
        ? 'Average value must be 0 or higher.'
        : null,
      projectCost: projectCost.trim() !== '' && (Number.isNaN(cost) || cost < 0)
        ? 'Project cost must be 0 or higher.'
        : null,
      maintenance: monthlyMaintenance.trim() !== '' && (Number.isNaN(maint) || maint < 0)
        ? 'Monthly maintenance must be 0 or higher.'
        : null,
    };
  }, [monthlyVisitors, currentConvRate, avgValue, projectCost, monthlyMaintenance]);

  const hasValidationErrors = Boolean(
    errors.visitors || errors.convRate || errors.avgValue || errors.projectCost || errors.maintenance
  );
  const canCalculate = hasCoreInputs && !hasValidationErrors;

  const calculations = useMemo(() => {
    if (!canCalculate) return null;

    const safeVisitors = Math.max(0, Number(monthlyVisitors));
    const safeConvRate = Math.max(0, Math.min(100, Number(currentConvRate)));
    const safeAvgValue = Math.max(0, Number(avgValue));
    const safeProjectCost = Math.max(0, Number(projectCost));
    const safeMaintenance = Math.max(0, Number(monthlyMaintenance || '0'));
    const safeMonths = Math.max(1, timeHorizonMonths);

    const currentMonthlyConversions = safeVisitors * (safeConvRate / 100);
    const currentMonthlyRevenue = currentMonthlyConversions * safeAvgValue;

    const buildOutcome = (key: 'conservative' | 'moderate' | 'optimistic' | 'custom', name: string, appliedUplift: number) => {
      const improvedConvRate = Math.min(100, safeConvRate * (1 + appliedUplift / 100));
      const improvedMonthlyConversions = safeVisitors * (improvedConvRate / 100);
      const additionalMonthlyConversions = Math.max(0, improvedMonthlyConversions - currentMonthlyConversions);

      const additionalMonthlyRevenue = additionalMonthlyConversions * safeAvgValue;
      const totalAdditionalRevenue = additionalMonthlyRevenue * safeMonths;

      const totalInvestment = safeProjectCost + safeMaintenance * safeMonths;
      const netProfit = totalAdditionalRevenue - totalInvestment;
      const roiPercent = totalInvestment > 0 ? (netProfit / totalInvestment) * 100 : 0;

      const monthlyNetCashFlow = additionalMonthlyRevenue - safeMaintenance;
      const breakEvenMonths = monthlyNetCashFlow > 0
        ? Math.max(0.1, safeProjectCost / monthlyNetCashFlow)
        : null;

      return {
        key,
        name,
        upliftPercent: appliedUplift,
        improvedConvRate,
        currentMonthlyConversions,
        improvedMonthlyConversions,
        additionalMonthlyConversions,
        currentMonthlyRevenue,
        additionalMonthlyRevenue,
        totalAdditionalRevenue,
        totalInvestment,
        netProfit,
        roiPercent,
        breakEvenMonths: breakEvenMonths !== null ? Number(breakEvenMonths.toFixed(1)) : null
      };
    };

    const scenarioResults = scenarioPresets.map((preset) =>
      buildOutcome(preset.key, preset.name, preset.upliftPercent)
    );

    const activeResult = buildOutcome(currentQualifier.key, currentQualifier.label, expectedUpliftPercent);

    const chartData = [];
    let cumulativeInvestment = safeProjectCost;
    let cumulativeGrossGain = 0;

    for (let month = 1; month <= safeMonths; month++) {
      cumulativeInvestment += safeMaintenance;
      cumulativeGrossGain += activeResult.additionalMonthlyRevenue;
      chartData.push({
        month: `M${month}`,
        fullMonth: `Month ${month}`,
        investment: Math.round(cumulativeInvestment),
        grossRevenue: Math.round(cumulativeGrossGain)
      });
    }

    return {
      currentMonthlyConversions,
      currentMonthlyRevenue,
      scenarioResults,
      activeResult,
      chartData,
      safeConvRate
    };
  }, [
    canCalculate, monthlyVisitors, currentConvRate, avgValue, projectCost,
    expectedUpliftPercent, monthlyMaintenance, timeHorizonMonths, scenarioPresets, currentQualifier
  ]);

  const activeRes = calculations?.activeResult ?? null;

  const handleCopySummary = () => {
    if (!calculations || !activeRes) return;
    const summaryText = `SamaXon Website ROI Estimate (${model.toUpperCase()})${isExampleLoaded ? ' [EXAMPLE NUMBERS]' : ''}:
--------------------------------------------------
Monthly Visitors: ${Number(monthlyVisitors).toLocaleString()}
Current Conversion Rate: ${calculations.safeConvRate}% (${calculations.currentMonthlyConversions.toFixed(1)} conv/mo)
Average Value: ${formatMoney(Number(avgValue))}
Website Project Cost: ${formatMoney(Number(projectCost))}
Horizon: ${timeHorizonMonths} Months
Scenario: ${activeRes.name} (+${activeRes.upliftPercent.toFixed(0)}% assumed uplift)

ESTIMATED OUTCOMES (based on assumptions):
- Assumed Conversion Rate: ${activeRes.improvedConvRate.toFixed(2)}%
- Extra Conversions / Month: +${activeRes.additionalMonthlyConversions.toFixed(1)}
- Extra Monthly Revenue: ${formatMoney(activeRes.additionalMonthlyRevenue)}
- Total Extra Revenue (${timeHorizonMonths} Mos): ${formatMoney(activeRes.totalAdditionalRevenue)}
- Total Cost (Build + Maintenance): ${formatMoney(activeRes.totalInvestment)}
- Estimated Net Gain: ${formatMoney(activeRes.netProfit)}
- Estimated ROI: ${activeRes.roiPercent.toFixed(0)}%
- Estimated Break-Even: ${activeRes.breakEvenMonths !== null ? `${activeRes.breakEvenMonths} Months` : 'N/A'}

Note: Estimates only — actual results depend on market, offer, and traffic quality.
Generated via https://samaxon.site/tools/roi-calculator`;

    navigator.clipboard.writeText(summaryText);
    setCopiedSummary(true);
    showToast('ROI estimate copied.', 'success');
    setTimeout(() => setCopiedSummary(false), 3000);
  };

  return (
    <div className="space-y-6 text-left scroll-mt-28" id="website-roi-calculator-tool">
      {/* Compact context bar (no duplicate H2 repeating the page hero H1) */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#F6F7FA] border border-slate-200/80">
        <div className="flex flex-wrap items-center gap-2.5">
          <CustomBadge variant="gold" size="md" icon={<TrendingUp className="w-3 h-3" />}>
            Estimate Calculator
          </CustomBadge>
          <span className="text-[11px] font-medium text-[#5C6475]">
            {toolsCopy.roiContextLine}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left Column: Inputs */}
        <div className="lg:col-span-5 min-w-0 relative soft-card-elevated p-5 sm:p-8 space-y-6 scroll-mt-28">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-4">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#6355E8] font-bold">Your Inputs</span>
              <h3 className="font-display text-lg font-bold text-[#141720]">Business Assumptions</h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleLoadExample}
                className="soft-pill-secondary px-3 py-1.5 text-xs font-bold cursor-pointer"
              >
                Load Example
              </button>
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear inputs"
                className="soft-pill-secondary px-2.5 py-1.5 text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          <FormField label="Business Model" description="Adjusts labels and example numbers">
            <CustomSelect
              value={model}
              onChange={(val) => handleModelChange(val as BusinessModel)}
              options={BUSINESS_MODELS.map(m => ({
                value: m.id,
                label: m.name,
                sublabel: m.description
              }))}
            />
          </FormField>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Currency">
              <CustomSelect
                value={currency}
                onChange={(val) => setCurrency(val as CurrencyCode)}
                options={[
                  { value: 'INR', label: 'INR (₹)' },
                  { value: 'USD', label: 'USD ($)' },
                  { value: 'EUR', label: 'EUR (€)' },
                  { value: 'GBP', label: 'GBP (£)' },
                  { value: 'AED', label: 'AED' }
                ]}
              />
            </FormField>

            <FormField label="Time Period">
              <CustomSelect
                value={String(timeHorizonMonths)}
                onChange={(val) => setTimeHorizonMonths(Number(val))}
                options={[
                  { value: '6', label: '6 Months' },
                  { value: '12', label: '12 Months' },
                  { value: '24', label: '24 Months' },
                  { value: '36', label: '36 Months' }
                ]}
              />
            </FormField>
          </div>

          <div className="space-y-4 pt-2">
            <FormField label="Monthly Website Visitors" description="Unique visitors per month" required>
              <CustomInput
                type="number"
                value={monthlyVisitors}
                aria-invalid={Boolean(errors.visitors)}
                onChange={(e) => { setMonthlyVisitors(e.target.value); setIsExampleLoaded(false); }}
                placeholder="e.g. 1200"
              />
              {errors.visitors && <p className="text-xs text-rose-600 mt-1">{errors.visitors}</p>}
            </FormField>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Current Conversion Rate (%)" description="0% to 100%" required>
                <CustomInput
                  type="number"
                  step="0.1"
                  value={currentConvRate}
                  aria-invalid={Boolean(errors.convRate)}
                  onChange={(e) => { setCurrentConvRate(e.target.value); setIsExampleLoaded(false); }}
                  placeholder="e.g. 1.5"
                />
                {errors.convRate && <p className="text-xs text-rose-600 mt-1">{errors.convRate}</p>}
              </FormField>

              <FormField label={BUSINESS_MODELS.find(m => m.id === model)?.unitLabel || 'Average Deal Value'} description={`Value in ${currency}`} required>
                <CustomInput
                  type="number"
                  value={avgValue}
                  aria-invalid={Boolean(errors.avgValue)}
                  onChange={(e) => { setAvgValue(e.target.value); setIsExampleLoaded(false); }}
                  placeholder="e.g. 5000"
                />
                {errors.avgValue && <p className="text-xs text-rose-600 mt-1">{errors.avgValue}</p>}
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Website Project Cost" description="One-time build cost" required>
                <CustomInput
                  type="number"
                  value={projectCost}
                  aria-invalid={Boolean(errors.projectCost)}
                  onChange={(e) => { setProjectCost(e.target.value); setIsExampleLoaded(false); }}
                  placeholder="e.g. 35000"
                />
                {errors.projectCost && <p className="text-xs text-rose-600 mt-1">{errors.projectCost}</p>}
              </FormField>

              <FormField label="Monthly Maintenance" description="Optional ongoing cost">
                <CustomInput
                  type="number"
                  value={monthlyMaintenance}
                  aria-invalid={Boolean(errors.maintenance)}
                  onChange={(e) => { setMonthlyMaintenance(e.target.value); setIsExampleLoaded(false); }}
                  placeholder="0"
                />
                {errors.maintenance && <p className="text-xs text-rose-600 mt-1">{errors.maintenance}</p>}
              </FormField>
            </div>

            <div className="pt-2">
              <CustomSlider
                min={5}
                max={450}
                step={5}
                value={expectedUpliftPercent}
                onChange={setExpectedUpliftPercent}
                label={`Expected Conversion Uplift (${currentQualifier.label})`}
                unit="%"
                minLabel="+5%"
                maxLabel="+450%"
              />
              {canCalculate && calculations && (
                <p className="text-[11px] text-[#5C6475] mt-1.5">
                  At +{expectedUpliftPercent}% uplift, conversion rate becomes{' '}
                  <strong className="text-[#141720]">
                    {Math.min(100, calculations.safeConvRate * (1 + expectedUpliftPercent / 100)).toFixed(2)}%
                  </strong>{' '}
                  (from {calculations.safeConvRate}%).
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Estimates & Chart */}
        <div className="lg:col-span-7 min-w-0 relative space-y-6">
          {isExampleLoaded && (
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5 leading-relaxed">
              <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span className="min-w-0"><strong>Example numbers — enter yours</strong> in the form to see an estimate for your own website.</span>
            </div>
          )}

          {!canCalculate || !calculations || !activeRes ? (
            <div className="soft-card-elevated p-10 text-center space-y-4">
              {hasValidationErrors ? (
                <>
                  <AlertTriangle className="w-8 h-8 text-rose-500 mx-auto" />
                  <h4 className="font-display font-bold text-lg text-[#141720]">Fix the highlighted input values</h4>
                  <p className="text-xs text-[#5C6475] max-w-md mx-auto">
                    Conversion rate must be between 0% and 100%, and visitors, values, and costs must be 0 or higher.
                  </p>
                </>
              ) : (
                <>
                  <TrendingUp className="w-8 h-8 text-[#6355E8] mx-auto" />
                  <h4 className="font-display font-bold text-lg text-[#141720]">Enter your numbers to see your estimate</h4>
                  <p className="text-xs text-[#5C6475] max-w-md mx-auto">
                    Fill in monthly visitors, current conversion rate, average value, and project cost on the left — or click <strong>Load Example</strong> to try it out first.
                  </p>
                  <button
                    type="button"
                    onClick={handleLoadExample}
                    className="soft-pill-primary px-5 py-2.5 text-xs font-bold cursor-pointer"
                  >
                    Load Example Numbers
                  </button>
                </>
              )}
            </div>
          ) : (
            <>
              {/* Scenario Tabs (3 equal columns — fits 360px mobile cleanly without clipping) */}
              <div className="bg-[#E9ECF1] border border-slate-200/70 rounded-2xl p-1 sm:p-1.5 grid grid-cols-3 gap-1 sm:gap-1.5 w-full">
                {calculations.scenarioResults.map((sc) => {
                  const isSelected = expectedUpliftPercent === sc.upliftPercent;
                  return (
                    <button
                      key={sc.key}
                      type="button"
                      onClick={() => setExpectedUpliftPercent(sc.upliftPercent)}
                      className={`min-w-0 py-2 sm:py-2.5 px-1 sm:px-3 rounded-xl text-[11px] sm:text-xs font-bold transition-all duration-200 cursor-pointer text-center select-none ${
                        isSelected
                          ? 'bg-white text-[#6355E8] shadow-xs border border-slate-200/60'
                          : 'text-[#5C6475] hover:text-[#141720]'
                      }`}
                    >
                      <span className="block capitalize leading-tight">{sc.name}</span>
                      <span className={`text-[10px] font-mono block leading-tight mt-0.5 whitespace-nowrap ${isSelected ? 'text-[#6355E8]' : 'text-[#6E7789]'}`}>
                        +{sc.upliftPercent.toFixed(0)}%
                        <span className="hidden sm:inline"> uplift</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Primary Estimate Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="soft-card-elevated p-5 flex flex-col justify-between space-y-3 border-indigo-200/80 bg-indigo-50/40">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#6355E8] font-bold">
                      Estimated ROI
                    </span>
                    <TrendingUp className="w-4 h-4 text-[#6355E8]" />
                  </div>
                  <div>
                    <span className="text-3xl font-display font-black text-[#141720] tabular-nums">
                      <RollingNumber value={Math.round(activeRes.roiPercent)} suffix="%" />
                    </span>
                    <span className="text-[11px] text-[#5C6475] block mt-0.5">
                      Estimate over {timeHorizonMonths} months
                    </span>
                  </div>
                </div>

                <div className="soft-card-elevated p-5 flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#5C6475] font-bold">
                      Estimated Net Gain
                    </span>
                    <DollarSign className="w-4 h-4 text-[#6355E8]" />
                  </div>
                  <div>
                    <span className={`text-2xl font-display font-black tabular-nums ${activeRes.netProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                      <RollingNumber value={Math.round(activeRes.netProfit)} prefix={symbol} />
                    </span>
                    <span className="text-[11px] text-[#8C94A6] block mt-0.5">
                      Extra revenue minus total cost
                    </span>
                  </div>
                </div>

                <div className="soft-card-elevated p-5 flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#5C6475] font-bold">
                      Estimated Break-Even
                    </span>
                    <Clock className="w-4 h-4 text-[#6355E8]" />
                  </div>
                  <div>
                    <span className="text-2xl font-display font-black text-[#141720] tabular-nums">
                      {activeRes.breakEvenMonths !== null ? (
                        <RollingNumber value={activeRes.breakEvenMonths} suffix=" Mos" decimals={1} />
                      ) : (
                        'N/A'
                      )}
                    </span>
                    <span className="text-[11px] text-[#8C94A6] block mt-0.5">
                      {activeRes.breakEvenMonths !== null ? 'Based on assumed uplift' : 'No net positive monthly gain'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Trajectory Chart */}
              <div className="soft-card-elevated p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200/70 pb-3">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#6355E8] font-bold">Estimate Chart</span>
                    <h4 className="font-display text-sm font-bold text-[#141720]">Cumulative Extra Revenue vs Total Cost</h4>
                  </div>
                  <span className="text-[10px] font-mono text-[#5C6475] font-bold">
                    {activeRes.name} (+{activeRes.upliftPercent.toFixed(0)}%)
                  </span>
                </div>

                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      key={`${currentQualifier.key}-${timeHorizonMonths}-${currency}`}
                      data={calculations.chartData}
                      margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="indigoGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6355E8" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#6355E8" stopOpacity={0.0} />
                        </linearGradient>
                        <linearGradient id="slateGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#64748B" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="#64748B" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis
                        dataKey="month"
                        interval={timeHorizonMonths <= 12 ? 0 : 'preserveStartEnd'}
                        tick={{ fontSize: 10, fill: '#5C6475' }}
                      />
                      <YAxis
                        tick={{ fontSize: 10, fill: '#5C6475' }}
                        tickFormatter={(val) => `${symbol}${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
                      />
                      <Tooltip
                        trigger="hover"
                        wrapperStyle={{ pointerEvents: 'none', zIndex: 20 }}
                        labelFormatter={(_, payload) => payload?.[0]?.payload?.fullMonth || ''}
                        formatter={(value: any, name: any) => [
                          formatMoney(Number(value)),
                          name === 'grossRevenue' ? 'Cumulative Extra Revenue' : 'Cumulative Cost'
                        ]}
                        contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', borderRadius: 12, color: '#141720', fontSize: 12, boxShadow: '0 8px 24px -6px rgba(23,26,36,0.12)' }}
                      />
                      <Legend
                        verticalAlign="top"
                        height={36}
                        formatter={(value) => (
                          <span className="text-[11px] font-semibold text-[#141720]">
                            {value === 'grossRevenue' ? 'Cumulative Extra Revenue' : 'Cumulative Cost'}
                          </span>
                        )}
                      />
                      <Area type="monotone" dataKey="grossRevenue" stroke="#6355E8" strokeWidth={2.5} fillOpacity={1} fill="url(#indigoGradient)" />
                      <Area type="monotone" dataKey="investment" stroke="#64748B" strokeWidth={2} strokeDasharray="4 4" fillOpacity={1} fill="url(#slateGradient)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Breakdown */}
              <div className="soft-card-elevated p-6 space-y-4">
                <h4 className="font-display text-sm font-bold text-[#141720] border-b border-slate-200/70 pb-2">
                  Monthly &amp; Total Estimate Breakdown
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3.5 bg-[#F6F7FA] border border-slate-200/80 rounded-xl space-y-2">
                    <div className="flex justify-between text-[#5C6475]">
                      <span>Current Conversions / Mo:</span>
                      <strong className="text-[#141720]">{calculations.currentMonthlyConversions.toFixed(1)}</strong>
                    </div>
                    <div className="flex justify-between text-[#5C6475]">
                      <span>Estimated Extra / Mo:</span>
                      <strong className="text-[#6355E8]">+{activeRes.additionalMonthlyConversions.toFixed(1)} / mo</strong>
                    </div>
                    <div className="flex justify-between border-t border-slate-200/70 pt-1.5 font-bold">
                      <span className="text-[#141720]">New Estimated Total:</span>
                      <span className="text-[#141720]">{activeRes.improvedMonthlyConversions.toFixed(1)} / mo</span>
                    </div>
                  </div>

                  <div className="p-3.5 bg-[#F6F7FA] border border-slate-200/80 rounded-xl space-y-2">
                    <div className="flex justify-between text-[#5C6475]">
                      <span>Current Monthly Revenue:</span>
                      <strong className="text-[#141720]">{formatMoney(calculations.currentMonthlyRevenue)}</strong>
                    </div>
                    <div className="flex justify-between text-[#5C6475]">
                      <span>Estimated Extra / Mo:</span>
                      <strong className="text-emerald-700">+{formatMoney(activeRes.additionalMonthlyRevenue)}</strong>
                    </div>
                    <div className="flex justify-between border-t border-slate-200/70 pt-1.5 font-bold">
                      <span className="text-[#141720]">Total Extra ({timeHorizonMonths} Mo):</span>
                      <span className="text-[#141720]">{formatMoney(activeRes.totalAdditionalRevenue)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200/70">
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="soft-pill-primary px-4 py-2.5 text-xs font-bold uppercase tracking-wider cursor-pointer flex items-center gap-2"
                  >
                    {copiedSummary ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedSummary ? 'Copied' : 'Copy Estimate Summary'}</span>
                  </button>

                  <a
                    href="/service-request"
                    className="soft-pill-secondary px-4 py-2.5 text-xs font-bold uppercase tracking-wider cursor-pointer flex items-center gap-1.5"
                  >
                    <span>Discuss Your Website</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </>
          )}

          <div className="p-4 bg-[#F6F7FA] border border-slate-200/80 rounded-2xl flex items-start gap-3 text-xs text-[#5C6475] leading-relaxed">
            <Info className="w-4 h-4 text-[#6355E8] shrink-0 mt-0.5" />
            <div>
              <strong className="text-[#141720] block mb-0.5">Important Note:</strong>
              {toolsCopy.roiDisclaimerNote}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
