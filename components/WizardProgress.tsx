'use client';

import { useDesigner } from '../context/DesignerContext';

const STEPS = [
  { number: 1, label: 'Producto' },
  { number: 2, label: 'Formato' },
  { number: 3, label: 'Diseño' },
  { number: 4, label: 'Generar IA' },
  { number: 5, label: 'Vista 3D' },
  { number: 6, label: 'Cotizar' },
];

export default function WizardProgress() {
  const { state, goToStep } = useDesigner();
  const { currentStep } = state;

  return (
    <div className="w-full px-4 py-4">
      <div className="flex items-center justify-between max-w-2xl mx-auto">
        {STEPS.map((step, index) => {
          const isCompleted = currentStep > step.number;
          const isActive = currentStep === step.number;
          const isClickable = isCompleted;

          return (
            <div key={step.number} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <button
                  onClick={() => isClickable && goToStep(step.number)}
                  disabled={!isClickable}
                  className={`
                    w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all
                    ${isCompleted ? 'bg-[#2D6A4F] text-white cursor-pointer hover:bg-[#1e4d39]' : ''}
                    ${isActive ? 'bg-[#2D6A4F] text-white ring-4 ring-[#95D5B2]' : ''}
                    ${!isCompleted && !isActive ? 'bg-gray-100 text-gray-400 cursor-default' : ''}
                  `}
                >
                  {isCompleted ? (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    step.number
                  )}
                </button>
                <span className={`
                  mt-1 text-xs font-medium hidden sm:block
                  ${isActive ? 'text-[#2D6A4F]' : isCompleted ? 'text-[#52B788]' : 'text-gray-400'}
                `}>
                  {step.label}
                </span>
              </div>
              {index < STEPS.length - 1 && (
                <div className={`
                  flex-1 h-0.5 mx-2 transition-all
                  ${isCompleted ? 'bg-[#52B788]' : 'bg-gray-200'}
                `} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
