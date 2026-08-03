/**
 * Component: PreviewModal
 * Manages the XML code modal viewer, custom syntax highlighting, and copy-to-clipboard functionality.
 */
export class PreviewModal {
  private modalEl: HTMLElement;
  private filenameEl: HTMLElement;
  private xmlContentEl: HTMLElement;
  private copyBtn: HTMLButtonElement;
  private closeBtn: HTMLButtonElement;
  
  private currentXml: string = '';
  private onCopyCallback?: (filename: string) => void;

  constructor(onCopy?: (filename: string) => void) {
    this.modalEl = document.getElementById('preview-modal') as HTMLElement;
    this.filenameEl = document.getElementById('modal-filename') as HTMLElement;
    this.xmlContentEl = document.getElementById('modal-xml-content') as HTMLElement;
    this.copyBtn = document.getElementById('copy-xml-btn') as HTMLButtonElement;
    this.closeBtn = document.getElementById('close-modal-btn') as HTMLButtonElement;
    this.onCopyCallback = onCopy;

    this.bindEvents();
  }

  /**
   * Opens the modal to preview a specific XML document.
   * @param filename Name of the XML file
   * @param xmlContent Raw XML string content
   */
  open(filename: string, xmlContent: string): void {
    this.currentXml = xmlContent;
    this.filenameEl.textContent = filename;
    this.xmlContentEl.innerHTML = this.highlightXML(xmlContent);
    this.modalEl.classList.add('open');
    
    // Refresh icons inside the modal if Lucide is loaded
    if ((window as any).lucide) {
      (window as any).lucide.createIcons();
    }
  }

  /**
   * Closes the modal.
   */
  close(): void {
    this.modalEl.classList.remove('open');
  }

  private bindEvents(): void {
    // Close button click
    this.closeBtn.addEventListener('click', () => this.close());
    
    // Backdrop click
    this.modalEl.addEventListener('click', (e) => {
      if (e.target === this.modalEl) {
        this.close();
      }
    });

    // Copy to clipboard click
    this.copyBtn.addEventListener('click', () => {
      if (!this.currentXml) return;
      
      navigator.clipboard.writeText(this.currentXml)
        .then(() => {
          // Swap icon visually to indicate success
          this.copyBtn.innerHTML = '<i data-lucide="check" style="color: var(--accent-success);"></i>';
          if ((window as any).lucide) (window as any).lucide.createIcons();
          
          if (this.onCopyCallback) {
            this.onCopyCallback(this.filenameEl.textContent || 'cfdi.xml');
          }
          
          // Revert icon after 1.5 seconds
          setTimeout(() => {
            this.copyBtn.innerHTML = '<i data-lucide="copy"></i>';
            if ((window as any).lucide) (window as any).lucide.createIcons();
          }, 1500);
        })
        .catch((err) => {
          console.error('Failed to copy XML content:', err);
        });
    });
  }

  /**
   * Escapes HTML text to prevent rendering tags.
   */
  private escapeHtml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  /**
   * Performs regex-based XML syntax highlighting.
   */
  private highlightXML(xmlString: string): string {
    let escaped = this.escapeHtml(xmlString);
    
    // 1. Highlight XML declarations: <?xml ... ?>
    escaped = escaped.replace(
      /(&lt;\?xml.*?\?&gt;)/g,
      '<span class="xml-declaration">$1</span>'
    );
    
    // 2. Highlight XML tags (opening and closing)
    escaped = escaped.replace(
      /(&lt;\/?[a-zA-Z0-9_:\-]+)(\s|&gt;|\/&gt;)/g,
      '<span class="xml-tag">$1</span>$2'
    );
    
    // 3. Highlight attributes (e.g. AttributeName="value")
    escaped = escaped.replace(
      /(\s)([a-zA-Z0-9_:\-]+)=(&quot;.*?&quot;)/g,
      '$1<span class="xml-attr-name">$2</span>=<span class="xml-attr-val">$3</span>'
    );
    
    return escaped;
  }
}
