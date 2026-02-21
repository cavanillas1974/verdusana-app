'use client';

import { useDesigner } from '../../context/DesignerContext';
import { PRODUCTS } from '../../lib/constants';
import { Product } from '../../lib/types';

export default function Step1Product() {
  const { state, dispatch, nextStep } = useDesigner();
  const selected = state.selectedProducts;
  const isSelected = (p: Product) => selected.some(s => s.id === p.id);

  const productLabel = () => {
    if (selected.length === 0) return null;
    if (selected.length === 1) return selected[0].name;
    if (selected.length === 2) return `${selected[0].name} y ${selected[1].name}`;
    return `Mix de ${selected.length} vegetales`;
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">¿Qué chip quieres fabricar?</h2>
        <p className="text-gray-500 text-sm">
          Elige uno o combina varios vegetales para crear un mix único.
        </p>
      </div>

      {/* Selection counter */}
      <div className={`mb-5 text-center transition-all ${selected.length > 0 ? 'opacity-100' : 'opacity-0'}`}>
        <div className="inline-flex items-center gap-2 bg-[#2D6A4F] text-white px-4 py-2 rounded-full text-sm font-medium">
          <span>{selected.map(p => p.emoji).join(' ')}</span>
          <span>{productLabel()} seleccionado{selected.length > 1 ? 's' : ''}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {PRODUCTS.map((product) => {
          const active = isSelected(product);
          return (
            <button
              key={product.id}
              onClick={() => dispatch({ type: 'TOGGLE_PRODUCT', payload: product })}
              className={`
                group relative rounded-2xl border-2 p-4 text-left transition-all hover:shadow-lg
                ${active
                  ? 'border-[#2D6A4F] bg-[#F0FFF4] shadow-md ring-2 ring-[#95D5B2]'
                  : 'border-gray-200 bg-white hover:border-[#52B788]'
                }
              `}
            >
              {/* Color gradient bar */}
              <div
                className="w-full h-1.5 rounded-full mb-3"
                style={{ background: `linear-gradient(90deg, ${product.suggestedColors.primary}, ${product.suggestedColors.secondary}, ${product.suggestedColors.accent})` }}
              />

              {/* Product photo */}
              <div className="w-full mb-3 rounded-xl overflow-hidden bg-white flex items-center justify-center" style={{ aspectRatio: '1 / 1' }}>
                <img
                  src={product.imagePath}
                  alt={product.name}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    const t = e.currentTarget;
                    t.style.display = 'none';
                    t.parentElement!.innerHTML = `<div class="w-full h-full flex items-center justify-center text-5xl">${product.emoji}</div>`;
                  }}
                />
              </div>

              <h3 className="font-bold text-gray-900 text-sm">{product.name}</h3>
              <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{product.flavorNotes}</p>

              {/* Checkbox indicator */}
              <div className={`
                absolute top-3 right-3 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all
                ${active
                  ? 'bg-[#2D6A4F] border-[#2D6A4F]'
                  : 'bg-white border-gray-300 group-hover:border-[#52B788]'
                }
              `}>
                {active && (
                  <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Mix preview when multiple selected */}
      {selected.length > 1 && (
        <div className="mt-5 bg-gradient-to-r from-[#F0FFF4] to-white border border-[#95D5B2] rounded-2xl p-4">
          <p className="text-xs text-[#2D6A4F] font-semibold mb-2">Tu mix personalizado:</p>
          <div className="flex flex-wrap gap-2">
            {selected.map(p => (
              <div key={p.id} className="flex items-center gap-1.5 bg-white border border-[#95D5B2] rounded-full px-3 py-1">
                <span className="text-sm">{p.emoji}</span>
                <span className="text-xs font-medium text-gray-700">{p.name}</span>
                <button
                  onClick={(e) => { e.stopPropagation(); dispatch({ type: 'TOGGLE_PRODUCT', payload: p }); }}
                  className="text-gray-400 hover:text-red-400 ml-0.5 text-xs"
                >✕</button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 flex flex-col items-center gap-3">
        <button
          onClick={nextStep}
          disabled={selected.length === 0}
          className={`
            w-full max-w-sm py-3.5 rounded-2xl font-bold text-base transition-all
            ${selected.length > 0
              ? 'bg-[#2D6A4F] text-white shadow-lg hover:bg-[#1e4d39] hover:shadow-xl'
              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            }
          `}
        >
          {selected.length === 0
            ? 'Selecciona al menos un producto'
            : `Continuar con ${productLabel()} →`
          }
        </button>
        <p className="text-xs text-gray-400">
          Todos nuestros chips son horneados · Sin frituras · Sin conservadores
        </p>
      </div>
    </div>
  );
}
