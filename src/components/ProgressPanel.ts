/**
 * Component: ProgressPanel
 * Manages the progress bar indicators and status text.
 */
export class ProgressPanel {
  private pctEl: HTMLElement;
  private statusEl: HTMLElement;
  private fillEl: HTMLElement;

  constructor() {
    this.pctEl = document.getElementById('progress-pct') as HTMLElement;
    this.statusEl = document.getElementById('progress-status') as HTMLElement;
    this.fillEl = document.getElementById('progress-fill') as HTMLElement;
  }

  /**
   * Updates the progress bar percentage and status message.
   * @param percentage Number from 0 to 100
   * @param statusText Status message to display
   */
  update(percentage: number, statusText: string): void {
    const roundedPct = Math.min(100, Math.max(0, Math.round(percentage)));
    this.pctEl.textContent = `${roundedPct}%`;
    this.statusEl.textContent = statusText;
    this.fillEl.style.width = `${roundedPct}%`;
  }

  /**
   * Resets the progress bar to its initial waiting state.
   */
  reset(): void {
    this.update(0, 'Esperando inicio...');
  }
}
