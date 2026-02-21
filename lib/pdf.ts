export interface PdfData {
  brandName: string;
  tagline?: string;
  productName: string;
  formatName: string;
  weight: string;
  primaryColor: string;
  selectedStyle?: string;
  mockupDataUrl: string | null;
  generatedImageDataUrl: string | null;
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  moq?: number;
  pricePerUnit?: string;
  // Extended specs
  material?: string;
  finish?: string;
  leadTime?: string;
  dimensions?: string;
  features?: string[];
}

// Hex color to RGB array
function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16) || 0;
  const g = parseInt(clean.substring(2, 4), 16) || 0;
  const b = parseInt(clean.substring(4, 6), 16) || 0;
  return [r, g, b];
}

// Format date as DD/MM/YYYY
function formatDate(): string {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

// Random folio number
function generateFolio(): string {
  return `ILM-${Date.now().toString().slice(-8)}`;
}

export async function generateQuotePDF(data: PdfData): Promise<void> {
  const { jsPDF } = await import('jspdf');

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const pageW = 210;
  const pageH = 297;
  const margin = 18;
  const contentW = pageW - margin * 2;

  const [pr, pg, pb] = hexToRgb(data.primaryColor || '#2D6A4F');
  const green: [number, number, number] = [45, 106, 79];
  const greenMid: [number, number, number] = [82, 183, 136];
  const greenLight: [number, number, number] = [149, 213, 178];

  const folio = generateFolio();
  const dateStr = formatDate();

  // ─────────────────────────────────────────
  // HEADER: dark green full-width band
  // ─────────────────────────────────────────
  doc.setFillColor(...green);
  doc.rect(0, 0, pageW, 42, 'F');

  // Accent stripe
  doc.setFillColor(...greenMid);
  doc.rect(0, 42, pageW, 3, 'F');

  // Logo placeholder / company name
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('Ilumina Alimentos', margin, 16);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(149, 213, 178);
  doc.text('Maquila de botanas vegetales premium · Hecho en México 🇲🇽', margin, 22);

  // Dividing vertical line in header
  doc.setDrawColor(149, 213, 178);
  doc.setLineWidth(0.3);
  doc.line(pageW - 70, 5, pageW - 70, 40);

  // Right side of header: folio + date
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('COTIZACIÓN', pageW - 65, 12);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(folio, pageW - 65, 18);
  doc.setFontSize(8);
  doc.text(`Fecha: ${dateStr}`, pageW - 65, 24);
  doc.text('Válida: 30 días', pageW - 65, 30);
  doc.text('compras@iluminaalimentos.com', pageW - 65, 36);

  // Document title below stripe
  let y = 54;
  doc.setTextColor(...green);
  doc.setFontSize(15);
  doc.setFont('helvetica', 'bold');
  doc.text('PROPUESTA DE EMPAQUE PERSONALIZADO', margin, y);

  // ─────────────────────────────────────────
  // TWO COLUMN LAYOUT
  // ─────────────────────────────────────────
  y += 8;

  const col1X = margin;
  const col2X = margin + contentW * 0.52 + 4;
  const col1W = contentW * 0.52;
  const col2W = contentW * 0.48 - 4;

  // ── LEFT COLUMN ──

  // Brand card
  doc.setFillColor(248, 253, 249);
  doc.setDrawColor(...greenLight);
  doc.roundedRect(col1X, y, col1W, 28, 3, 3, 'FD');

  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...greenMid);
  doc.text('MARCA DEL CLIENTE', col1X + 5, y + 7);

  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...green);
  doc.text(data.brandName, col1X + 5, y + 16);

  if (data.tagline) {
    doc.setFontSize(9);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100, 120, 110);
    doc.text(`"${data.tagline}"`, col1X + 5, y + 23);
  }

  y += 33;

  // Product specs table
  doc.setFillColor(...green);
  doc.roundedRect(col1X, y, col1W, 8, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('ESPECIFICACIONES DEL PRODUCTO', col1X + 5, y + 5.5);

  y += 10;

  const rows: [string, string][] = [
    ['Producto', `${data.productName} chips`],
    ['Formato', `${data.formatName}`],
    ['Peso neto', data.weight],
    ['Estilo de diseño', data.selectedStyle || 'Personalizado'],
    ['Material', data.material || 'BOPP metalizado + PE'],
    ['Acabado', data.finish || 'Mate soft-touch'],
    ['Dimensiones', data.dimensions || '—'],
  ];

  rows.forEach(([label, value], i) => {
    const rowY = y + i * 8;
    if (i % 2 === 0) {
      doc.setFillColor(248, 253, 249);
      doc.rect(col1X, rowY, col1W, 8, 'F');
    }
    doc.setTextColor(100, 110, 105);
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'bold');
    doc.text(label, col1X + 3, rowY + 5.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(40, 50, 45);
    const valueX = col1X + col1W * 0.45;
    doc.text(value, valueX, rowY + 5.5);
  });

  // Border around table
  doc.setDrawColor(...greenLight);
  doc.setLineWidth(0.3);
  doc.rect(col1X, y, col1W, rows.length * 8, 'S');

  y += rows.length * 8 + 5;

  // Pricing & Commercial Terms
  doc.setFillColor(...green);
  doc.roundedRect(col1X, y, col1W, 8, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('TÉRMINOS COMERCIALES', col1X + 5, y + 5.5);

  y += 10;

  const terms: [string, string][] = [
    ['Pedido mínimo (MOQ)', data.moq ? `${data.moq.toLocaleString()} piezas` : 'Consultar'],
    ['Precio estimado/unidad', data.pricePerUnit || 'Cotización personalizada'],
    ['Tiempo de entrega', data.leadTime || '12-15 días hábiles'],
    ['Condiciones de pago', '50% anticipo, 50% contra entrega'],
    ['Moneda', 'Pesos mexicanos (MXN)'],
    ['Validez de cotización', '30 días calendario'],
  ];

  terms.forEach(([label, value], i) => {
    const rowY = y + i * 8;
    if (i % 2 === 0) {
      doc.setFillColor(248, 253, 249);
      doc.rect(col1X, rowY, col1W, 8, 'F');
    }
    doc.setTextColor(100, 110, 105);
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'bold');
    doc.text(label, col1X + 3, rowY + 5.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(40, 50, 45);
    doc.text(value, col1X + col1W * 0.5, rowY + 5.5);
  });

  doc.setDrawColor(...greenLight);
  doc.setLineWidth(0.3);
  doc.rect(col1X, y, col1W, terms.length * 8, 'S');

  // ── RIGHT COLUMN ──

  let y2 = 62; // Reset to top of content area

  // Design image
  const imageToUse = data.mockupDataUrl || data.generatedImageDataUrl;
  if (imageToUse) {
    doc.setFillColor(...green);
    doc.roundedRect(col2X, y2, col2W, 8, 2, 2, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('DISEÑO DE EMPAQUE', col2X + 5, y2 + 5.5);
    y2 += 10;

    const imgH = 80;
    const imgX = col2X + (col2W - col2W * 0.9) / 2;
    try {
      doc.addImage(imageToUse, 'PNG', imgX, y2, col2W * 0.9, imgH, undefined, 'FAST');
    } catch {
      doc.setFillColor(240, 240, 240);
      doc.rect(imgX, y2, col2W * 0.9, imgH, 'F');
      doc.setTextColor(150, 150, 150);
      doc.setFontSize(9);
      doc.text('Diseño generado por IA', col2X + col2W / 2, y2 + imgH / 2, { align: 'center' });
    }
    doc.setDrawColor(...greenLight);
    doc.setLineWidth(0.5);
    doc.rect(imgX, y2, col2W * 0.9, imgH, 'S');
    y2 += imgH + 4;

    doc.setTextColor(120, 130, 125);
    doc.setFontSize(7);
    doc.setFont('helvetica', 'italic');
    doc.text('* Diseño conceptual generado por IA — el resultado final puede variar', col2X, y2);
    y2 += 8;
  }

  // Contact info box
  if (data.contactName || data.contactEmail) {
    doc.setFillColor(248, 253, 249);
    doc.setDrawColor(...greenLight);
    doc.roundedRect(col2X, y2, col2W, 8, 2, 2, 'F');
    doc.setTextColor(...green);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('DATOS DEL SOLICITANTE', col2X + 5, y2 + 5.5);
    y2 += 10;

    const contact: [string, string][] = [];
    if (data.contactName) contact.push(['Nombre', data.contactName]);
    if (data.contactEmail) contact.push(['Correo', data.contactEmail]);
    if (data.contactPhone) contact.push(['Teléfono', data.contactPhone]);

    contact.forEach(([label, value]) => {
      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(100, 110, 105);
      doc.text(`${label}:`, col2X + 3, y2);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(40, 50, 45);
      doc.text(value, col2X + 22, y2);
      y2 += 6;
    });

    y2 += 4;
  }

  // Features / capabilities box
  if (data.features && data.features.length > 0) {
    doc.setFillColor(240, 250, 245);
    doc.setDrawColor(...greenLight);
    doc.roundedRect(col2X, y2, col2W, 8, 2, 2, 'F');
    doc.setTextColor(...green);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('CARACTERÍSTICAS DEL EMPAQUE', col2X + 5, y2 + 5.5);
    y2 += 10;

    data.features.slice(0, 6).forEach((feat) => {
      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(60, 80, 70);
      doc.text(`✓  ${feat}`, col2X + 3, y2);
      y2 += 5.5;
    });
    y2 += 4;
  }

  // ─────────────────────────────────────────
  // SERVICES SECTION (below both columns)
  // ─────────────────────────────────────────
  const bottomY = Math.max(y + terms.length * 8 + 10, y2 + 5);

  if (bottomY < pageH - 55) {
    const servicesY = bottomY + 3;

    doc.setFillColor(...green);
    doc.roundedRect(margin, servicesY, contentW, 8, 3, 3, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('SERVICIOS INCLUIDOS EN LA MAQUILA', margin + 5, servicesY + 5.5);

    const services = [
      'Formulación y desarrollo de receta',
      'Diseño gráfico del empaque',
      'Gestión de certificaciones NOM-051',
      'Impresión flexográfica / rotograbado',
      'Control de calidad en cada lote',
      'Logística y distribución (opcional)',
    ];

    const svcY = servicesY + 11;
    const colWidth = contentW / 3;
    services.forEach((svc, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(60, 80, 70);
      doc.text(`✓  ${svc}`, margin + col * colWidth, svcY + row * 7);
    });
  }

  // ─────────────────────────────────────────
  // FOOTER
  // ─────────────────────────────────────────
  doc.setFillColor(...green);
  doc.rect(0, pageH - 22, pageW, 22, 'F');

  // Accent line above footer
  doc.setFillColor(...greenMid);
  doc.rect(0, pageH - 23, pageW, 1, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text('Ilumina Alimentos S.A. de C.V.', pageW / 2, pageH - 16, { align: 'center' });

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(149, 213, 178);
  doc.text('compras@iluminaalimentos.com  ·  iluminaalimentos.com  ·  Hecho en México', pageW / 2, pageH - 10, { align: 'center' });

  doc.setFontSize(6.5);
  doc.setTextColor(120, 170, 145);
  doc.text('Este documento es confidencial. Precios sujetos a cambio sin previo aviso. Desarrollado por iamanos.com', pageW / 2, pageH - 5, { align: 'center' });

  // Save
  const filename = `${data.brandName.replace(/\s+/g, '-')}-cotizacion-${folio}.pdf`;
  doc.save(filename);
}
