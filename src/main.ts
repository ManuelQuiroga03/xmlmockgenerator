import JSZip from 'jszip';
import './css/style.css';
import { generateCFDI40 } from './generators/cfdiGenerator';
import type { ComprobanteType, GeneratedCFDI } from './generators/cfdiGenerator';
import { ConfigPanel } from './components/ConfigPanel';
import type { ConfigPanelData } from './components/ConfigPanel';
import { ConsolePanel } from './components/ConsolePanel';
import { ProgressPanel } from './components/ProgressPanel';
import { PreviewModal } from './components/PreviewModal';

// Cache generated XMLs by filename to support direct previews
const xmlCache = new Map<string, string>();

// Initialize components
const progressPanel = new ProgressPanel();
const consolePanel = new ConsolePanel();

const previewModal = new PreviewModal((filename) => {
  consolePanel.log(`XML copiado al portapapeles: ${filename}`, 'info');
});

const configPanel = new ConfigPanel(
  // onGenerate callback
  (config) => handleGeneration(config),
  // onLog callback
  (message, type) => consolePanel.log(message, type)
);

/**
 * Handles the asynchronous CFDI generation and ZIP compilation loop.
 */
function handleGeneration(config: ConfigPanelData): void {
  const { count, docType, complement, serie, startFolio, emisorIndex, receptorIndex } = config;
  
  // Reset states
  xmlCache.clear();
  configPanel.setGenerating(true);
  progressPanel.update(0, 'Iniciando generación de lote...');
  
  let compLabel = 'Ninguno';
  if (docType === 'P') compLabel = 'Pagos 2.0';
  else if (docType === 'N') compLabel = 'Nómina 1.2';
  else if (complement === 'cartaporte') compLabel = 'Carta Porte 3.1';
  else if (complement === 'comercioexterior') compLabel = 'Comercio Exterior 2.0';
  
  const typeLabel = getComprobanteTypeLabel(docType);
  consolePanel.log(`Iniciando lote de ${count} XMLs (${typeLabel} con ${compLabel})`, 'info');
  
  const zip = new JSZip();
  let generatedCount = 0;
  let currentFolio = startFolio;
  
  // Date scheduling (past dates simulated)
  const currentBaseDate = new Date();
  currentBaseDate.setMinutes(currentBaseDate.getMinutes() - count * 15);

  function generateNext() {
    if (generatedCount < count) {
      currentBaseDate.setMinutes(currentBaseDate.getMinutes() + getRandomInt(5, 20));
      
      const itemConfig = {
        tipo: docType,
        complement,
        serie,
        folio: currentFolio.toString(),
        fecha: new Date(currentBaseDate),
        emisorIndex,
        receptorIndex
      };
      
      try {
        const item: GeneratedCFDI = generateCFDI40(itemConfig);
        
        // Save to zip and local cache
        zip.file(item.filename, item.xml);
        xmlCache.set(item.filename, item.xml);
        
        // Log with direct event-driven callback
        consolePanel.log(
          `Archivo generado [${generatedCount + 1}/${count}]: ${item.filename} | Total: $${item.total.toFixed(2)} | UUID: ${item.uuid.substring(0, 8)}...`, 
          'success', 
          {
            label: '[Ver XML]',
            callback: () => previewModal.open(item.filename, item.xml)
          }
        );
        
        generatedCount++;
        currentFolio++;
        
        // Update Progress (Gen represents 80% of total flow)
        const pct = (generatedCount / count) * 80;
        progressPanel.update(pct, `Generados: ${generatedCount} de ${count} XMLs`);
        
        // Schedule next tick
        setTimeout(generateNext, 0);
      } catch (err: any) {
        consolePanel.log(`Error generando CFDI en folio ${currentFolio}: ${err.message || err}`, 'warning');
        generatedCount++;
        currentFolio++;
        setTimeout(generateNext, 0);
      }
    } else {
      // Step 2: ZIP Compression
      progressPanel.update(80, 'Generación completa. Comprimiendo archivos...');
      consolePanel.log('Generación finalizada. Empaquetando archivos XML en formato ZIP...', 'info');
      
      zip.generateAsync({ type: 'blob' }, (metadata) => {
        const zipPct = 80 + (metadata.percent / 100) * 20;
        progressPanel.update(zipPct, `Comprimiendo: ${Math.round(metadata.percent)}%`);
      })
      .then((blob) => {
        progressPanel.update(100, 'Lote descargado con éxito');
        
        // Download anchor click trigger
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const timestampStr = new Date().toISOString().substring(0, 10);
        a.href = url;
        
        const fileSuffix = docType === 'P' 
          ? 'PAGOS' 
          : (docType === 'N' 
            ? 'NOMINA' 
            : (complement === 'cartaporte' 
              ? 'CARTAPORTE31' 
              : (complement === 'comercioexterior' ? 'COMERCIOEXTERIOR' : docType)));
        a.download = `CFDI40_LOTE_${fileSuffix}_${timestampStr}.zip`;
        
        document.body.appendChild(a);
        a.click();
        
        setTimeout(() => {
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }, 100);
        
        consolePanel.log(`Lote completado con éxito. Descarga iniciada: ${a.download}`, 'success');
        configPanel.setGenerating(false);
      })
      .catch((error) => {
        consolePanel.log(`Error comprimiendo ZIP: ${error.message || error}`, 'warning');
        configPanel.setGenerating(false);
        progressPanel.update(0, 'Fallo al comprimir ZIP');
      });
    }
  }

  // Launch async loop
  setTimeout(generateNext, 0);
}

// Helpers
function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getComprobanteTypeLabel(type: ComprobanteType): string {
  switch (type) {
    case 'I': return 'Ingreso (I)';
    case 'E': return 'Egreso (E)';
    case 'T': return 'Traslado (T)';
    case 'P': return 'Pago (P)';
    case 'N': return 'Nómina (N)';
    default: return 'Desconocido';
  }
}

// Refresh Lucide Icons on DOM Load
document.addEventListener('DOMContentLoaded', () => {
  if ((window as any).lucide) {
    (window as any).lucide.createIcons();
  }
});
