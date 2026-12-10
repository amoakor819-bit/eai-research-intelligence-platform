import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { InstitutionalPdfDocument, InstitutionalPdfType } from '../types';
import { sanitizeInstitutionalWriting } from './institutionalWritingService';

export interface PdfGenerationResult {
  blob: Blob;
  dataUri: string;
  filename: string;
  pageCount: number;
}

const DOCUMENT_TYPE_LABELS: Record<InstitutionalPdfType, string> = {
  research_report: 'INSTITUTIONAL RESEARCH REPORT',
  policy_brief: 'STRATEGIC POLICY & LEGISLATIVE BRIEF',
  executive_briefing: 'EXECUTIVE INTELLIGENCE BRIEFING',
  advocacy_memo: 'POLICY ADVOCACY MEMORANDUM',
  community_briefing: 'CIVIC & COMMUNITY EVIDENCE BRIEFING',
  data_summary: 'STATISTICAL & EMPIRICAL DATA SUMMARY',
  meeting_report: 'INSTITUTIONAL DELIBERATION REPORT',
};

/**
 * Generates an institutional-grade PDF compliant with EAI publication standards.
 * Features:
 * - Formal corporate typography in Navy (#0F2137), Slate (#334155), and EAI Gold (#D49A3D)
 * - Anti-fabrication safeguards & honest verification labelling
 * - Multi-page tables with consistent headers and automatic pagination
 * - Standardized confidentiality headers and metadata
 */
export async function generateInstitutionalPdf(
  docData: InstitutionalPdfDocument
): Promise<PdfGenerationResult> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  let cursorY = margin;

  // Header Colors
  const eaiNavy = [15, 33, 55] as [number, number, number];
  const eaiGold = [212, 154, 61] as [number, number, number];
  const slateText = [51, 65, 85] as [number, number, number];
  const mutedText = [100, 116, 139] as [number, number, number];

  // Helper for page headers and footers
  const addHeaderAndFooter = (currentPage: number, totalPages: number) => {
    doc.saveGraphicsState();

    // Top gold brand line
    doc.setFillColor(...eaiGold);
    doc.rect(margin, 10, contentWidth, 1.2, 'F');

    // Header metadata
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...eaiNavy);
    doc.text('EDUCATE AFRICA INSTITUTE (EAI)', margin, 15);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...mutedText);
    const docTypeLabel = DOCUMENT_TYPE_LABELS[docData.documentType] || 'POLICY BRIEF';
    doc.text(docTypeLabel, pageWidth - margin, 15, { align: 'right' });

    // Confidentiality banner if restricted
    if (docData.confidentiality && docData.confidentiality !== 'Public') {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(185, 28, 28); // Rose/Red
      doc.text(`[ ${docData.confidentiality.toUpperCase()} ]`, pageWidth / 2, 15, { align: 'center' });
    }

    // Bottom footer line
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, pageHeight - 14, pageWidth - margin, pageHeight - 14);

    // Footer text
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...mutedText);
    doc.text(
      'Educate Africa Institute | Research, Policy Advocacy & Educational Impact',
      margin,
      pageHeight - 9
    );

    // Page numbers
    doc.text(`Page ${currentPage} of ${totalPages}`, pageWidth - margin, pageHeight - 9, {
      align: 'right',
    });

    doc.restoreGraphicsState();
  };

  // --- 1. COVER / HEADER BLOCK ---
  cursorY += 8;

  // Document Type Sub-badge
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...eaiGold);
  doc.text(DOCUMENT_TYPE_LABELS[docData.documentType] || 'INSTITUTIONAL BRIEF', margin, cursorY);
  cursorY += 6;

  // Main Document Title (Sanitized of decorative characters)
  const cleanTitle = sanitizeInstitutionalWriting(docData.title).sanitizedText;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(...eaiNavy);
  const titleLines = doc.splitTextToSize(cleanTitle, contentWidth);
  doc.text(titleLines, margin, cursorY);
  cursorY += titleLines.length * 7.5;

  // Subtitle if available
  if (docData.subtitle) {
    const cleanSubtitle = sanitizeInstitutionalWriting(docData.subtitle).sanitizedText;
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(10.5);
    doc.setTextColor(...slateText);
    const subLines = doc.splitTextToSize(cleanSubtitle, contentWidth);
    doc.text(subLines, margin, cursorY);
    cursorY += subLines.length * 5.5 + 2;
  } else {
    cursorY += 2;
  }

  // Metadata Grid Box (Grey institutional panel)
  const metaBoxY = cursorY;
  const metaBoxHeight = 22;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, metaBoxY, contentWidth, metaBoxHeight, 2, 2, 'FD');

  doc.setFontSize(7.5);
  // Column 1: Author & Unit
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...eaiNavy);
  doc.text('Author / Investigator:', margin + 4, metaBoxY + 6);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...slateText);
  doc.text(`${docData.author || 'Institutional Research Directorate'}`, margin + 36, metaBoxY + 6);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...eaiNavy);
  doc.text('Responsible Unit:', margin + 4, metaBoxY + 12);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...slateText);
  doc.text(`${docData.responsibleUnit || 'Directorate of Policy & Advocacy'}`, margin + 36, metaBoxY + 12);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...eaiNavy);
  doc.text('Strategic Pillar:', margin + 4, metaBoxY + 18);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...slateText);
  doc.text(`${docData.strategicPillar || 'Policy Reform & Advocacy'}`, margin + 36, metaBoxY + 18);

  // Column 2: Date, Version, Reference
  const col2X = margin + contentWidth / 2 + 5;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...eaiNavy);
  doc.text('Date Issued:', col2X, metaBoxY + 6);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...slateText);
  doc.text(`${docData.date || new Date().toISOString().split('T')[0]}`, col2X + 26, metaBoxY + 6);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...eaiNavy);
  doc.text('Document Version:', col2X, metaBoxY + 12);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...slateText);
  doc.text(`${docData.version || '1.0 (Formal)'}`, col2X + 26, metaBoxY + 12);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...eaiNavy);
  doc.text('Governance Status:', col2X, metaBoxY + 18);
  doc.setFont('helvetica', 'bold');
  if (docData.isVerified) {
    doc.setTextColor(16, 149, 93); // Emerald
    doc.text('VERIFIED & CERTIFIED', col2X + 26, metaBoxY + 18);
  } else {
    doc.setTextColor(217, 119, 6); // Amber
    doc.text('UNVERIFIED DRAFT', col2X + 26, metaBoxY + 18);
  }

  cursorY = metaBoxY + metaBoxHeight + 8;

  // --- 2. EXECUTIVE SUMMARY BLOCK ---
  if (docData.summary) {
    doc.setFillColor(241, 245, 249);
    doc.rect(margin, cursorY, 3, 16, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...eaiNavy);
    doc.text('1. Institutional Executive Summary', margin + 6, cursorY + 4);

    const cleanSummary = sanitizeInstitutionalWriting(docData.summary).sanitizedText;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...slateText);
    const summaryLines = doc.splitTextToSize(cleanSummary, contentWidth - 8);
    doc.text(summaryLines, margin + 6, cursorY + 10);
    cursorY += Math.max(18, summaryLines.length * 4.2 + 12);
  }

  // --- 3. KEY EMPIRICAL METRICS TABLE ---
  if (docData.keyMetrics && docData.keyMetrics.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...eaiNavy);
    doc.text('2. Empirical Baseline & Key Indicators', margin, cursorY);
    cursorY += 4;

    const tableData = docData.keyMetrics.map((m) => [
      m.indicator,
      `${m.value} ${m.unit || ''}`.trim(),
      m.methodology || 'Documented field audit',
    ]);

    const runAutoTable = typeof autoTable === 'function' ? autoTable : (autoTable as any)?.default || ((doc as any).autoTable ? (d: any, opt: any) => (d as any).autoTable(opt) : null);
    if (runAutoTable) {
      runAutoTable(doc, {
      startY: cursorY,
      head: [['Indicator / Observation', 'Empirical Value', 'Methodological Basis']],
      body: tableData,
      theme: 'grid',
      headStyles: {
        fillColor: eaiNavy,
        textColor: [255, 255, 255],
        fontSize: 8,
        fontStyle: 'bold',
      },
      styles: {
        fontSize: 7.5,
        textColor: slateText,
        cellPadding: 2.5,
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
        margin: { left: margin, right: margin },
      });
      cursorY = ((doc as any).lastAutoTable?.finalY || cursorY) + 8;
    } else {
      cursorY += 20;
    }
  }

  // --- 4. DOCUMENT SECTIONS ---
  docData.sections.forEach((sec, idx) => {
    const sectionNumber = (docData.summary ? 2 : 1) + (docData.keyMetrics?.length ? 1 : 0) + idx;
    
    // Check if we need a new page for the heading
    if (cursorY > pageHeight - 35) {
      doc.addPage();
      cursorY = margin + 12;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...eaiNavy);
    doc.text(`${sectionNumber}. ${sec.heading}`, margin, cursorY);
    cursorY += 5;

    const cleanContent = sanitizeInstitutionalWriting(sec.content).sanitizedText;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...slateText);
    const contentLines = doc.splitTextToSize(cleanContent, contentWidth);

    // Print lines with auto page break support
    for (let i = 0; i < contentLines.length; i++) {
      if (cursorY > pageHeight - 20) {
        doc.addPage();
        cursorY = margin + 12;
      }
      doc.text(contentLines[i], margin, cursorY);
      cursorY += 4.5;
    }
    cursorY += 5;
  });

  // --- 5. REFERENCES & CITATIONS ---
  if (docData.references && docData.references.length > 0) {
    if (cursorY > pageHeight - 35) {
      doc.addPage();
      cursorY = margin + 12;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...eaiNavy);
    doc.text('Institutional References & Citations', margin, cursorY);
    cursorY += 4.5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...mutedText);

    docData.references.forEach((ref) => {
      const cleanRef = sanitizeInstitutionalWriting(ref).sanitizedText;
      const refLines = doc.splitTextToSize(`• ${cleanRef}`, contentWidth);
      if (cursorY > pageHeight - 16) {
        doc.addPage();
        cursorY = margin + 12;
      }
      doc.text(refLines, margin, cursorY);
      cursorY += refLines.length * 3.8 + 1.5;
    });
  }

  // --- 6. ADD HEADERS AND FOOTERS TO ALL PAGES ---
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    addHeaderAndFooter(i, totalPages);
  }

  // Format filename cleanly
  const dateStr = (docData.date || new Date().toISOString().split('T')[0]).replace(/[^a-zA-Z0-9-]/g, '');
  const slug = cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 30);
  const filename = `EAI-${docData.documentType.toUpperCase()}-${slug}-${dateStr}.pdf`;

  const blob = doc.output('blob');
  const dataUri = doc.output('datauristring');

  return {
    blob,
    dataUri,
    filename,
    pageCount: totalPages,
  };
}
