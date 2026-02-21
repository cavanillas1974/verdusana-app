'use client';

import { useState, useEffect } from 'react';

interface Props {
  mockupDataUrl: string | null;
  generatedImageDataUrl: string | null;
  brandName: string;
  productName: string;
  formatName: string;
  weight: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  canSubmit: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  isSubmitting: boolean;
  success: boolean;
}

export default function PhysicalSampleModal({
  mockupDataUrl,
  generatedImageDataUrl,
  brandName,
  productName,
  formatName,
  weight,
  contactName,
  contactEmail,
  contactPhone,
  canSubmit,
  onClose,
  onConfirm,
  isSubmitting,
  success,
}: Props) {
  const [rotation, setRotation] = useState(0);
  const imageToShow = mockupDataUrl || generatedImageDataUrl;

  // Continuous auto-rotation
  useEffect(() => {
    const interval = setInterval(() => {
      setRotation(r => (r + 1) % 360);
    }, 16); // ~60fps
    return () => clearInterval(interval);
  }, []);

  // Close on ESC
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  // Derive a smooth pendulum-like side rotation from the running angle
  const yDeg = Math.sin((rotation * Math.PI) / 180) * 28;
  const xDeg = Math.sin((rotation * Math.PI) / 90) * 5;

  return (
    <div
      className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#2D6A4F] to-[#52B788] px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-white font-bold text-lg">Tu producto terminado</h2>
            <p className="text-white/80 text-sm">{brandName} · {productName} {weight}</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
          >
            ✕
          </button>
        </div>

        {/* 3D rotating product */}
        <div className="bg-gradient-to-b from-[#F0FFF4] to-white py-8 flex flex-col items-center">
          <div style={{ perspective: '700px' }}>
            <div
              style={{
                transform: `rotateY(${yDeg}deg) rotateX(${xDeg}deg)`,
                transformStyle: 'preserve-3d',
                transition: 'none',
              }}
            >
              {imageToShow ? (
                <img
                  src={imageToShow}
                  alt="Producto terminado"
                  className="rounded-2xl shadow-2xl"
                  style={{ width: '220px', height: '220px', objectFit: 'contain' }}
                />
              ) : (
                <div className="w-52 h-52 bg-gray-100 rounded-2xl flex items-center justify-center text-6xl shadow-xl">
                  📦
                </div>
              )}
            </div>
          </div>

          {/* Reflection shadow */}
          <div
            className="mt-3 rounded-full bg-black/10"
            style={{
              width: `${160 + Math.abs(yDeg) * 1.5}px`,
              height: '12px',
              filter: 'blur(6px)',
              transform: `scaleX(${0.8 + Math.abs(yDeg) / 100})`,
            }}
          />

          <p className="text-xs text-gray-400 mt-4 animate-pulse">
            Girando 360° · Vista previa del empaque
          </p>
        </div>

        {/* Product specs */}
        <div className="px-6 py-4 border-t border-gray-100 grid grid-cols-3 gap-3 text-center">
          {[
            { label: 'Producto', value: `${productName} chips` },
            { label: 'Formato', value: `${formatName}` },
            { label: 'Peso', value: weight },
          ].map(({ label, value }) => (
            <div key={label} className="bg-[#F0FFF4] rounded-xl p-2">
              <div className="text-xs text-gray-400">{label}</div>
              <div className="text-xs font-semibold text-[#2D6A4F] mt-0.5">{value}</div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="px-6 pb-6 space-y-3">
          {success ? (
            <div className="bg-green-50 border border-green-200 rounded-2xl p-4 text-center">
              <div className="text-2xl mb-1">✅</div>
              <p className="font-semibold text-green-800 text-sm">¡Solicitud enviada!</p>
              <p className="text-green-600 text-xs mt-1">
                Te contactaremos en 24 hrs para coordinar el envío de tu muestra.
              </p>
            </div>
          ) : (
            <>
              {!canSubmit && (
                <p className="text-xs text-amber-600 bg-amber-50 rounded-xl p-2 text-center">
                  Completa nombre y email en el formulario para solicitar tu muestra
                </p>
              )}
              <button
                onClick={onConfirm}
                disabled={!canSubmit || isSubmitting}
                className={`
                  w-full py-4 rounded-2xl font-bold text-base transition-all
                  ${canSubmit && !isSubmitting
                    ? 'bg-gradient-to-r from-[#2D6A4F] to-[#52B788] text-white shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-100'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }
                `}
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Enviando solicitud...
                  </span>
                ) : (
                  '📦 Solicitar muestra física gratis'
                )}
              </button>
              <p className="text-xs text-gray-400 text-center">
                Enviamos a toda la República Mexicana · Solo pagas envío
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
