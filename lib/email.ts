import { Resend } from 'resend';
import { QuoteRequest } from './types';

export async function sendQuoteEmails(data: QuoteRequest): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error('RESEND_API_KEY not configured');

  const resend = new Resend(apiKey);
  const teamEmail = process.env.ILUMINA_TEAM_EMAIL || 'compras@iluminaalimentos.com';

  const subject = data.isPhysicalSample
    ? `Solicitud de Muestra Física — ${data.brandName}`
    : `Nueva Cotización — ${data.brandName}`;

  const requestType = data.isPhysicalSample ? 'muestra física' : 'cotización';

  // Email to client
  const clientHtml = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f8fdf9;">
  <div style="background: #2D6A4F; color: white; padding: 24px; border-radius: 12px 12px 0 0;">
    <h1 style="margin: 0; font-size: 22px;">Ilumina Alimentos</h1>
    <p style="margin: 4px 0 0; opacity: 0.85;">Tu solicitud ha sido recibida</p>
  </div>
  <div style="background: white; padding: 24px; border-radius: 0 0 12px 12px; border: 1px solid #e5e7eb;">
    <p>Hola <strong>${data.contactName}</strong>,</p>
    <p>Hemos recibido tu solicitud de <strong>${requestType}</strong> para el empaque de <strong>${data.brandName}</strong>. Nuestro equipo de ventas te contactará en las próximas 24 horas hábiles.</p>

    <div style="background: #f8fdf9; border: 1px solid #95D5B2; border-radius: 8px; padding: 16px; margin: 20px 0;">
      <h3 style="color: #2D6A4F; margin: 0 0 12px;">Resumen de tu pedido</h3>
      <table style="width: 100%; border-collapse: collapse;">
        <tr><td style="padding: 4px 0; color: #666;">Marca:</td><td style="font-weight: bold;">${data.brandName}</td></tr>
        <tr><td style="padding: 4px 0; color: #666;">Producto:</td><td>${data.productName} chips</td></tr>
        <tr><td style="padding: 4px 0; color: #666;">Formato:</td><td>${data.formatName} (${data.weight})</td></tr>
        <tr><td style="padding: 4px 0; color: #666;">Tipo:</td><td style="text-transform: capitalize;">${requestType}</td></tr>
      </table>
    </div>

    <p style="color: #666; font-size: 14px;">¿Tienes preguntas? Responde a este correo o escríbenos a <a href="mailto:${teamEmail}" style="color: #2D6A4F;">${teamEmail}</a></p>

    <p style="color: #2D6A4F; font-weight: bold;">¡Gracias por considerar Ilumina Alimentos!</p>
    <p style="color: #666; font-size: 12px; margin-top: 20px; border-top: 1px solid #e5e7eb; padding-top: 16px;">Ilumina Alimentos · Maquila de botanas vegetales premium · Hecho en México 🇲🇽</p>
  </div>
</body>
</html>`;

  // Email to team
  const teamHtml = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: #1e3a2f; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
    <h2 style="margin: 0;">🔔 Nueva ${requestType} — ${data.brandName}</h2>
  </div>
  <div style="background: white; padding: 20px; border: 1px solid #e5e7eb; border-radius: 0 0 8px 8px;">
    <h3>Datos del prospecto</h3>
    <table style="width: 100%; border-collapse: collapse;">
      <tr><td style="padding: 6px 0; color: #666; width: 140px;">Nombre:</td><td><strong>${data.contactName}</strong></td></tr>
      <tr><td style="padding: 6px 0; color: #666;">Email:</td><td><a href="mailto:${data.contactEmail}">${data.contactEmail}</a></td></tr>
      <tr><td style="padding: 6px 0; color: #666;">Teléfono:</td><td>${data.contactPhone || 'No proporcionado'}</td></tr>
    </table>

    <h3>Detalles del empaque</h3>
    <table style="width: 100%; border-collapse: collapse;">
      <tr><td style="padding: 6px 0; color: #666; width: 140px;">Marca:</td><td><strong>${data.brandName}</strong></td></tr>
      <tr><td style="padding: 6px 0; color: #666;">Producto:</td><td>${data.productName} chips</td></tr>
      <tr><td style="padding: 6px 0; color: #666;">Formato:</td><td>${data.formatName} (${data.weight})</td></tr>
      <tr><td style="padding: 6px 0; color: #666;">Tipo solicitud:</td><td style="text-transform: capitalize; font-weight: bold; color: ${data.isPhysicalSample ? '#D63031' : '#2D6A4F'};">${requestType}</td></tr>
    </table>

    ${data.designImageDataUrl ? `
    <h3>Diseño generado</h3>
    <img src="${data.designImageDataUrl}" alt="Diseño" style="max-width: 300px; border-radius: 8px; border: 1px solid #e5e7eb;" />
    ` : ''}

    <div style="margin-top: 20px; padding: 12px; background: #f8fdf9; border-radius: 8px; border-left: 4px solid #2D6A4F;">
      <p style="margin: 0; font-size: 13px; color: #555;">Responde en las próximas <strong>24 horas hábiles</strong> para optimizar la conversión.</p>
    </div>
  </div>
</body>
</html>`;

  // NOTE: Using onboarding@resend.dev as sender until iluminaalimentos.com
  // is verified in Resend dashboard (Settings → Domains).
  // After verification, change to: 'Ilumina Alimentos <noreply@iluminaalimentos.com>'
  const FROM_ADDRESS = 'Ilumina Alimentos <onboarding@resend.dev>';

  // Send both emails concurrently
  await Promise.all([
    resend.emails.send({
      from: FROM_ADDRESS,
      to: [data.contactEmail],
      subject: `Recibimos tu solicitud — ${data.brandName}`,
      html: clientHtml,
    }),
    resend.emails.send({
      from: FROM_ADDRESS,
      to: [teamEmail],
      subject,
      html: teamHtml,
    }),
  ]);
}
