'use client';

import { useDesigner } from '../../context/DesignerContext';
import { BAG_FORMATS } from '../../lib/constants';
import { BagFormat } from '../../lib/types';

export default function Step2Format() {
  const { state, dispatch, nextStep, prevStep } = useDesigner();

  const handleSelect = (format: BagFormat) => {
    dispatch({ type: 'SELECT_FORMAT', payload: format });
    setTimeout(nextStep, 200);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Elige el formato de empaque</h2>
        <p className="text-gray-500">
          Producto: <span className="font-semibold text-[#2D6A4F]">
            {state.selectedProducts.map(p => p.emoji).join(' ')} {state.selectedProducts.map(p => p.name).join(' + ')}
          </span>
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {BAG_FORMATS.map((format) => {
          const isSelected = state.selectedFormat?.id === format.id;
          return (
            <button
              key={format.id}
              onClick={() => handleSelect(format)}
              className={`
                relative rounded-2xl border-2 p-0 text-left transition-all hover:shadow-xl overflow-hidden
                ${isSelected
                  ? 'border-[#2D6A4F] shadow-lg ring-2 ring-[#52B788]/40'
                  : 'border-gray-200 bg-white hover:border-[#52B788]'
                }
              `}
            >
              {format.popular && (
                <div className="absolute -top-0 left-0 right-0 z-10">
                  <div className="bg-[#2D6A4F] text-white text-xs font-bold py-1 text-center tracking-wide">
                    ⭐ MÁS POPULAR — Recomendado para retail
                  </div>
                </div>
              )}

              {/* Header strip */}
              <div className={`flex items-center gap-4 px-5 pt-5 pb-4 ${format.popular ? 'mt-6' : ''}`}>
                {/* Bag image */}
                <div className="w-20 h-24 rounded-xl overflow-hidden bg-gray-50 flex-shrink-0 border border-gray-100">
                  <img
                    src={format.mockupPath}
                    alt={format.name}
                    className="w-full h-full object-contain p-1"
                    onError={(e) => {
                      const t = e.currentTarget;
                      t.style.display = 'none';
                      t.parentElement!.innerHTML = '<div class="w-full h-full flex items-center justify-center text-4xl">🛍️</div>';
                    }}
                  />
                </div>

                <div className="flex-1">
                  <div className="flex items-baseline gap-2">
                    <h3 className="text-lg font-bold text-gray-900">{format.name}</h3>
                    <span className="text-xl font-black text-[#2D6A4F]">{format.weight}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">{format.description}</p>

                  {/* Price + MOQ highlight */}
                  <div className="flex gap-3 mt-3">
                    <div className="bg-[#F0FFF4] border border-[#95D5B2] rounded-lg px-3 py-1.5">
                      <div className="text-[10px] text-[#2D6A4F] font-semibold uppercase tracking-wide">Precio unit.</div>
                      <div className="text-sm font-black text-[#2D6A4F]">{format.pricePerUnit}</div>
                    </div>
                    <div className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5">
                      <div className="text-[10px] text-gray-500 font-semibold uppercase tracking-wide">MOQ</div>
                      <div className="text-sm font-black text-gray-700">{format.moq.toLocaleString()} pzas</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div className="border-t border-gray-100 mx-5" />

              {/* Specs grid */}
              <div className="px-5 py-3 grid grid-cols-2 gap-x-4 gap-y-2">
                <div>
                  <span className="text-[10px] text-gray-400 uppercase tracking-wide font-semibold">Dimensiones</span>
                  <div className="text-xs text-gray-700 font-medium">{format.dimensions}</div>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 uppercase tracking-wide font-semibold">Entrega</span>
                  <div className="text-xs text-gray-700 font-medium">{format.leadTime}</div>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 uppercase tracking-wide font-semibold">Material</span>
                  <div className="text-xs text-gray-700 font-medium">{format.material}</div>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 uppercase tracking-wide font-semibold">Acabado</span>
                  <div className="text-xs text-gray-700 font-medium">{format.finish}</div>
                </div>
              </div>

              {/* Features chips */}
              <div className="px-5 pb-4 flex flex-wrap gap-1.5">
                {format.features.map((feat) => (
                  <span
                    key={feat}
                    className="inline-flex items-center gap-1 text-[10px] bg-gray-100 text-gray-600 rounded-full px-2 py-0.5 font-medium"
                  >
                    <svg className="w-2.5 h-2.5 text-[#52B788]" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    {feat}
                  </span>
                ))}
              </div>

              {isSelected && (
                <div className="absolute top-3 right-3 w-7 h-7 bg-[#2D6A4F] rounded-full flex items-center justify-center shadow-md">
                  <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-6 text-center">
        <button
          onClick={prevStep}
          className="text-gray-500 hover:text-gray-700 text-sm font-medium transition-colors"
        >
          ← Cambiar producto
        </button>
      </div>
    </div>
  );
}
