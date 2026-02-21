'use client';

import { useState } from 'react';
import { useDesigner } from '../../context/DesignerContext';
import { generateQuotePDF } from '../../lib/pdf';
import PhysicalSampleModal from '../PhysicalSampleModal';
import ContactModal from '../ContactModal';

export default function Step6Summary() {
  const { state, dispatch, prevStep } = useDesigner();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showSampleModal, setShowSampleModal] = useState(false);
  const [sampleSuccess, setSampleSuccess] = useState(false);
  const [isSampleSubmitting, setIsSampleSubmitting] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);

  const canSubmit =
    state.contactName.trim().length > 0 &&
    state.contactEmail.trim().length > 0 &&
    state.contactEmail.includes('@');

  const sendQuote = async (isPhysicalSample = false) => {
    if (!canSubmit || isSubmitting) return;

    setIsSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(null);

    try {
      const res = await fetch('/api/send-quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contactName: state.contactName,
          contactEmail: state.contactEmail,
          contactPhone: state.contactPhone,
          productName: state.selectedProducts[0]?.name || '',
          formatName: state.selectedFormat?.name || '',
          brandName: state.brandName,
          weight: state.selectedFormat?.weight || '',
          designImageDataUrl: state.generatedImageDataUrl || '',
          isPhysicalSample,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Error al enviar');
      }

      setSubmitSuccess('¡Cotización enviada! Revisa tu correo.');
    } catch (err: any) {
      setSubmitError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSampleConfirm = async () => {
    if (!canSubmit || isSampleSubmitting) return;
    setIsSampleSubmitting(true);
    try {
      const res = await fetch('/api/send-quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contactName: state.contactName,
          contactEmail: state.contactEmail,
          contactPhone: state.contactPhone,
          productName: state.selectedProducts[0]?.name || '',
          formatName: state.selectedFormat?.name || '',
          brandName: state.brandName,
          weight: state.selectedFormat?.weight || '',
          designImageDataUrl: state.generatedImageDataUrl || '',
          isPhysicalSample: true,
        }),
      });
      if (!res.ok) throw new Error('Error al enviar');
      setSampleSuccess(true);
    } catch {
      // keep modal open on error
    } finally {
      setIsSampleSubmitting(false);
    }
  };

  const handleDownloadPDF = async () => {
    await generateQuotePDF({
      brandName: state.brandName,
      tagline: state.tagline,
      productName: state.selectedProducts[0]?.name || '',
      formatName: state.selectedFormat?.name || '',
      weight: state.selectedFormat?.weight || '',
      primaryColor: state.primaryColor,
      selectedStyle: state.selectedStyle?.name,
      mockupDataUrl: state.mockupDataUrl,
      generatedImageDataUrl: state.generatedImageDataUrl,
      contactName: state.contactName,
      contactEmail: state.contactEmail,
      contactPhone: state.contactPhone,
      moq: state.selectedFormat?.moq,
      pricePerUnit: state.selectedFormat?.pricePerUnit,
      material: state.selectedFormat?.material,
      finish: state.selectedFormat?.finish,
      leadTime: state.selectedFormat?.leadTime,
      dimensions: state.selectedFormat?.dimensions,
      features: state.selectedFormat?.features,
    });
  };

  return (
    <>
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">¡Tu diseño está listo!</h2>
          <p className="text-gray-500">Completa tus datos para recibir tu cotización personalizada</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Mockup + specs */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-gray-200 p-4">
              {(state.mockupDataUrl || state.generatedImageDataUrl) ? (
                <img
                  src={state.mockupDataUrl || state.generatedImageDataUrl!}
                  alt="Mockup"
                  className="w-full rounded-xl object-contain"
                  style={{ maxHeight: '220px' }}
                />
              ) : (
                <div className="w-full h-44 bg-gray-100 rounded-xl flex items-center justify-center text-gray-400">
                  Sin diseño
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-2">
              <h3 className="font-semibold text-gray-900 text-sm mb-3">Resumen del pedido</h3>
              {[
                ['Marca', state.brandName],
                ['Producto', `${state.selectedProducts[0]?.emoji} ${state.selectedProducts[0]?.name} chips`],
                ['Formato', `${state.selectedFormat?.name} ${state.selectedFormat?.weight}`],
                ['Estilo', state.selectedStyle?.name || '—'],
                ['MOQ', state.selectedFormat?.moq ? `${state.selectedFormat.moq.toLocaleString()} pzas` : '—'],
                ['Precio unit.', state.selectedFormat?.pricePerUnit || '—'],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between text-sm">
                  <span className="text-gray-500">{label}</span>
                  <span className="font-medium text-gray-800">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Contact + CTAs */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-900 mb-4">Tus datos de contacto</h3>
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Nombre completo *"
                  value={state.contactName}
                  onChange={(e) => dispatch({ type: 'SET_CONTACT_NAME', payload: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#52B788]"
                />
                <input
                  type="email"
                  placeholder="Correo electrónico *"
                  value={state.contactEmail}
                  onChange={(e) => dispatch({ type: 'SET_CONTACT_EMAIL', payload: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#52B788]"
                />
                <input
                  type="tel"
                  placeholder="Teléfono (opcional)"
                  value={state.contactPhone}
                  onChange={(e) => dispatch({ type: 'SET_CONTACT_PHONE', payload: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#52B788]"
                />
              </div>
            </div>

            {submitSuccess && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-3 text-sm text-green-700">
                ✅ {submitSuccess}
              </div>
            )}
            {submitError && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-600">
                ⚠️ {submitError}
              </div>
            )}

            {/* CTAs 2x2 */}
            <div className="grid grid-cols-2 gap-3">
              {/* PDF */}
              <button
                onClick={handleDownloadPDF}
                className="flex flex-col items-center gap-1.5 bg-[#2D6A4F] text-white py-4 px-3 rounded-xl font-medium text-sm hover:bg-[#1e4d39] transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Descargar PDF
              </button>

              {/* Email cotización */}
              <button
                onClick={() => sendQuote(false)}
                disabled={!canSubmit || isSubmitting}
                className={`flex flex-col items-center gap-1.5 py-4 px-3 rounded-xl font-medium text-sm transition-colors
                  ${canSubmit && !isSubmitting ? 'bg-[#52B788] text-white hover:bg-[#3d9870]' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
              >
                {isSubmitting
                  ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  : <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                }
                Cotización por email
              </button>

              {/* Agendar llamada */}
              <button
                onClick={() => setShowContactModal(true)}
                className="flex flex-col items-center gap-1.5 bg-[#2D6A4F] text-white py-4 px-3 rounded-xl font-medium text-sm hover:bg-[#1e4d39] transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                Agendar llamada
              </button>

              {/* Muestra física → abre modal con producto girando */}
              <button
                onClick={() => { setSampleSuccess(false); setShowSampleModal(true); }}
                className="flex flex-col items-center gap-1.5 bg-[#52B788] text-white py-4 px-3 rounded-xl font-medium text-sm hover:bg-[#3d9870] transition-colors relative overflow-hidden"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                Muestra física
              </button>
            </div>

            <p className="text-xs text-gray-400 text-center">
              * Se requiere nombre y email para enviar cotización o muestra
            </p>
          </div>
        </div>

        <div className="mt-6 text-center">
          <button onClick={prevStep} className="text-gray-400 hover:text-gray-600 text-sm font-medium transition-colors">
            ← Volver a la vista 3D
          </button>
        </div>
      </div>

      {/* Contact / schedule modal */}
      {showContactModal && (
        <ContactModal
          brandName={state.brandName}
          productName={state.selectedProducts[0]?.name || ''}
          formatName={state.selectedFormat?.name || ''}
          weight={state.selectedFormat?.weight || ''}
          contactName={state.contactName}
          onClose={() => setShowContactModal(false)}
        />
      )}

      {/* Physical sample modal */}
      {showSampleModal && (
        <PhysicalSampleModal
          mockupDataUrl={state.mockupDataUrl}
          generatedImageDataUrl={state.generatedImageDataUrl}
          brandName={state.brandName}
          productName={state.selectedProducts[0]?.name || ''}
          formatName={state.selectedFormat?.name || ''}
          weight={state.selectedFormat?.weight || ''}
          contactName={state.contactName}
          contactEmail={state.contactEmail}
          contactPhone={state.contactPhone}
          canSubmit={canSubmit}
          onClose={() => setShowSampleModal(false)}
          onConfirm={handleSampleConfirm}
          isSubmitting={isSampleSubmitting}
          success={sampleSuccess}
        />
      )}
    </>
  );
}
