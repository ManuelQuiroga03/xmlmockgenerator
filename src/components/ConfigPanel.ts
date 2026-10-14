import type { ComprobanteType, ComplementType } from '../generators/cfdiGenerator';
import { EMISOR_CATALOG, RECEPTOR_CATALOG } from '../generators/mockData';
import type { RFCInfo } from '../generators/mockData';

export interface ConfigPanelData {
  count: number;
  docType: ComprobanteType;
  complement: ComplementType;
  serie: string;
  startFolio: number;
  emisorIndex?: number;
  receptorIndex?: number;
}

/**
 * Component: ConfigPanel
 * Manages the settings form, sliders, select selections, and input locks.
 */
export class ConfigPanel {
  private batchSizeInput: HTMLInputElement;
  private batchSizeValue: HTMLElement;
  private docTypeSelect: HTMLSelectElement;
  private docSerieInput: HTMLInputElement;
  private docFolioStartInput: HTMLInputElement;
  private emisorSelect: HTMLSelectElement;
  private receptorSelect: HTMLSelectElement;
  private complementSelect: HTMLSelectElement;
  private generateBtn: HTMLButtonElement;
  
  private selectedComplement: ComplementType = 'none';
  private onGenerateCallback?: (data: ConfigPanelData) => void;
  private onLogCallback?: (message: string, type: 'info' | 'success' | 'warning') => void;

  constructor(
    onGenerate: (data: ConfigPanelData) => void,
    onLog: (message: string, type: 'info' | 'success' | 'warning') => void
  ) {
    this.batchSizeInput = document.getElementById('batch-size') as HTMLInputElement;
    this.batchSizeValue = document.getElementById('batch-size-value') as HTMLElement;
    this.docTypeSelect = document.getElementById('doc-type-select') as HTMLSelectElement;
    this.docSerieInput = document.getElementById('doc-serie') as HTMLInputElement;
    this.docFolioStartInput = document.getElementById('doc-folio-start') as HTMLInputElement;
    this.emisorSelect = document.getElementById('emisor-select') as HTMLSelectElement;
    this.receptorSelect = document.getElementById('receptor-select') as HTMLSelectElement;
    this.complementSelect = document.getElementById('complement-select') as HTMLSelectElement;
    this.generateBtn = document.getElementById('generate-btn') as HTMLButtonElement;
    
    this.onGenerateCallback = onGenerate;
    this.onLogCallback = onLog;

    this.populateCatalogs();
    this.bindEvents();
    
    // Initial catalog synchronization
    this.updateComplementOptions('I');
  }

  /**
   * Renders Emisor/Receptor options from the SAT test catalogs.
   */
  private populateCatalogs(): void {
    const fill = (select: HTMLSelectElement, catalog: RFCInfo[]) => {
      select.innerHTML = '';
      select.add(new Option(`Aleatorio (${catalog.length} opciones)`, 'random'));
      catalog.forEach((item, index) => {
        select.add(new Option(`${item.rfc} · ${item.name}`, String(index)));
      });
    };

    fill(this.emisorSelect, EMISOR_CATALOG);
    fill(this.receptorSelect, RECEPTOR_CATALOG);
  }

  /**
   * Disables or enables the main submit button.
   */
  setGenerating(isGenerating: boolean): void {
    this.generateBtn.disabled = isGenerating;
    this.generateBtn.setAttribute('aria-busy', String(isGenerating));
    if (isGenerating) {
      this.generateBtn.innerHTML = '<i class="ph-bold ph-circle-notch spin" aria-hidden="true"></i><span>Generando lote…</span>';
    } else {
      this.generateBtn.innerHTML = '<i class="ph-bold ph-download-simple" aria-hidden="true"></i><span>Generar y descargar lote (.zip)</span>';
    }
  }

  private bindEvents(): void {
    // Slider Sync
    this.batchSizeInput.addEventListener('input', () => {
      this.batchSizeValue.textContent = this.batchSizeInput.value;
    });

    // Complement Select Sync
    this.complementSelect.addEventListener('change', () => {
      const val = this.complementSelect.value as ComplementType;
      this.selectedComplement = val;
      
      if (this.onLogCallback) {
        this.onLogCallback(`Complemento cambiado a: ${this.getComplementLabel(val)}`, 'info');
      }
    });

    // Document Type Selection Rules
    this.docTypeSelect.addEventListener('change', () => {
      const type = this.docTypeSelect.value as ComprobanteType;
      this.updateComplementOptions(type);
      
      if (this.onLogCallback) {
        const typeLabel = this.getComprobanteTypeLabel(type);
        const compLabel = this.getComplementLabel(this.selectedComplement);
        this.onLogCallback(`Tipo cambiado a: ${typeLabel}. Cargando complementos válidos (${compLabel}).`, 'info');
      }
    });

    // Submit handler
    this.generateBtn.addEventListener('click', () => {
      if (this.onGenerateCallback) {
        const emisorVal = this.emisorSelect.value;
        const receptorVal = this.receptorSelect.value;

        this.onGenerateCallback({
          count: parseInt(this.batchSizeInput.value),
          docType: this.docTypeSelect.value as ComprobanteType,
          complement: this.selectedComplement,
          serie: this.docSerieInput.value.trim().toUpperCase() || "MOCK",
          startFolio: parseInt(this.docFolioStartInput.value) || 1001,
          emisorIndex: emisorVal === 'random' ? undefined : parseInt(emisorVal),
          receptorIndex: receptorVal === 'random' ? undefined : parseInt(receptorVal)
        });
      }
    });
  }

  /**
   * Reloads and manages availability of complement items based on Comprobante type.
   */
  private updateComplementOptions(type: ComprobanteType): void {
    this.complementSelect.innerHTML = '';
    
    if (type === 'I') {
      this.addComplementOption('none', 'Ninguno (Timbrado Estándar)');
      this.addComplementOption('cartaporte', 'Carta Porte 3.1 (Transporte de Carga)');
      this.addComplementOption('comercioexterior', 'Comercio Exterior 2.0 (Exportación CCE)');
      this.complementSelect.disabled = false;
      this.selectedComplement = 'none';
    } else if (type === 'T') {
      this.addComplementOption('none', 'Ninguno (Tránsito Local)');
      this.addComplementOption('cartaporte', 'Carta Porte 3.1 (Transporte de Carga)');
      this.complementSelect.disabled = false;
      this.selectedComplement = 'none';
    } else if (type === 'E') {
      this.addComplementOption('none', 'Ninguno (Nota de Crédito)');
      this.complementSelect.disabled = true;
      this.selectedComplement = 'none';
    } else if (type === 'P') {
      this.addComplementOption('pagos', 'Recepción de Pagos 2.0 (Amortización)');
      this.complementSelect.disabled = true;
      this.selectedComplement = 'pagos';
    } else if (type === 'N') {
      this.addComplementOption('nomina', 'Nómina 1.2 (Recibo de Sueldo)');
      this.complementSelect.disabled = true;
      this.selectedComplement = 'nomina';
    }
  }

  private addComplementOption(value: string, label: string): void {
    const opt = document.createElement('option');
    opt.value = value;
    opt.textContent = label;
    this.complementSelect.appendChild(opt);
  }

  private getComplementLabel(type: ComplementType): string {
    switch (type) {
      case 'cartaporte': return 'Carta Porte 3.1';
      case 'comercioexterior': return 'Comercio Exterior 2.0';
      case 'pagos': return 'Recepción de Pagos 2.0';
      case 'nomina': return 'Nómina 1.2';
      default: return 'Ninguno';
    }
  }

  private getComprobanteTypeLabel(type: ComprobanteType): string {
    switch (type) {
      case 'I': return 'Ingreso (I)';
      case 'E': return 'Egreso (E)';
      case 'T': return 'Traslado (T)';
      case 'P': return 'Pago (P)';
      case 'N': return 'Nómina (N)';
      default: return 'Desconocido';
    }
  }
}
