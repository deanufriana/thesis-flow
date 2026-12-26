import PdfPrinter from 'pdfmake'
import type { TDocumentDefinitions } from 'pdfmake/interfaces'
import QRCode from 'qrcode'
import { createRequire } from 'node:module'
import type { InstitutionSettings } from '#shared/types'

const require = createRequire(import.meta.url)

// Use pdfmake's built-in virtual file system fonts (Roboto) so Nitro builds require zero external TTF copies
function createPrinter() {
  const pdfFonts = require('pdfmake/build/vfs_fonts.js')
  const vfs = pdfFonts?.pdfMake?.vfs || pdfFonts?.vfs || pdfFonts
  const fonts = {
    Roboto: {
      normal: Buffer.from(vfs['Roboto-Regular.ttf'], 'base64'),
      bold: Buffer.from(vfs['Roboto-Medium.ttf'], 'base64'),
      italics: Buffer.from(vfs['Roboto-Italic.ttf'], 'base64'),
      bolditalics: Buffer.from(vfs['Roboto-MediumItalic.ttf'], 'base64'),
    },
  }
  return new PdfPrinter(fonts)
}

function renderPdfBuffer(docDefinition: TDocumentDefinitions): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const printer = createPrinter()
      const doc = printer.createPdfKitDocument(docDefinition)
      const chunks: Buffer[] = []
      doc.on('data', (chunk: Buffer) => chunks.push(chunk))
      doc.on('end', () => resolve(Buffer.concat(chunks)))
      doc.on('error', reject)
      doc.end()
    } catch (err) {
      reject(err)
    }
  })
}

export interface GuidanceCardPdfData {
  institution: InstitutionSettings
  verifyUrl: string
  student: {
    name: string
    identityNumber: string
    department: string
    concentration: string
  }
  thesis: {
    title: string
    stage: string
    qrToken: string
  }
  supervisors: Array<{
    position: number
    name: string
    identityNumber: string
    proposalStatus: string
    thesisStatus: string
  }>
  logs: Array<{
    meetingDate: string
    lecturerName: string
    note: string
    isVerified: boolean
  }>
}

export async function generateGuidanceCardPdf(data: GuidanceCardPdfData): Promise<Buffer> {
  const qrDataUrl = await QRCode.toDataURL(data.verifyUrl, {
    width: 140,
    margin: 1,
    color: { dark: '#0f172a', light: '#ffffff' },
  })

  const supervisorText = data.supervisors
    .sort((a, b) => a.position - b.position)
    .map(
      (s) =>
        `Advisor ${s.position}: ${s.name} (${s.identityNumber}) — Proposal: ${s.proposalStatus}, Thesis: ${s.thesisStatus}`,
    )

  const tableBody = [
    [
      { text: '#', bold: true, fillColor: '#f1f5f9' },
      { text: 'Date', bold: true, fillColor: '#f1f5f9' },
      { text: 'Advisor', bold: true, fillColor: '#f1f5f9' },
      { text: 'Consultation Notes', bold: true, fillColor: '#f1f5f9' },
      { text: 'Status', bold: true, fillColor: '#f1f5f9' },
    ],
    ...data.logs.map((log, i) => [
      String(i + 1),
      log.meetingDate,
      log.lecturerName,
      log.note,
      log.isVerified ? 'Verified' : 'Pending',
    ]),
  ]

  if (data.logs.length === 0) {
    tableBody.push([
      { text: '—', bold: false, fillColor: '#ffffff' },
      { text: '—', bold: false, fillColor: '#ffffff' },
      { text: '—', bold: false, fillColor: '#ffffff' },
      { text: 'No guidance entries recorded yet.', bold: false, fillColor: '#ffffff' },
      { text: '—', bold: false, fillColor: '#ffffff' },
    ])
  }

  const docDefinition: TDocumentDefinitions = {
    pageSize: 'A4',
    pageMargins: [40, 40, 40, 50],
    defaultStyle: { font: 'Roboto', fontSize: 10, color: '#0f172a' },
    content: [
      {
        columns: [
          {
            stack: [
              { text: data.institution.name.toUpperCase(), fontSize: 14, bold: true },
              { text: data.institution.faculty, fontSize: 11, color: '#334155', margin: [0, 2, 0, 0] },
              { text: data.institution.address, fontSize: 9, color: '#64748b', margin: [0, 2, 0, 0] },
            ],
          },
          {
            width: 90,
            stack: [
              { image: qrDataUrl, width: 76, alignment: 'right' },
              { text: 'Scan to verify', fontSize: 7, color: '#64748b', alignment: 'right', margin: [0, 2, 0, 0] },
            ],
          },
        ],
      },
      { canvas: [{ type: 'line', x1: 0, y1: 8, x2: 515, y2: 8, lineWidth: 1.2, lineColor: '#0f172a' }] },
      {
        text: 'THESIS GUIDANCE CARD',
        fontSize: 13,
        bold: true,
        alignment: 'center',
        margin: [0, 16, 0, 4],
      },
      {
        text: `Academic Year ${data.institution.academicYear}`,
        fontSize: 9,
        color: '#64748b',
        alignment: 'center',
        margin: [0, 0, 0, 14],
      },
      {
        table: {
          widths: [110, '*'],
          body: [
            [{ text: 'Student Name', bold: true }, data.student.name],
            [{ text: 'Student ID (NIM)', bold: true }, data.student.identityNumber],
            [{ text: 'Department', bold: true }, `${data.student.department} / ${data.student.concentration}`],
            [{ text: 'Thesis Title', bold: true }, data.thesis.title],
            [{ text: 'Current Stage', bold: true }, data.thesis.stage],
            [{ text: 'Verification Code', bold: true }, data.thesis.qrToken],
          ],
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 12],
      },
      { text: 'Assigned Advisors', bold: true, margin: [0, 4, 0, 4] },
      { ul: supervisorText, fontSize: 9.5, margin: [0, 0, 0, 14] },
      { text: 'Guidance Log History', bold: true, margin: [0, 0, 0, 6] },
      {
        table: {
          headerRows: 1,
          widths: [24, 70, 110, '*', 52],
          body: tableBody,
        },
        layout: 'lightHorizontalLines',
        fontSize: 9,
      },
    ],
    footer: (currentPage, pageCount) => ({
      columns: [
        {
          text: `Generated electronically by ThesisFlow • ${data.institution.city}`,
          fontSize: 8,
          color: '#64748b',
          margin: [40, 0, 0, 0],
        },
        {
          text: `Page ${currentPage} of ${pageCount}`,
          fontSize: 8,
          color: '#64748b',
          alignment: 'right',
          margin: [0, 0, 40, 0],
        },
      ],
    }),
  }

  return renderPdfBuffer(docDefinition)
}

export async function generateTitleSubmissionPdf(data: {
  institution: InstitutionSettings
  studentName: string
  studentId: string
  department: string
  concentration: string
  title: string
  description: string
  submittedDate: string
}): Promise<Buffer> {
  const docDefinition: TDocumentDefinitions = {
    pageSize: 'A4',
    pageMargins: [48, 48, 48, 48],
    defaultStyle: { font: 'Roboto', fontSize: 10.5, color: '#0f172a', lineHeight: 1.35 },
    content: [
      { text: data.institution.name.toUpperCase(), fontSize: 14, bold: true, alignment: 'center' },
      { text: data.institution.faculty, fontSize: 11, color: '#334155', alignment: 'center' },
      { text: data.institution.address, fontSize: 9, color: '#64748b', alignment: 'center', margin: [0, 2, 0, 10] },
      { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 499, y2: 0, lineWidth: 1.2, lineColor: '#0f172a' }] },
      { text: 'THESIS TITLE SUBMISSION FORM', fontSize: 13, bold: true, alignment: 'center', margin: [0, 18, 0, 16] },
      { text: `${data.institution.city}, ${data.submittedDate}`, alignment: 'right', margin: [0, 0, 0, 14] },
      {
        table: {
          widths: [130, '*'],
          body: [
            [{ text: 'Student Name', bold: true }, data.studentName],
            [{ text: 'Student ID (NIM)', bold: true }, data.studentId],
            [{ text: 'Department', bold: true }, data.department],
            [{ text: 'Concentration', bold: true }, data.concentration],
          ],
        },
        layout: 'noBorders',
        margin: [0, 0, 0, 14],
      },
      { text: 'Proposed Thesis Title:', bold: true, margin: [0, 0, 0, 4] },
      { text: data.title, italics: true, margin: [0, 0, 0, 12] },
      { text: 'Abstract / Idea Summary:', bold: true, margin: [0, 0, 0, 4] },
      { text: data.description, alignment: 'justify', margin: [0, 0, 0, 32] },
      {
        columns: [
          {
            stack: [
              { text: 'Head of Program (Kaprodi)', margin: [0, 0, 0, 48] },
              { text: '_________________________', color: '#475569' },
            ],
          },
          {
            alignment: 'right',
            stack: [
              { text: 'Submitted by,', margin: [0, 0, 0, 48] },
              { text: data.studentName, bold: true },
              { text: data.studentId, fontSize: 9, color: '#64748b' },
            ],
          },
        ],
      },
    ],
  }

  return renderPdfBuffer(docDefinition)
}
