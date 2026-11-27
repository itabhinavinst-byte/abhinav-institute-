import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Lock, AlertCircle, ShieldAlert } from 'lucide-react';
import { useContent } from '../store/contentStore';
import { BrandLogo, DiagonalSlashMotif } from '../components/BrandMotifs';
import { sha256Hex } from '../utils/crypto';
import { DEFAULT_ACCESS_CODE_HASH } from '../store/seedData';

const MAX_ATTEMPTS = 5;
const LOCKOUT_SECONDS = 30;
const PIN_LENGTH = 8;

export const AdminLockScreen: React.FC<{ onAuthenticated: () => void }> = ({ onAuthenticated }) => {
  const { content } = useContent();
  const [digits, setDigits] = useState<string[]>(Array(PIN_LENGTH).fill(''));
  const [error, setError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [lockUntil, setLockUntil] = useState<number>(0);
  const [remainingSecs, setRemainingSecs] = useState(0);
  const [checking, setChecking] = useState(false);
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    inputsRef.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (!lockUntil) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((lockUntil - Date.now()) / 1000));
      setRemainingSecs(left);
      if (left <= 0) {
        setLockUntil(0);
        setAttempts(0);
        setError('');
        setDigits(Array(PIN_LENGTH).fill(''));
        inputsRef.current[0]?.focus();
      }
    };
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [lockUntil]);

  const verifyCode = async (pinString: string) => {
    if (lockUntil > Date.now() || checking) return;
    setChecking(true);
    try {
      const digest = await sha256Hex(pinString);
      const expectedHash = content.settings.accessCodeHash || DEFAULT_ACCESS_CODE_HASH;
      // Verify against stored SHA-256 hash
      if (digest === expectedHash) {
        setError('');
        onAuthenticated();
        return;
      }

      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);
      setShakeKey((k) => k + 1);
      setDigits(Array(PIN_LENGTH).fill(''));

      if (nextAttempts >= MAX_ATTEMPTS) {
        const until = Date.now() + LOCKOUT_SECONDS * 1000;
        setLockUntil(until);
        setError(`Too many incorrect attempts. Locked for ${LOCKOUT_SECONDS} seconds.`);
      } else {
        setError(`Incorrect code. ${MAX_ATTEMPTS - nextAttempts} attempts remaining.`);
        window.setTimeout(() => inputsRef.current[0]?.focus(), 60);
      }
    } finally {
      setChecking(false);
    }
  };

  const handleChange = (index: number, raw: string) => {
    if (lockUntil > Date.now()) return;
    const clean = raw.replace(/\D/g, '');
    if (!clean) {
      const copy = [...digits];
      copy[index] = '';
      setDigits(copy);
      return;
    }

    // Handle pasting multiple digits
    const copy = [...digits];
    let cursor = index;
    for (const ch of clean) {
      if (cursor < PIN_LENGTH) {
        copy[cursor] = ch;
        cursor += 1;
      }
    }
    setDigits(copy);
    setError('');

    if (copy.every((d) => d !== '')) {
      verifyCode(copy.join(''));
    } else if (cursor < PIN_LENGTH) {
      inputsRef.current[cursor]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (digits[index]) {
        const copy = [...digits];
        copy[index] = '';
        setDigits(copy);
      } else if (index > 0) {
        const copy = [...digits];
        copy[index - 1] = '';
        setDigits(copy);
        inputsRef.current[index - 1]?.focus();
      }
    }
  };

  const isLocked = lockUntil > Date.now();

  return (
    <div className="min-h-screen bg-[#111B36] relative overflow-hidden flex items-center justify-center p-4">
      {/* Subtle diagonal geometric brand slash */}
      <div className="opacity-20 pointer-events-none">
        <DiagonalSlashMotif variant="cta" />
      </div>

      <div className="relative z-10 w-full max-w-lg bg-[#1A2545] border border-white/15 rounded-[4px] p-8 sm:p-10 shadow-2xl">
        <div className="flex flex-col items-center text-center space-y-4">
          <BrandLogo settings={content.settings} reversed />
          <div className="pt-2 space-y-1">
            <span className="font-label text-[10px] tracking-[0.26em] text-[#E1601C] inline-flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" />
              <span>INSTITUTIONAL CMS ACCESS</span>
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
              ENTER ACCESS CODE
            </h1>
            <p className="text-xs sm:text-sm text-white/70 font-light">
              Enter your 8-digit administrative PIN to manage AITM website content.
            </p>
          </div>
        </div>

        <motion.div
          key={shakeKey}
          animate={shakeKey > 0 ? { x: [0, -10, 10, -8, 8, -4, 4, 0] } : {}}
          transition={{ duration: 0.4 }}
          className="mt-8 grid grid-cols-8 gap-2 sm:gap-2.5"
        >
          {digits.map((val, idx) => (
            <input
              key={idx}
              ref={(el) => {
                inputsRef.current[idx] = el;
              }}
              type="password"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={8}
              disabled={isLocked || checking}
              value={val}
              onChange={(e) => handleChange(idx, e.target.value)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              aria-label={`PIN digit ${idx + 1}`}
              className="w-full h-12 sm:h-14 text-center text-xl font-bold bg-[#111B36] text-white border border-white/25 rounded-[3px] focus:border-[#E1601C] focus:outline-none disabled:opacity-40"
            />
          ))}
        </motion.div>

        {error && (
          <div
            role="alert"
            className="mt-5 p-3.5 bg-[#111B36] border border-[#E1601C] rounded-[3px] flex items-center gap-2.5 text-xs text-white"
          >
            {isLocked ? (
              <ShieldAlert className="w-4 h-4 text-[#E1601C] shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-[#E1601C] shrink-0" />
            )}
            <span>
              {isLocked ? `Access temporarily locked. Try again in ${remainingSecs}s.` : error}
            </span>
          </div>
        )}

        <div className="mt-8 pt-5 border-t border-white/10 text-center">
          <p className="text-[11px] text-white/50">
            Session automatically locks after 60 minutes of inactivity.
          </p>
        </div>
      </div>
    </div>
  );
};
