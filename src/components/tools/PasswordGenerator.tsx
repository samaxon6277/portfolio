'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { 
  KeyRound, Copy, RefreshCw, Download, ShieldCheck, Eye, EyeOff, 
  Sparkles, Check, AlertCircle, Lock, Sliders, ChevronDown, ChevronUp, FileText, Trash2
} from 'lucide-react';
import { useCustomUi } from '../../context/CustomUiContext';
import { PASSPHRASE_DICTIONARY } from '../../utils/wordList';
import CustomSlider from '../ui/CustomSlider';
import CustomCheckbox from '../ui/CustomCheckbox';
import CustomSelect from '../ui/CustomSelect';

type PasswordMode = 'random' | 'passphrase';
type PasswordStrength = 'Weak' | 'Moderate' | 'Strong' | 'Very strong';

interface PasswordItem {
  id: string;
  value: string;
  strength: PasswordStrength;
  entropyBits: number;
}

const AMBIGUOUS_CHARS = new Set(['l', '1', 'I', 'O', '0', 'o', '|', '`', "'", '"']);

export default function PasswordGenerator() {
  const { showToast, showAlert } = useCustomUi();
  
  // Mode selection
  const [mode, setMode] = useState<PasswordMode>('random');
  
  // Random Password Options
  const [length, setLength] = useState<number>(16);
  const [useUppercase, setUseUppercase] = useState<boolean>(true);
  const [useLowercase, setUseLowercase] = useState<boolean>(true);
  const [useNumbers, setUseNumbers] = useState<boolean>(true);
  const [useSymbols, setUseSymbols] = useState<boolean>(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState<boolean>(false);
  const [avoidRepeated, setAvoidRepeated] = useState<boolean>(false);
  const [batchCount, setBatchCount] = useState<number>(1);
  
  // Passphrase Options
  const [wordCount, setWordCount] = useState<number>(4);
  const [separator, setSeparator] = useState<string>('-');
  const [capitalization, setCapitalization] = useState<'title' | 'lower' | 'upper'>('title');
  const [includeNumber, setIncludeNumber] = useState<boolean>(true);
  const [includeSymbol, setIncludeSymbol] = useState<boolean>(false);

  // Results State
  const [passwords, setPasswords] = useState<PasswordItem[]>([]);
  const [showValues, setShowValues] = useState<boolean>(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Cryptographically secure random integer in [0, max)
  const getSecureRandomInt = (max: number): number => {
    if (max <= 0) return 0;
    const array = new Uint32Array(1);
    const maxUint32 = 0xFFFFFFFF;
    const limit = maxUint32 - (maxUint32 % max);
    let randomVal = 0;
    do {
      window.crypto.getRandomValues(array);
      randomVal = array[0];
    } while (randomVal >= limit);
    return randomVal % max;
  };

  // Calculate password strength
  const evaluateStrength = (pwd: string, poolSize: number): { strength: PasswordStrength; bits: number } => {
    if (!pwd) return { strength: 'Weak', bits: 0 };
    const entropy = Math.round(pwd.length * (Math.log2(Math.max(poolSize, 2))));
    
    if (entropy < 40 || pwd.length < 8) {
      return { strength: 'Weak', bits: entropy };
    } else if (entropy < 60 || pwd.length < 12) {
      return { strength: 'Moderate', bits: entropy };
    } else if (entropy < 90 || pwd.length < 16) {
      return { strength: 'Strong', bits: entropy };
    } else {
      return { strength: 'Very strong', bits: entropy };
    }
  };

  // Generate single random password
  const generateRandomPassword = (): PasswordItem | null => {
    let charPool = '';
    const uppercaseChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowercaseChars = 'abcdefghijklmnopqrstuvwxyz';
    const numberChars = '0123456789';
    const symbolChars = '!@#$%^&*()_+-=[]{}|;:,.<>?';

    const requiredChars: string[] = [];

    if (useUppercase) {
      const pool = excludeAmbiguous ? uppercaseChars.split('').filter(c => !AMBIGUOUS_CHARS.has(c)).join('') : uppercaseChars;
      charPool += pool;
      if (pool.length > 0) requiredChars.push(pool[getSecureRandomInt(pool.length)]);
    }
    if (useLowercase) {
      const pool = excludeAmbiguous ? lowercaseChars.split('').filter(c => !AMBIGUOUS_CHARS.has(c)).join('') : lowercaseChars;
      charPool += pool;
      if (pool.length > 0) requiredChars.push(pool[getSecureRandomInt(pool.length)]);
    }
    if (useNumbers) {
      const pool = excludeAmbiguous ? numberChars.split('').filter(c => !AMBIGUOUS_CHARS.has(c)).join('') : numberChars;
      charPool += pool;
      if (pool.length > 0) requiredChars.push(pool[getSecureRandomInt(pool.length)]);
    }
    if (useSymbols) {
      const pool = excludeAmbiguous ? symbolChars.split('').filter(c => !AMBIGUOUS_CHARS.has(c)).join('') : symbolChars;
      charPool += pool;
      if (pool.length > 0) requiredChars.push(pool[getSecureRandomInt(pool.length)]);
    }

    if (!charPool) {
      setErrorMessage('Please select at least one character set (Uppercase, Lowercase, Numbers, or Symbols).');
      return null;
    }

    if (avoidRepeated && length > charPool.length) {
      setErrorMessage(`Cannot avoid repeated characters with length ${length}: only ${charPool.length} unique characters are available in the selected sets. Reduce length to ${charPool.length} or allow repeated characters.`);
      return null;
    }

    setErrorMessage(null);

    let result = '';
    const poolArray = charPool.split('');
    const usedChars = new Set<string>();

    // First, guarantee at least one char from each selected category
    for (const ch of requiredChars) {
      result += ch;
      if (avoidRepeated) usedChars.add(ch);
    }

    // Fill the remainder
    while (result.length < length) {
      let candidate = poolArray[getSecureRandomInt(poolArray.length)];
      if (avoidRepeated) {
        let attempts = 0;
        while (usedChars.has(candidate) && attempts < 100) {
          candidate = poolArray[getSecureRandomInt(poolArray.length)];
          attempts++;
        }
        usedChars.add(candidate);
      }
      result += candidate;
    }

    // Cryptographic shuffle (Fisher-Yates)
    const chars = result.split('');
    for (let i = chars.length - 1; i > 0; i--) {
      const j = getSecureRandomInt(i + 1);
      const temp = chars[i];
      chars[i] = chars[j];
      chars[j] = temp;
    }
    const finalPassword = chars.join('');

    const { strength, bits } = evaluateStrength(finalPassword, charPool.length);
    return {
      id: `${Date.now()}-${getSecureRandomInt(100000)}`,
      value: finalPassword,
      strength,
      entropyBits: bits
    };
  };

  // Generate single passphrase
  const generatePassphrase = (): PasswordItem | null => {
    if (!PASSPHRASE_DICTIONARY || PASSPHRASE_DICTIONARY.length === 0) {
      setErrorMessage('Dictionary is not available for passphrase generation.');
      return null;
    }

    setErrorMessage(null);
    const chosenWords: string[] = [];

    for (let i = 0; i < wordCount; i++) {
      let word = PASSPHRASE_DICTIONARY[getSecureRandomInt(PASSPHRASE_DICTIONARY.length)];
      if (capitalization === 'title') {
        word = word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
      } else if (capitalization === 'upper') {
        word = word.toUpperCase();
      } else {
        word = word.toLowerCase();
      }
      chosenWords.push(word);
    }

    let finalPhrase = chosenWords.join(separator);

    if (includeNumber) {
      const num = getSecureRandomInt(100);
      finalPhrase += `${separator}${num}`;
    }

    if (includeSymbol) {
      const symList = ['!', '@', '#', '$', '%', '*', '?'];
      const sym = symList[getSecureRandomInt(symList.length)];
      finalPhrase += `${sym}`;
    }

    const effectivePool = PASSPHRASE_DICTIONARY.length;
    const entropy = Math.round(wordCount * Math.log2(effectivePool) + (includeNumber ? 6.6 : 0) + (includeSymbol ? 2.8 : 0));
    
    let strength: PasswordStrength = 'Strong';
    if (entropy < 45) strength = 'Moderate';
    else if (entropy >= 75) strength = 'Very strong';

    return {
      id: `${Date.now()}-${getSecureRandomInt(100000)}`,
      value: finalPhrase,
      strength,
      entropyBits: entropy
    };
  };

  // Generate primary action
  const handleGenerate = useCallback(() => {
    const list: PasswordItem[] = [];
    const count = Math.min(Math.max(batchCount, 1), 10);

    for (let i = 0; i < count; i++) {
      const item = mode === 'random' ? generateRandomPassword() : generatePassphrase();
      if (item) list.push(item);
      else break;
    }

    setPasswords(list);
  }, [
    mode, length, useUppercase, useLowercase, useNumbers, useSymbols, 
    excludeAmbiguous, avoidRepeated, batchCount, wordCount, separator, 
    capitalization, includeNumber, includeSymbol
  ]);

  // Initial generation on load
  useEffect(() => {
    handleGenerate();
  }, [handleGenerate]);

  // Copy handler
  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      showToast('Copied to clipboard.', 'success');
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      showToast('Failed to copy. Please copy manually.', 'error');
    }
  };

  // Copy all
  const handleCopyAll = async () => {
    if (passwords.length === 0) return;
    const allText = passwords.map(p => p.value).join('\n');
    try {
      await navigator.clipboard.writeText(allText);
      showToast('All passwords copied to clipboard.', 'success');
    } catch {
      showToast('Failed to copy. Please copy manually.', 'error');
    }
  };

  // Download plain text with warning
  const handleDownloadTxt = () => {
    if (passwords.length === 0) return;
    
    showAlert({
      title: 'Security Notice',
      message: 'Downloaded passwords will be stored as unencrypted plain text on your device. Do not share this file or store it in insecure cloud folders.',
      buttonText: 'I Understand & Download'
    });

    const content = passwords.map((p, idx) => `Password ${idx + 1} (${p.strength}, ~${p.entropyBits} bits entropy):\n${p.value}\n`).join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `passwords-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Reset
  const handleReset = () => {
    setPasswords([]);
    setErrorMessage(null);
    handleGenerate();
    showToast('Generator reset to default settings.', 'info');
  };

  // Color badge for strength
  const getStrengthBadge = (strength: PasswordStrength) => {
    switch (strength) {
      case 'Weak':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'Moderate':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Strong':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Very strong':
        return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  return (
    <div className="space-y-8 text-left max-w-4xl mx-auto" id="password-generator-tool">
      {/* 1. Header & Privacy Note */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="p-2.5 bg-[#5146D6]/10 text-[#5146D6] border border-[#5146D6]/20 rounded-xl shadow-xs">
            <KeyRound className="w-5 h-5" />
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#1A1D24] font-display">
            Password Generator
          </h2>
        </div>
        <p className="text-sm sm:text-base text-[#5C6475]">
          Generate strong random passwords and memorable passphrases locally in your browser with cryptographically secure randomness.
        </p>
        <div className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50/80 border border-emerald-200 px-3 py-1.5 rounded-xl w-fit">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Generated locally in your browser. Passwords are never sent to a server, logged, or saved.</span>
        </div>
      </div>

      {/* 2. Workspace Card */}
      <div className="soft-bento-card p-6 sm:p-8 space-y-6">
        
        {/* Mode Selector */}
        <div className="flex items-center justify-between border-b border-[#E1E5EC] pb-5 flex-wrap gap-4">
          <span className="text-xs font-mono uppercase tracking-wider font-bold text-[#5C6475]">
            Generation Mode
          </span>
          <div className="inline-flex p-1 bg-[#E9ECF1] rounded-xl border border-[#D5DAE4]">
            <button
              type="button"
              onClick={() => { setMode('random'); setErrorMessage(null); }}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                mode === 'random' 
                  ? 'soft-pill-primary' 
                  : 'text-[#5C6475] hover:text-[#1A1D24]'
              }`}
            >
              Random Password
            </button>
            <button
              type="button"
              onClick={() => { setMode('passphrase'); setErrorMessage(null); }}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                mode === 'passphrase' 
                  ? 'soft-pill-primary' 
                  : 'text-[#5C6475] hover:text-[#1A1D24]'
              }`}
            >
              Memorable Passphrase
            </button>
          </div>
        </div>

        {/* Primary Result Preview Box */}
        {passwords.length > 0 && (
          <div className="soft-card-elevated p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-0.5 text-xs font-bold font-mono border rounded-full ${getStrengthBadge(passwords[0].strength)}`}>
                  {passwords[0].strength}
                </span>
                <span className="text-xs text-[#5C6475] font-mono">
                  ~{passwords[0].entropyBits} bits entropy
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowValues(!showValues)}
                  className="p-1.5 text-[#5C6475] hover:text-[#1A1D24] hover:bg-[#E9ECF1] rounded-md transition-colors cursor-pointer"
                  aria-label={showValues ? 'Hide password' : 'Show password'}
                >
                  {showValues ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 bg-[#E9ECF1] border border-[#D5DAE4] rounded-xl p-3 shadow-inner">
              <span className={`font-mono text-base sm:text-lg tracking-wide break-all select-all ${
                showValues ? 'text-[#1A1D24] font-semibold' : 'text-[#8E96A8] tracking-widest'
              }`}>
                {showValues ? passwords[0].value : '••••••••••••••••'}
              </span>
              <button
                type="button"
                onClick={() => handleCopy(passwords[0].value, passwords[0].id)}
                className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 soft-pill-primary text-xs font-bold rounded-lg transition-colors cursor-pointer"
              >
                {copiedId === passwords[0].id ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedId === passwords[0].id ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Error Notification if settings are impossible */}
        {errorMessage && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 text-red-800 text-sm" role="alert">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div className="space-y-2">
              <p className="font-bold">Cannot Generate Password</p>
              <p>{errorMessage}</p>
              {mode === 'random' && avoidRepeated && (
                <button
                  type="button"
                  onClick={() => setAvoidRepeated(false)}
                  className="px-3 py-1.5 rounded-lg bg-white border border-red-200 text-red-700 hover:bg-red-100 text-xs font-bold cursor-pointer"
                >
                  Allow repeated characters
                </button>
              )}
            </div>
          </div>
        )}

        {/* Basic Configuration Controls */}
        {mode === 'random' ? (
          <div className="space-y-5">
            {/* Length Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-sm">
                <span className="font-bold text-[#1A1D24]">
                  Password Length: <span className="font-mono text-[#5146D6] text-base">{length}</span> characters
                </span>
                <span className="text-xs text-[#5C6475] font-mono">Range: 8 - 64</span>
              </div>
              <CustomSlider
                id="pwd-length"
                min={8}
                max={64}
                value={length}
                onChange={setLength}
              />
            </div>

            {/* Character Set Toggles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="soft-card-elevated p-3">
                <CustomCheckbox
                  id="pwd-uppercase"
                  checked={useUppercase}
                  onChange={setUseUppercase}
                  label="Uppercase Letters"
                  description="A B C D E ..."
                />
              </div>

              <div className="soft-card-elevated p-3">
                <CustomCheckbox
                  id="pwd-lowercase"
                  checked={useLowercase}
                  onChange={setUseLowercase}
                  label="Lowercase Letters"
                  description="a b c d e ..."
                />
              </div>

              <div className="soft-card-elevated p-3">
                <CustomCheckbox
                  id="pwd-numbers"
                  checked={useNumbers}
                  onChange={setUseNumbers}
                  label="Numbers"
                  description="0 1 2 3 4 5 6 7 8 9"
                />
              </div>

              <div className="soft-card-elevated p-3">
                <CustomCheckbox
                  id="pwd-symbols"
                  checked={useSymbols}
                  onChange={setUseSymbols}
                  label="Symbols"
                  description="! @ # $ % ^ & * ..."
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Passphrase Word Count */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-sm">
                <span className="font-bold text-[#1A1D24]">
                  Number of Words: <span className="font-mono text-[#5146D6] text-base">{wordCount}</span>
                </span>
                <span className="text-xs text-[#5C6475] font-mono">Recommended: 4 - 6</span>
              </div>
              <CustomSlider
                id="passphrase-words"
                min={3}
                max={8}
                value={wordCount}
                onChange={setWordCount}
              />
            </div>

            {/* Separator & Capitalization */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-[#1A1D24] block">Word Separator</span>
                <CustomSelect
                  value={separator}
                  onChange={setSeparator}
                  options={[
                    { value: '-', label: 'Hyphen (-)' },
                    { value: '_', label: 'Underscore (_)' },
                    { value: ' ', label: 'Space ( )' },
                    { value: '.', label: 'Period (.)' }
                  ]}
                />
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-bold text-[#1A1D24] block">Capitalization</span>
                <CustomSelect
                  value={capitalization}
                  onChange={(v) => setCapitalization(v as 'title' | 'lower' | 'upper')}
                  options={[
                    { value: 'title', label: 'Title Case (Word-Word)' },
                    { value: 'lower', label: 'lowercase (word-word)' },
                    { value: 'upper', label: 'UPPERCASE (WORD-WORD)' }
                  ]}
                />
              </div>
            </div>

            {/* Passphrase extras */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="soft-card-elevated p-3">
                <CustomCheckbox
                  id="passphrase-number"
                  checked={includeNumber}
                  onChange={setIncludeNumber}
                  label="Append Random Number"
                  description="e.g., -42"
                />
              </div>

              <div className="soft-card-elevated p-3">
                <CustomCheckbox
                  id="passphrase-symbol"
                  checked={includeSymbol}
                  onChange={setIncludeSymbol}
                  label="Append Special Symbol"
                  description="e.g., # or !"
                />
              </div>
            </div>
          </div>
        )}

        {/* Advanced Settings Expandable */}
        <div className="border-t border-[#E1E5EC] pt-4">
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center gap-2 text-xs font-bold text-[#5C6475] hover:text-[#1A1D24] cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5 text-[#5146D6]" />
            <span>Advanced Controls</span>
            {showAdvanced ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showAdvanced && (
            <div className="mt-4 p-4 soft-card-elevated space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {mode === 'random' && (
                  <>
                    <CustomCheckbox
                      id="pwd-exclude-ambiguous"
                      checked={excludeAmbiguous}
                      onChange={setExcludeAmbiguous}
                      label="Exclude ambiguous characters (l, 1, I, O, 0, |)"
                    />

                    <CustomCheckbox
                      id="pwd-avoid-repeated"
                      checked={avoidRepeated}
                      onChange={setAvoidRepeated}
                      label="Avoid repeated characters in password"
                    />
                  </>
                )}

                <div className="space-y-1">
                  <span className="font-bold text-[#1A1D24] block">
                    Generate Multiple Passwords
                  </span>
                  <CustomSelect
                    value={String(batchCount)}
                    onChange={(val) => setBatchCount(parseInt(val, 10))}
                    options={[
                      { value: '1', label: '1 password' },
                      { value: '3', label: '3 passwords' },
                      { value: '5', label: '5 passwords' },
                      { value: '10', label: '10 passwords' }
                    ]}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Primary Action Button */}
        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
          <button
            type="button"
            onClick={handleGenerate}
            className="w-full sm:flex-1 py-3.5 px-6 soft-pill-primary text-sm font-bold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Generate Password</span>
          </button>

          {passwords.length > 1 && (
            <button
              type="button"
              onClick={handleCopyAll}
              className="w-full sm:w-auto py-3.5 px-5 soft-pill-secondary text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Copy className="w-4 h-4" />
              <span>Copy All ({passwords.length})</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleDownloadTxt}
            disabled={passwords.length === 0 || Boolean(errorMessage)}
            className="w-full sm:w-auto py-3.5 px-5 soft-pill-secondary disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
            aria-label="Download plain text file"
          >
            <Download className="w-4 h-4" />
            <span>Download TXT</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="p-3.5 text-[#8E96A8] hover:text-[#1A1D24] hover:bg-[#E9ECF1] rounded-xl transition-colors cursor-pointer"
            aria-label="Reset generator"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        {/* Multiple Passwords Batch List */}
        {passwords.length > 1 && (
          <div className="space-y-3 pt-4 border-t border-[#E1E5EC]">
            <h3 className="text-xs font-mono uppercase tracking-wider font-bold text-[#5C6475]">
              Generated Batch ({passwords.length})
            </h3>
            <div className="space-y-2">
              {passwords.map((p, idx) => (
                <div key={p.id} className="flex items-center justify-between p-3 soft-card-elevated text-xs">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <span className="font-mono text-[#8E96A8] font-bold w-5">{idx + 1}.</span>
                    <span className="font-mono font-medium text-[#1A1D24] truncate">
                      {showValues ? p.value : '••••••••••••••••'}
                    </span>
                    <span className={`hidden sm:inline px-2 py-0.5 font-mono text-[10px] rounded-full border ${getStrengthBadge(p.strength)}`}>
                      {p.strength}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(p.value, p.id)}
                    className="shrink-0 flex items-center gap-1 soft-pill-secondary px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                  >
                    {copiedId === p.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === p.id ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 3. Usage Tips & Security Advice */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 soft-card-elevated space-y-2">
          <h4 className="text-xs font-mono uppercase font-bold text-[#5146D6]">
            Password Best Practices
          </h4>
          <p className="text-xs text-[#5C6475] leading-relaxed">
            Never reuse passwords across multiple services. A password manager combined with two-factor authentication (2FA) gives you the highest level of account protection.
          </p>
        </div>

        <div className="p-5 soft-card-elevated space-y-2">
          <h4 className="text-xs font-mono uppercase font-bold text-[#5146D6]">
            Why Memorable Passphrases?
          </h4>
          <p className="text-xs text-[#5C6475] leading-relaxed">
            Passphrases combining 4+ random words are easy for humans to type and remember, while offering equivalent or superior cryptographic entropy against brute-force attacks compared to short random strings.
          </p>
        </div>
      </div>

      {/* 4. Frequently Asked Questions */}
      <div className="soft-bento-card p-6 sm:p-8 space-y-4">
        <h3 className="text-lg font-bold text-[#1A1D24]">Frequently Asked Questions</h3>
        <div className="space-y-3 text-xs text-[#5C6475]">
          <div>
            <p className="font-bold text-[#1A1D24]">Are generated passwords sent over the network?</p>
            <p className="mt-0.5">No. Every password is generated securely in your browser with strong built-in randomness. Nothing is sent over the network, logged, or saved.</p>
          </div>
          <div>
            <p className="font-bold text-[#1A1D24]">What is entropy?</p>
            <p className="mt-0.5">Entropy estimates password randomness in bits. Higher entropy means a larger set of possible guesses — passwords around 60 bits or higher are much harder to guess by brute force, though good length and unique passwords per account still matter most.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
