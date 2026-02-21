'use client';

import { useRef } from 'react';
import { useDesigner } from '../../context/DesignerContext';
import { DESIGN_STYLES } from '../../lib/constants';

const COLOR_PRESETS = [
  '#2D6A4F', '#52B788', '#95D5B2',
  '#D63031', '#E17055', '#FDCB6E',
  '#0984E3', '#6C5CE7', '#2D3436',
];

export default function Step3Design() {
  const { state, dispatch, nextStep, prevStep } = useDesigner();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      dispatch({ type: 'SET_LOGO', payload: ev.target?.result as string });
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      dispatch({ type: 'SET_LOGO', payload: ev.target?.result as string });
    };
    reader.readAsDataURL(file);
  };

  const canContinue = state.brandName.trim().length > 0 && state.selectedStyle !== null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Diseña tu marca</h2>
        <p className="text-gray-500">
          {state.selectedProducts.map(p => p.emoji).join(' ')} {state.selectedProducts.map(p => p.name).join(' + ')} · {state.selectedFormat?.name} {state.selectedFormat?.weight}
        </p>
      </div>

      <div className="space-y-6">
        {/* Section 1: Brand Name */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <span className="w-6 h-6 bg-[#2D6A4F] text-white rounded-full text-xs flex items-center justify-center font-bold">1</span>
            Nombre de tu marca
          </h3>
          <input
            type="text"
            placeholder="Ej: NaturalSnack, VerdeFresh, OroPure..."
            value={state.brandName}
            onChange={(e) => dispatch({ type: 'SET_BRAND_NAME', payload: e.target.value })}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-lg font-semibold text-gray-900 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-[#52B788] focus:border-transparent"
            maxLength={40}
          />
          <input
            type="text"
            placeholder="Tagline opcional — Ej: Snacks que te cuidan"
            value={state.tagline}
            onChange={(e) => dispatch({ type: 'SET_TAGLINE', payload: e.target.value })}
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 mt-3 text-sm text-gray-600 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-[#52B788] focus:border-transparent"
            maxLength={60}
          />
        </div>

        {/* Section 2: Logo */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <span className="w-6 h-6 bg-[#2D6A4F] text-white rounded-full text-xs flex items-center justify-center font-bold">2</span>
            Logo de tu marca <span className="text-xs text-gray-400 font-normal ml-1">(opcional)</span>
          </h3>

          <div
            className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center cursor-pointer hover:border-[#52B788] hover:bg-[#F0FFF4] transition-all"
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => fileInputRef.current?.click()}
          >
            {state.logoDataUrl ? (
              <div className="flex items-center gap-4">
                <img src={state.logoDataUrl} alt="Logo" className="h-16 w-auto object-contain rounded" />
                <div className="text-left">
                  <p className="text-sm font-medium text-gray-700">Logo cargado</p>
                  <button
                    onClick={(e) => { e.stopPropagation(); dispatch({ type: 'SET_LOGO', payload: null }); }}
                    className="text-xs text-red-500 hover:text-red-700 mt-1"
                  >
                    Quitar logo
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="text-3xl mb-2">🖼️</div>
                <p className="text-sm text-gray-500">Arrastra tu logo aquí o haz clic para seleccionar</p>
                <p className="text-xs text-gray-400 mt-1">PNG, SVG o JPG · Máx 5MB</p>
              </>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleLogoUpload}
          />
        </div>

        {/* Section 3: Colors */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <span className="w-6 h-6 bg-[#2D6A4F] text-white rounded-full text-xs flex items-center justify-center font-bold">3</span>
            Colores del empaque
          </h3>

          <div className="space-y-4">
            {[
              { label: 'Color principal', value: state.primaryColor, action: 'SET_PRIMARY_COLOR' as const },
              { label: 'Color secundario', value: state.secondaryColor, action: 'SET_SECONDARY_COLOR' as const },
              { label: 'Acento', value: state.accentColor, action: 'SET_ACCENT_COLOR' as const },
            ].map(({ label, value, action }) => (
              <div key={label} className="flex items-center gap-3">
                <label className="text-sm text-gray-600 w-32 flex-shrink-0">{label}</label>
                <div className="flex items-center gap-2 flex-1">
                  <input
                    type="color"
                    value={value}
                    onChange={(e) => dispatch({ type: action, payload: e.target.value })}
                    className="w-10 h-10 rounded-lg border border-gray-200 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={value}
                    onChange={(e) => dispatch({ type: action, payload: e.target.value })}
                    className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#52B788]"
                    maxLength={7}
                  />
                </div>
              </div>
            ))}

            <div>
              <p className="text-xs text-gray-400 mb-2">Sugeridos por producto:</p>
              <div className="flex gap-2 flex-wrap">
                {COLOR_PRESETS.map((color) => (
                  <button
                    key={color}
                    onClick={() => dispatch({ type: 'SET_PRIMARY_COLOR', payload: color })}
                    className="w-7 h-7 rounded-full border-2 border-white shadow-sm hover:scale-110 transition-transform"
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
                {state.selectedProducts.length > 0 && (
                  <button
                    onClick={() => dispatch({ type: 'APPLY_PRODUCT_COLORS' })}
                    className="text-xs text-[#2D6A4F] hover:underline ml-2 self-center"
                  >
                    Usar colores del {state.selectedProducts[0].name}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Section 4: Style */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-1 flex items-center gap-2">
            <span className="w-6 h-6 bg-[#2D6A4F] text-white rounded-full text-xs flex items-center justify-center font-bold">4</span>
            Estilo de diseño
          </h3>
          <p className="text-xs text-gray-400 mb-4 ml-8">
            Selecciona un estilo de referencia — la IA generará tu empaque en ese look exacto con tu marca
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {DESIGN_STYLES.map((style) => {
              const isSelected = state.selectedStyle?.id === style.id;
              return (
                <button
                  key={style.id}
                  onClick={() => {
                    dispatch({ type: 'SELECT_STYLE', payload: style });
                    dispatch({ type: 'SET_STYLE_PREVIEW', payload: style.previewImagePath || null });
                  }}
                  className={`
                    relative rounded-xl overflow-hidden text-left transition-all border-2
                    ${isSelected
                      ? 'border-[#2D6A4F] shadow-md ring-2 ring-[#52B788]/40'
                      : 'border-gray-200 bg-white hover:border-[#52B788] hover:shadow-sm'
                    }
                  `}
                >
                  {/* Style preview image */}
                  <div className="relative w-full aspect-[3/4] bg-gray-100 overflow-hidden">
                    {style.previewImagePath ? (
                      <img
                        src={style.previewImagePath}
                        alt={style.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const t = e.currentTarget;
                          t.style.display = 'none';
                          // fallback: show color block
                          if (t.parentElement) {
                            t.parentElement.style.backgroundColor = style.previewColor;
                          }
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-3xl" style={{ backgroundColor: style.previewColor }}>
                        {style.emoji}
                      </div>
                    )}
                    {/* Selected overlay */}
                    {isSelected && (
                      <div className="absolute inset-0 bg-[#2D6A4F]/20 flex items-center justify-center">
                        <div className="w-8 h-8 bg-[#2D6A4F] rounded-full flex items-center justify-center shadow-lg">
                          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      </div>
                    )}
                  </div>
                  {/* Label */}
                  <div className={`px-2 py-2 ${isSelected ? 'bg-[#F0FFF4]' : 'bg-white'}`}>
                    <div className="flex items-center gap-1">
                      <span className="text-sm">{style.emoji}</span>
                      <span className="text-[11px] font-bold text-gray-800 leading-tight">{style.name}</span>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-0.5 leading-tight line-clamp-1">{style.description}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {state.selectedStyle && (
            <div className="mt-3 flex items-center gap-2 bg-[#F0FFF4] border border-[#95D5B2] rounded-xl px-3 py-2">
              <span className="text-lg">{state.selectedStyle.emoji}</span>
              <div>
                <span className="text-xs font-semibold text-[#2D6A4F]">Estilo seleccionado: {state.selectedStyle.name}</span>
                <p className="text-[10px] text-gray-500 mt-0.5">La IA generará tu diseño basándose en este estilo visual exacto</p>
              </div>
            </div>
          )}
        </div>
        {/* Section 5: AI Instructions */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-1 flex items-center gap-2">
            <span className="w-6 h-6 bg-[#2D6A4F] text-white rounded-full text-xs flex items-center justify-center font-bold">5</span>
            Instrucciones para la IA
            <span className="text-xs text-gray-400 font-normal ml-1">(opcional)</span>
          </h3>
          <p className="text-xs text-gray-400 mb-3 ml-8">
            Escríbele a la IA cómo quieres tu empaque. Ej: "flores de cempasúchil", "tipografía vintage", "colores pasteles", "muy minimalista"…
          </p>
          <textarea
            placeholder="Ej: Quiero flores silvestres en el fondo, tipografía moderna sans-serif, y que el logo se vea grande con efecto dorado…"
            value={state.aiInstructions}
            onChange={(e) => dispatch({ type: 'SET_AI_INSTRUCTIONS', payload: e.target.value })}
            rows={3}
            maxLength={400}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-700 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-[#52B788] resize-none"
          />
          <div className="flex justify-between mt-1">
            <p className="text-xs text-gray-300">
              {state.aiInstructions.length > 0 && '✅ La IA tomará en cuenta tus instrucciones'}
            </p>
            <p className="text-xs text-gray-300">{state.aiInstructions.length}/400</p>
          </div>
        </div>
      </div>

      <div className="flex gap-3 mt-8">
        <button
          onClick={prevStep}
          className="px-5 py-3 border border-gray-200 text-gray-600 rounded-xl font-medium hover:bg-gray-50 transition-colors"
        >
          ← Atrás
        </button>
        <button
          onClick={nextStep}
          disabled={!canContinue}
          className={`
            flex-1 py-3 rounded-xl font-semibold transition-all
            ${canContinue
              ? 'bg-[#2D6A4F] text-white hover:bg-[#1e4d39] shadow-md hover:shadow-lg'
              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            }
          `}
        >
          Generar diseño con IA →
        </button>
      </div>

      {!canContinue && (
        <p className="text-center text-xs text-gray-400 mt-2">
          {!state.brandName.trim() ? 'Escribe el nombre de tu marca' : 'Elige un estilo de diseño'} para continuar
        </p>
      )}
    </div>
  );
}
