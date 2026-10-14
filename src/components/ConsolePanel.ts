/**
 * Component: ConsolePanel
 * Manages the interactive developer terminal output.
 */
export type LogType = 'info' | 'success' | 'warning';

const BADGE_LABELS: Record<LogType, string> = {
  info: 'INFO',
  success: 'OK',
  warning: 'AVISO'
};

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
  log(message: string, type: LogType = 'info', action?: { label: string; callback: () => void }): void {
    const timestamp = new Date().toLocaleTimeString();
    
    const logLine = document.createElement('div');
    logLine.className = `log-line ${type}`;

    const timeEl = document.createElement('span');
    timeEl.className = 'log-timestamp';
    timeEl.textContent = timestamp;

    const badgeEl = document.createElement('span');
    badgeEl.className = 'log-badge';
    badgeEl.textContent = BADGE_LABELS[type];

    const contentEl = document.createElement('span');
    contentEl.className = 'log-content';
    contentEl.textContent = message;

    // Append action as a real button (keyboard accessible) if provided
    if (action) {
      const actionBtn = document.createElement('button');
      actionBtn.type = 'button';
      actionBtn.className = 'log-action';
      actionBtn.innerHTML = '<i class="ph ph-eye" aria-hidden="true"></i>';
      actionBtn.append(action.label);
      actionBtn.addEventListener('click', () => action.callback());
      contentEl.appendChild(actionBtn);
    }

    logLine.append(timeEl, badgeEl, contentEl);
    this.containerEl.appendChild(logLine);
    
    // Scroll container to bottom
    this.containerEl.scrollTop = this.containerEl.scrollHeight;
  }

  /**
   * Clears the console logs.
   */
  clear(): void {
    this.containerEl.innerHTML = '';
    this.log('Consola reiniciada.', 'info');
  }

  private bindEvents(): void {
    this.clearBtn.addEventListener('click', () => this.clear());
  }
}
