/**
 * Generate test PDF files (English only — pdfkit default fonts don't support CJK)
 * Run: node scripts/generate-test-pdfs.mjs
 * Deps: npm install pdfkit
 */
import PDFDocument from 'pdfkit'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.resolve(__dirname, '../frontend-user/public')
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true })

const lorem = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.'

const techParagraphs = [
  'Microservices architecture decomposes applications into small, independently deployable services. Each service runs in its own process and communicates via lightweight protocols such as HTTP/REST or gRPC. Key concerns include service discovery, load balancing, circuit breaking, and distributed tracing. Container orchestration platforms like Kubernetes automate deployment, scaling, and management of containerized workloads.',
  'Database indexing is critical for query performance. B+ trees are the most common index structure in relational databases, maintaining sorted data for efficient search, insertion, and deletion in logarithmic time. Covering indexes eliminate the need for table lookups. Composite indexes follow the leftmost prefix rule. Hash indexes excel at equality queries but cannot support range scans.',
  'Frontend performance optimization spans multiple layers: network-level strategies include CDN acceleration, HTTP/2 multiplexing, resource compression, and caching policies. Rendering optimizations focus on critical rendering path, avoiding layout thrashing, and leveraging requestAnimationFrame. Code-level techniques include code splitting, tree shaking, and lazy loading. Runtime optimizations encompass virtual lists, Web Workers, and memory management.',
  'Security best practices follow the OWASP Top 10 guidelines. Parameterized queries prevent SQL injection. Input validation and output encoding mitigate XSS attacks. CSRF tokens protect against cross-site request forgery. Secure session management, least privilege principles, and proper password hashing with bcrypt or scrypt are essential. Content Security Policy headers and CORS configuration provide additional defense layers.',
  'Distributed consensus algorithms like Raft and Paxos ensure data consistency across replicated state machines. The CAP theorem states that a distributed system cannot simultaneously guarantee consistency, availability, and partition tolerance. Eventual consistency models guarantee that all replicas converge given sufficient time without new updates. CRDTs provide conflict-free replicated data types that achieve eventual consistency without coordination.',
  'Continuous integration and delivery pipelines automate the build, test, and deployment process. Infrastructure as Code tools like Terraform and Pulumi enable declarative infrastructure management. GitOps practices use Git repositories as the single source of truth for both application and infrastructure configuration. Observability platforms combining metrics, logs, and traces provide comprehensive system visibility.',
]

// ============================================================
// test.pdf — 200-page stress test
// ============================================================
function generateTestPdf() {
  return new Promise((resolve) => {
    const doc = new PDFDocument({ size: 'A4', margin: 40 })
    const ws = fs.createWriteStream(path.join(OUT, 'test.pdf'))
    doc.pipe(ws)

    doc.fontSize(28).text('Large Document Stress Test', { align: 'center' })
    doc.moveDown(1)
    doc.fontSize(12).text('200 pages of dense text for scroll performance testing', { align: 'center' })
    doc.moveDown(0.5)
    doc.fontSize(10).fillColor('#888').text('Validates rendering pipeline, LRU page recycling, and memory management', { align: 'center' })
    doc.fillColor('#000')
    doc.addPage()

    for (let page = 0; page < 199; page++) {
      const topic = techParagraphs[page % techParagraphs.length]
      const pn = page + 2

      doc.fontSize(14).fillColor('#1677ff').text(`Section ${pn}: ${['Microservices','Database Indexing','Frontend Performance','Security Practices','Distributed Systems','CI/CD Pipelines'][page % 6]}`)
      doc.fillColor('#000').moveDown(0.5)

      for (let p = 0; p < 8; p++) {
        doc.fontSize(9).text(`[P${pn}-${p+1}] ${topic}`, { align: 'justify', lineGap: 1.5 })
        doc.moveDown(0.3)
      }

      doc.fontSize(8).fillColor('#666')
      for (let r = 0; r < 5; r++) {
        doc.text(`  Row ${r+1}: ID=${pn*100+r} | Timestamp=${Date.now()+r} | Status=Active | Metric=${(Math.random()*100).toFixed(2)}% | Hash=${Math.random().toString(36).slice(2,14)} | Node=node-${String.fromCharCode(65+r)}`)
      }
      doc.fillColor('#000')
      if (page < 198) doc.addPage()
    }

    doc.end()
    ws.on('finish', () => { console.log('test.pdf generated (~200 pages)'); resolve() })
  })
}

// ============================================================
// document.pdf — 50-page mixed content (graphics + text)
// ============================================================
function generateDocumentPdf() {
  return new Promise((resolve) => {
    const doc = new PDFDocument({ size: 'A4', margin: 50 })
    const ws = fs.createWriteStream(path.join(OUT, 'document.pdf'))
    doc.pipe(ws)

    doc.fontSize(26).text('Mixed Content Test Document', { align: 'center' })
    doc.moveDown(1)
    doc.fontSize(12).text('Graphics, text, color blocks, lines — 50 pages', { align: 'center' })
    doc.addPage()

    const colors = ['#1677ff','#52c41a','#faad14','#ff4d4f','#722ed1','#13c2c2']

    for (let page = 0; page < 48; page++) {
      const pn = page + 2
      const color = colors[page % colors.length]

      // Header
      doc.fontSize(8).fillColor('#999').text(`Mixed Content Test — Page ${pn}`, 50, 30, { align: 'right', width: 495 })
      doc.fillColor('#000')
      doc.fontSize(16).text(`Chapter ${pn}: Layout & Graphics Test`, 50, 60)
      doc.moveDown(0.5)

      // Colored rectangles
      const rectY = doc.y
      doc.rect(50, rectY, 120, 60).fill(color)
      doc.rect(180, rectY, 120, 60).fillOpacity(0.5).fill(color)
      doc.rect(310, rectY, 120, 60).fillOpacity(0.25).fill(color)
      doc.fillOpacity(1)
      doc.y = rectY + 70

      // Circles
      const circY = doc.y + 30
      doc.circle(110, circY, 25).fillOpacity(0.6).fill(color)
      doc.circle(200, circY, 20).lineWidth(1.5).stroke(color)
      doc.circle(270, circY, 15).fillOpacity(0.3).fill(color)
      doc.fillOpacity(1)
      doc.y = circY + 40

      // Text content
      doc.fontSize(10).fillColor('#333')
      doc.text(`This is page ${pn}. It contains colored rectangles, circles, and multiple paragraphs to test TextLayer positioning accuracy in mixed graphic-text layouts.`, { align: 'justify' })
      doc.moveDown(0.5)

      // Highlighted box
      const bY = doc.y
      doc.rect(50, bY, 495, 36).fill('#f6f8fa')
      doc.fontSize(9).fillColor('#24292e')
        .text(`Info: Page ${pn} renders ${3 + page%4} graphic elements and ${4 + page%3} text blocks using ${color} as the primary accent color.`, 60, bY + 10, { width: 475 })
      doc.fillColor('#000')
      doc.y = bY + 46

      // Paragraphs
      for (let p = 0; p < 3; p++) {
        doc.fontSize(9).text(p % 2 === 0 ? techParagraphs[p % techParagraphs.length] : lorem, { align: 'justify', lineGap: 1.5 })
        doc.moveDown(0.5)
      }

      // Separator
      doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke('#e8e8e8')
      doc.moveDown(0.5)
      doc.fontSize(7).fillColor('#bbb').text(`Generated ${new Date().toISOString()} | Page ${pn}/50`, { align: 'center' })
      doc.fillColor('#000')

      if (page < 47) doc.addPage()
    }

    doc.end()
    ws.on('finish', () => { console.log('document.pdf generated (~50 pages)'); resolve() })
  })
}

async function main() {
  console.log('Generating test PDFs...')
  console.log(`Output: ${OUT}\n`)
  await generateTestPdf()
  await generateDocumentPdf()
  console.log('\nDone! test.pdf and document.pdf are ready.')
  console.log('sample.pdf is the TracemonKey paper (pre-downloaded).')
}

main().catch(console.error)
