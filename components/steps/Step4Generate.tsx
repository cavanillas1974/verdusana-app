'use client';

import { useEffect, useState, useRef } from 'react';
import { useDesigner } from '../../context/DesignerContext';
import { LOADING_PHRASES } from '../../lib/constants';

function GeneratingSpinner({
  phrases,
  phraseIndex,
  subtitle,
}: {
  phrases: string[];
  phraseIndex: number;
  subtitle: string;
}) {
  return (
    <div className="flex flex-col items-center py-16">
      <div className="relative w-40 h-40 mb-8">
        <div className="absolute inset-0 rounded-full border-4 border-yellow-200 border-t-yellow-400 animate-spin" style={{ animationDuration: '1.5s' }} />
        <div className="absolute inset-3 rounded-full border-4 border-yellow-300/40 border-b-yellow-500 animate-spin" style={{ animationDuration: '2.5s', animationDirection: 'reverse' }} />
        <div className="absolute inset-6 flex items-center justify-center animate-spin" style={{ animationDuration: '6s' }}>
          <img
            src="/iamanos-spinner.png"
            alt="Generando"
            className="w-full h-full object-contain"
            style={{ filter: 'drop-shadow(0 0 10px rgba(234,179,8,0.6))' }}
          />
        </div>
      </div>
      <p className="text-yellow-600 font-bold text-xl text-center">{phrases[phraseIndex % phrases.length]}</p>
      <p className="text-gray-500 text-sm mt-2 text-center">{subtitle}</p>
      <div className="flex gap-1.5 mt-5">
        {[0, 1, 2].map(i => (
          <div key={i} className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />
        ))}
      </div>
    </div>
  );
}

export default function Step4Generate() {
  const { state, dispatch, nextStep, prevStep } = useDesigner();
  const [phraseIndex, setPhraseIndex] = useState(0);
  const hasGenerated = useRef(false);

  const primaryProduct = state.selectedProducts[0];
  const productName = state.selectedProducts.length === 1
    ? primaryProduct?.name
    : state.selectedProducts.length === 2
      ? `${state.selectedProducts[0].name} y ${state.selectedProducts[1].name}`
      : `Mix de ${state.selectedProducts.length} vegetales`;

  const buildBody = () => ({
    productName,
    productNames: state.selectedProducts.map(p => p.id),
    brandName: state.brandName,
    tagline: state.tagline,
    primaryColor: state.primaryColor,
    secondaryColor: state.secondaryColor,
    accentColor: state.accentColor,
    styleKeywords: state.selectedStyle?.keywords ?? [],
    formatType: state.selectedFormat?.id ?? 'medium',
    weight: state.selectedFormat?.weight ?? '200g',
    logoDataUrl: state.logoDataUrl || null,
    aiInstructions: state.aiInstructions || null,
    stylePreviewUrl: state.selectedStylePreview || null,
  });

  const triggerGeneration = async () => {
    if (state.selectedProducts.length === 0 || !state.selectedFormat || !state.selectedStyle) return;

    dispatch({ type: 'SET_GENERATING', payload: true });
    dispatch({ type: 'SET_GENERATION_ERROR', payload: null });

    try {
      const res = await fetch('/api/generate-design', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildBody()),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Error generando diseño');
      }

      const data = await res.json();
      dispatch({ type: 'SET_GENERATED_IMAGE', payload: { imageDataUrl: data.imageDataUrl, prompt: data.prompt } });
    } catch (err: any) {
      dispatch({ type: 'SET_GENERATION_ERROR', payload: err.message });
    }
  };

  // "Me gusta" — usa la imagen generada directamente, sin regenerar
  const handleApprove = () => {
    dispatch({ type: 'SET_MOCKUP', payload: state.generatedImageDataUrl! });
    nextStep();
  };

  useEffect(() => {
    if (!hasGenerated.current) {
      hasGenerated.current = true;
      triggerGeneration();
    }
  }, []);

  useEffect(() => {
    if (!state.isGenerating) return;
    const interval = setInterval(() => {
      setPhraseIndex(i => (i + 1) % LOADING_PHRASES.length);
    }, 2500);
    return () => clearInterval(interval);
  }, [state.isGenerating]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Generando tu diseño</h2>
        <p className="text-gray-500">
          {state.selectedProducts.map(p => p.emoji).join(' + ')} {productName} · {state.brandName}
        </p>
        <div className="flex flex-wrap justify-center gap-2 mt-3">
          {state.logoDataUrl && (
            <div className="inline-flex items-center gap-2 bg-[#F0FFF4] border border-[#95D5B2] rounded-full px-3 py-1">
              <img src={state.logoDataUrl} alt="Logo" className="h-5 w-auto object-contain" />
              <span className="text-xs text-[#2D6A4F] font-medium">Logo incluido</span>
            </div>
          )}
          {state.selectedProducts.length > 1 && (
            <div className="inline-flex items-center gap-2 bg-purple-50 border border-purple-200 rounded-full px-3 py-1">
              <span className="text-xs text-purple-700 font-medium">✨ Mix de {state.selectedProducts.length} vegetales</span>
            </div>
          )}
          {state.aiInstructions.trim().length > 0 && (
            <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-full px-3 py-1">
              <span className="text-xs text-amber-700 font-medium">💬 Instrucciones personalizadas</span>
            </div>
          )}
        </div>
      </div>

      {/* Loading */}
      {state.isGenerating && (
        <GeneratingSpinner
          phrases={LOADING_PHRASES}
          phraseIndex={phraseIndex}
          subtitle={state.logoDataUrl ? 'Integrando tu logo al diseño del empaque…' : 'La IA está creando tu empaque único'}
        />
      )}

      {/* Error */}
      {state.generationError && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
          <div className="text-3xl mb-3">⚠️</div>
          <h3 className="font-semibold text-red-800 mb-1">Error al generar</h3>
          <p className="text-red-600 text-sm mb-4">{state.generationError}</p>
          <button
            onClick={() => { hasGenerated.current = false; triggerGeneration(); }}
            className="bg-[#2D6A4F] text-white px-6 py-2.5 rounded-xl font-medium hover:bg-[#1e4d39] transition-colors"
          >
            Intentar de nuevo
          </button>
        </div>
      )}

      {/* Result — imagen lo más grande posible */}
      {state.generatedImageDataUrl && !state.isGenerating && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-gray-200 p-3 flex justify-center">
            <img
              src={state.generatedImageDataUrl}
              alt="Diseño generado"
              className="w-full rounded-xl shadow-xl"
              style={{ objectFit: 'contain', maxHeight: '70vh' }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              onClick={handleApprove}
              className="bg-[#2D6A4F] text-white py-3.5 px-4 rounded-xl font-semibold hover:bg-[#1e4d39] transition-all shadow-md hover:shadow-lg text-base"
            >
              ✓ Me gusta, continuar →
            </button>
            <button
              onClick={() => { hasGenerated.current = false; triggerGeneration(); }}
              className="border-2 border-[#2D6A4F] text-[#2D6A4F] py-3.5 px-4 rounded-xl font-semibold hover:bg-[#F0FFF4] transition-colors"
            >
              🔄 Regenerar
            </button>
            <button
              onClick={prevStep}
              className="border border-gray-200 text-gray-600 py-3.5 px-4 rounded-xl font-medium hover:bg-gray-50 transition-colors"
            >
              ✏️ Ajustar diseño
            </button>
          </div>

          <details className="bg-gray-50 rounded-xl p-3">
            <summary className="text-xs text-gray-400 cursor-pointer">Ver prompt utilizado</summary>
            <p className="text-xs text-gray-500 mt-2 font-mono leading-relaxed whitespace-pre-wrap">{state.generatedPrompt}</p>
          </details>
        </div>
      )}
    </div>
  );
}
