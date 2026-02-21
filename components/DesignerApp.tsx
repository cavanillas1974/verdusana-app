'use client';

import { DesignerProvider, useDesigner } from '../context/DesignerContext';
import WizardProgress from './WizardProgress';
import Step1Product from './steps/Step1Product';
import Step2Format from './steps/Step2Format';
import Step3Design from './steps/Step3Design';
import Step4Generate from './steps/Step4Generate';
import Step5Mockup from './steps/Step5Mockup';
import Step6Summary from './steps/Step6Summary';

interface Props {
  isEmbedded?: boolean;
}

function WizardContent({ isEmbedded }: { isEmbedded: boolean }) {
  const { state } = useDesigner();

  const stepComponents = {
    1: <Step1Product />,
    2: <Step2Format />,
    3: <Step3Design />,
    4: <Step4Generate />,
    5: <Step5Mockup />,
    6: <Step6Summary />,
  };

  return (
    <div className={`min-h-screen bg-[#F8FDF9] ${isEmbedded ? 'min-h-0' : ''}`}>
      {/* Top bar */}
      <div className="bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/ilumina-logo.png"
              alt="Ilumina Alimentos"
              className="h-8 w-auto object-contain"
            />
            <p className="text-xs text-gray-400 leading-none hidden sm:block">Diseñador de empaques</p>
          </div>
          <div className="text-xs text-gray-400 hidden sm:block">
            Hecho en México 🇲🇽
          </div>
        </div>
        <WizardProgress />
      </div>

      {/* Step content */}
      <main className="pb-12">
        {stepComponents[state.currentStep as keyof typeof stepComponents]}
      </main>

      {/* Footer */}
      {!isEmbedded && (
        <footer className="pb-8 px-4">
          <div className="text-center text-xs text-gray-400 mb-5">
            <p>© 2025 Ilumina Alimentos (Verdusana) · Maquila de botanas vegetales premium</p>
            <p className="mt-1">
              <a href="mailto:compras@iluminaalimentos.com" className="hover:text-[#2D6A4F] transition-colors">
                compras@iluminaalimentos.com
              </a>
            </p>
          </div>

          {/* IAmanos credit */}
          <div className="flex items-center justify-center gap-2 border-t border-gray-100 pt-5">
            <span className="text-xs text-gray-400">Desarrollado por</span>
            <a
              href="https://iamanos.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 group"
            >
              <img
                src="/iamanos-logo.png"
                alt="IAmanos"
                className="h-6 w-auto object-contain opacity-70 group-hover:opacity-100 transition-opacity"
              />
              <span className="text-xs font-semibold text-gray-500 group-hover:text-blue-600 transition-colors">
                iamanos.com
              </span>
            </a>
          </div>
        </footer>
      )}
    </div>
  );
}

export default function DesignerApp({ isEmbedded = false }: Props) {
  return (
    <DesignerProvider>
      <WizardContent isEmbedded={isEmbedded} />
    </DesignerProvider>
  );
}
