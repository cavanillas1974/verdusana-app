'use client';

import { useEffect, useRef, useState } from 'react';
import { useDesigner } from '../../context/DesignerContext';

export default function Step5Mockup() {
  const { state, dispatch, nextStep, prevStep } = useDesigner();
  const [rotation, setRotation] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartX = useRef(0);
  const dragStartRot = useRef(0);

  // Save the best available image as the mockup
  useEffect(() => {
    const best = state.hdImageDataUrl || state.generatedImageDataUrl;
    if (best && state.mockupDataUrl !== best) {
      dispatch({ type: 'SET_MOCKUP', payload: best });
    }
  }, [state.hdImageDataUrl, state.generatedImageDataUrl]);

  // Mouse / touch drag to rotate
  const onPointerDown = (e: React.PointerEvent) => {
    setIsDragging(true);
    dragStartX.current = e.clientX;
    dragStartRot.current = rotation;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const delta = (e.clientX - dragStartX.current) / 3;
    setRotation(Math.max(-35, Math.min(35, dragStartRot.current + delta)));
  };

  const onPointerUp = () => setIsDragging(false);

  const handleDownload = () => {
    const src = state.hdImageDataUrl || state.generatedImageDataUrl;
    if (!src) return;
    const link = document.createElement('a');
    link.download = `${state.brandName || 'empaque'}-diseño${state.hdImageDataUrl ? '-HD' : ''}.png`;
    link.href = src;
    link.click();
  };

  // Prefer HD image if available, fallback to standard
  const image = state.hdImageDataUrl || state.generatedImageDataUrl;
  const isHD = !!state.hdImageDataUrl;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Vista 3D de tu empaque</h2>
        <p className="text-gray-500">
          {state.brandName} · {state.selectedProducts.map(p => p.emoji).join(' ')} {state.selectedProducts.map(p => p.name).join(' + ')} {state.selectedFormat?.weight}
        </p>
        {isHD && (
          <div className="inline-flex items-center gap-1.5 mt-2 bg-yellow-50 border border-yellow-200 rounded-full px-3 py-1">
            <span className="text-yellow-500 text-xs">⭐</span>
            <span className="text-xs text-yellow-700 font-semibold">Versión HD — máxima calidad</span>
          </div>
        )}
        <p className="text-xs text-gray-400 mt-1">Arrastra la imagen para rotarla</p>
      </div>

      {/* 3D viewer */}
      <div className="flex flex-col items-center">
        <div style={{ perspective: '900px' }}>
          <div
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerLeave={onPointerUp}
            style={{
              transform: `rotateY(${rotation}deg)`,
              transition: isDragging ? 'none' : 'transform 0.3s ease',
              transformStyle: 'preserve-3d',
              cursor: isDragging ? 'grabbing' : 'grab',
              userSelect: 'none',
            }}
          >
            {image ? (
              <img
                src={image}
                alt="Empaque diseñado"
                draggable={false}
                className="rounded-2xl shadow-2xl"
                style={{
                  width: 'min(520px, 90vw)',
                  height: 'auto',
                  display: 'block',
                  filter: `brightness(${1 - Math.abs(rotation) * 0.004})`,
                }}
              />
            ) : (
              <div className="w-80 h-96 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-400">
                Sin diseño generado
              </div>
            )}
          </div>
        </div>

        {/* Dynamic shadow */}
        <div
          className="mt-3 rounded-full bg-black/15"
          style={{
            width: `${260 + Math.abs(rotation) * 2}px`,
            height: '14px',
            filter: 'blur(8px)',
            transform: `translateX(${rotation * 1.2}px) scaleX(${1 - Math.abs(rotation) / 100})`,
            transition: isDragging ? 'none' : 'all 0.3s ease',
          }}
        />

        {/* Slider */}
        <div className="mt-6 w-full max-w-xs">
          <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
            <span>←</span>
            <span>Rotar empaque</span>
            <span>→</span>
          </div>
          <input
            type="range"
            min="-35"
            max="35"
            value={rotation}
            onChange={(e) => setRotation(Number(e.target.value))}
            className="w-full accent-[#2D6A4F]"
          />
          <button
            onClick={() => setRotation(0)}
            className="w-full text-xs text-gray-400 hover:text-[#2D6A4F] mt-1 transition-colors"
          >
            Centrar
          </button>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3 mt-8">
        <button
          onClick={prevStep}
          className="px-5 py-3 border border-gray-200 text-gray-600 rounded-xl font-medium hover:bg-gray-50 transition-colors"
        >
          ← Regenerar diseño
        </button>
        <button
          onClick={handleDownload}
          className="flex-1 py-3 border-2 border-[#2D6A4F] text-[#2D6A4F] rounded-xl font-semibold hover:bg-[#F0FFF4] transition-colors flex items-center justify-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Descargar PNG
        </button>
        <button
          onClick={nextStep}
          className="flex-1 py-3 bg-[#2D6A4F] text-white rounded-xl font-semibold hover:bg-[#1e4d39] transition-colors shadow-md"
        >
          Solicitar cotización →
        </button>
      </div>
    </div>
  );
}
