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
  private lastFocused: HTMLElement | null = null;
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

    // Remember the trigger so focus can return to it on close
    this.lastFocused = document.activeElement as HTMLElement | null;
    this.modalEl.classList.add('open');
    this.modalEl.setAttribute('aria-hidden', 'false');
    this.closeBtn.focus();
  }

  /**
   * Closes the modal.
   */
  close(): void {
    if (!this.modalEl.classList.contains('open')) return;
    this.modalEl.classList.remove('open');
    this.modalEl.setAttribute('aria-hidden', 'true');
    this.lastFocused?.focus();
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

    // Escape key closes the dialog
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.close();
    });

    // Copy to clipboard click
    this.copyBtn.addEventListener('click', () => {
      if (!this.currentXml) return;
      
      navigator.clipboard.writeText(this.currentXml)
        .then(() => {
          // Swap icon visually to indicate success
          this.setCopyIcon('check');
          this.copyBtn.classList.add('is-success');
          
          if (this.onCopyCallback) {
            this.onCopyCallback(this.filenameEl.textContent || 'cfdi.xml');
          }
          
          // Revert icon after 1.5 seconds
          setTimeout(() => {
            this.setCopyIcon('copy');
            this.copyBtn.classList.remove('is-success');
          }, 1500);
        })
        .catch((err) => {
          console.error('Failed to copy XML content:', err);
        });
    });
  }

  private setCopyIcon(icon: 'copy' | 'check'): void {
    this.copyBtn.innerHTML = `<i class="ph ph-${icon}" aria-hidden="true"></i>`;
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
