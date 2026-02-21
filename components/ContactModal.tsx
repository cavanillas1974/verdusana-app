'use client';

interface ContactModalProps {
  brandName: string;
  productName: string;
  formatName: string;
  weight: string;
  contactName: string;
  onClose: () => void;
}

export default function ContactModal({
  brandName,
  productName,
  formatName,
  weight,
  contactName,
  onClose,
}: ContactModalProps) {
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP || '5215512345678';
  const teamEmail = 'compras@iluminaalimentos.com';

  const clientGreeting = contactName ? `Hola, soy ${contactName}.` : 'Hola!';
  const summary = brandName
    ? `${clientGreeting} Acabo de diseñar el empaque para mi marca *${brandName}* (chips de ${productName}, formato ${formatName} ${weight}) en la plataforma de Ilumina. Me gustaría agendar una llamada para platicar la cotización. ¿Cuándo tienen disponibilidad?`
    : `${clientGreeting} Me gustaría agendar una llamada con el equipo de Ilumina para cotizar un empaque personalizado. ¿Cuándo tienen disponibilidad?`;

  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(summary)}`;

  const emailSubject = brandName
    ? `Agendar llamada — Cotización empaque ${brandName}`
    : 'Quiero agendar llamada — Cotización de empaque';

  const emailBody = brandName
    ? `Hola equipo Ilumina,\n\nAcabo de diseñar el empaque para mi marca "${brandName}" en su plataforma.\n\nDetalles:\n- Producto: chips de ${productName}\n- Formato: ${formatName} (${weight})\n- Nombre del solicitante: ${contactName || 'No especificado'}\n\nMe gustaría agendar una llamada para revisar la cotización y próximos pasos.\n\n¿Cuándo tienen disponibilidad?\n\nSaludos`
    : 'Hola equipo Ilumina,\n\nMe gustaría agendar una llamada para cotizar un empaque personalizado.\n\n¿Cuándo tienen disponibilidad?\n\nSaludos';

  const mailtoUrl = `mailto:${teamEmail}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="bg-[#2D6A4F] px-6 pt-6 pb-5">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <h2 className="text-xl font-bold text-white">Agendar llamada</h2>
          <p className="text-[#95D5B2] text-sm mt-1">
            Platica con nuestro equipo y cierra tu pedido
          </p>
        </div>

        {/* Context pill */}
        {brandName && (
          <div className="mx-6 -mt-3 bg-white border border-[#95D5B2] rounded-xl px-4 py-2 shadow-sm flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-[#52B788] flex-shrink-0" />
            <p className="text-xs text-gray-600">
              Diseño: <span className="font-semibold text-[#2D6A4F]">{brandName}</span>
              {productName && <span className="text-gray-400"> · {productName} {weight}</span>}
            </p>
          </div>
        )}

        <div className="px-6 py-5 space-y-3">
          {/* WhatsApp — primary */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-4 w-full bg-[#25D366] hover:bg-[#20b855] text-white rounded-xl px-5 py-4 transition-colors group"
          >
            {/* WhatsApp icon */}
            <svg className="w-8 h-8 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
            <div className="text-left">
              <div className="font-bold text-base">WhatsApp</div>
              <div className="text-sm text-white/80">Mensaje con tu diseño pre-listo</div>
            </div>
            <svg className="w-4 h-4 ml-auto opacity-70 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </a>

          {/* Email */}
          <a
            href={mailtoUrl}
            className="flex items-center gap-4 w-full bg-white border-2 border-[#2D6A4F] text-[#2D6A4F] hover:bg-[#F0FFF4] rounded-xl px-5 py-4 transition-colors group"
          >
            <svg className="w-8 h-8 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <div className="text-left">
              <div className="font-bold text-base">Correo electrónico</div>
              <div className="text-sm text-gray-500">{teamEmail}</div>
            </div>
            <svg className="w-4 h-4 ml-auto opacity-50 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </a>

          {/* Horario */}
          <div className="bg-gray-50 rounded-xl px-4 py-3 flex items-start gap-3">
            <svg className="w-4 h-4 text-[#52B788] mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="text-xs font-semibold text-gray-700">Horario de atención</p>
              <p className="text-xs text-gray-500 mt-0.5">Lunes a viernes · 9:00 – 18:00 hrs (CDMX)</p>
              <p className="text-xs text-gray-400 mt-0.5">Respuesta en menos de 4 horas hábiles</p>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-100 px-6 py-3 text-center">
          <p className="text-xs text-gray-400">
            Al contactarnos recibirás una propuesta detallada en menos de 24 hrs
          </p>
        </div>
      </div>
    </div>
  );
}
