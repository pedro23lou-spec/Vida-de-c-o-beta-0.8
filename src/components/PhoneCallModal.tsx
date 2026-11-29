import React, { useEffect, useRef } from 'react';
import { PhoneCall, PhoneOff } from 'lucide-react';

export interface ActivePhoneCall {
  id: string;
  caller: string;
  emoji: string;
  message: string;
  rewardCoins: number;
  rewardAffinity: number;
}

interface PhoneCallModalProps {
  isOpen: boolean;
  call: ActivePhoneCall | null;
  petName: string;
  onAnswer: () => void;
  onIgnore: () => void;
}

export const PhoneCallModal: React.FC<PhoneCallModalProps> = ({
  isOpen,
  call,
  petName,
  onAnswer,
  onIgnore,
}) => {
  const readyAtRef = useRef(0);

  useEffect(() => {
    if (!isOpen || !call) return;
    readyAtRef.current = Date.now() + 1000;
  }, [isOpen, call?.id]);

  if (!isOpen || !call) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#1B1612]/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Ligação no Telefone Clássico"
    >
      <div className="w-full max-w-sm bg-[#FAF7F2] border border-[#DFD5C5] rounded-3xl shadow-2xl overflow-hidden">
        <div className="px-5 py-4 bg-rose-50 border-b border-rose-200 flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-rose-600 text-white flex items-center justify-center text-xl animate-bounce shrink-0">
            ☎️
          </div>
          <div className="min-w-0">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-rose-700">
              Chamada no Telefone
            </p>
            <h2 className="font-display font-bold text-base text-[#2B2520] truncate">
              {call.emoji} {call.caller}
            </h2>
          </div>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-xs sm:text-sm text-[#3D352E] leading-relaxed bg-white border border-[#E5DDD0] rounded-2xl p-3.5">
            O telefone clássico da mesinha está tocando! Quer atender agora ou deixar tocar?
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (Date.now() < readyAtRef.current) return;
                onIgnore();
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-2xl border border-[#DFD5C5] bg-white text-[#4A4036] text-xs font-bold hover:bg-[#EFE8DC] cursor-pointer"
            >
              <PhoneOff className="w-4 h-4 text-rose-600" />
              Não Atender
            </button>
            <button
              type="button"
              onClick={() => {
                if (Date.now() < readyAtRef.current) return;
                onAnswer();
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-2xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer shadow-sm"
            >
              <PhoneCall className="w-4 h-4" />
              Atender
            </button>
          </div>

          <p className="text-[10.5px] text-[#7A6E61] text-center">
            {petName} está ouvindo o toque pela sala...
          </p>
        </div>
      </div>
    </div>
  );
};
