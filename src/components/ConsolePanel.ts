/**
 * Component: ConsolePanel
 * Manages the interactive developer terminal output.
 */
export class ConsolePanel {
  private containerEl: HTMLElement;
  private clearBtn: HTMLElement;

  constructor() {
    this.containerEl = document.getElementById('console-logs') as HTMLElement;
    this.clearBtn = document.getElementById('clear-console-btn') as HTMLElement;
    
    this.bindEvents();
  }

  /**
   * Appends a log line to the console terminal.
   * @param message Main text message
   * @param type Severity type (info, success, warning)
   * @param action Optional action button with a label and trigger callback
   */
  log(message: string, type: 'info' | 'success' | 'warning' = 'info', action?: { label: string; callback: () => void }): void {
    const timestamp = new Date().toLocaleTimeString();
    
    const logLine = document.createElement('div');
    logLine.className = `log-line ${type}`;
    
    // Create base log html content
    logLine.innerHTML = `
      <span class="log-timestamp">[${timestamp}]</span>
      <span class="log-badge">${type}</span>
      <span class="log-content">${message}</span>
    `;

    // Append action link dynamically if provided (attaching listener directly)
    if (action) {
      const actionLink = document.createElement('span');
      actionLink.className = 'log-action-link';
      actionLink.textContent = ` ${action.label}`;
      actionLink.style.marginLeft = '0.5rem';
      actionLink.addEventListener('click', () => action.callback());
      
      const contentContainer = logLine.querySelector('.log-content');
      if (contentContainer) {
        contentContainer.appendChild(actionLink);
      }
    }
    
    this.containerEl.appendChild(logLine);
    
    // Scroll container to bottom
    this.containerEl.scrollTop = this.containerEl.scrollHeight;
  }

  /**
   * Clears the console logs.
   */
  clear(): void {
    this.containerEl.innerHTML = '';
    this.log('Consola reiniciada por el usuario.', 'info');
  }

  private bindEvents(): void {
    this.clearBtn.addEventListener('click', () => this.clear());
  }
}
