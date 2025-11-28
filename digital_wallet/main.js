/**
 * DIGIVAULT - Main Application Entry Point
 * Modular architecture with separate concerns
 */

// Simple client-side auth gate (demo only)
try {
  const isAuth = localStorage.getItem('digivault_auth') === 'true';
  if (!isAuth && !window.location.pathname.endsWith('login.html')) {
    window.location.replace('login.html');
  }
} catch {}

import { StorageEncryption } from './js/encryption.js';
import { AppState } from './js/state.js';
import { ToastManager } from './js/toast.js';
import { ModalManager } from './js/modal.js';
import { ChartRenderer } from './js/chart.js';
import { DashboardManager } from './js/dashboard.js';
import { WalletManager } from './js/wallets.js';
import { TransactionManager } from './js/transactions.js';
import { CardManager } from './js/cards.js';
import { UIController } from './js/ui-controller.js';
import { WelcomeScreen } from './js/welcome.js';

class App {
  constructor() {
    this.state = new AppState();
    this.toast = new ToastManager();
    this.modal = new ModalManager();
    this.chart = new ChartRenderer();
    this.dashboard = null;
    this.wallets = null;
    this.transactions = null;
    this.cards = null;
    this.ui = null;
  }

  async init() {
    try {
      // Show welcome screen
      const welcome = new WelcomeScreen(() => {
        this.loadMainApp();
      });
      welcome.show();

      // Initialize state in background
      await this.state.init();
    } catch (error) {
      console.error('Error initializing app:', error);
    }
  }

  loadMainApp() {
    // Load template
    const template = document.getElementById('mainAppTemplate');
    if (!template) {
      console.error('Main app template not found');
      return;
    }

    const content = template.content.cloneNode(true);
    document.body.appendChild(content);

    // Initialize managers
    this.toast.init();
    
    this.dashboard = new DashboardManager(this.state, this.toast, this.chart);
    this.wallets = new WalletManager(this.state, this.toast, this.modal);
    this.transactions = new TransactionManager(this.state, this.toast, this.modal);
    this.cards = new CardManager(this.state, this.toast, this.modal);
    
    this.ui = new UIController(
      this.state,
      this.toast,
      this.modal,
      this.dashboard,
      this.wallets,
      this.transactions,
      this.cards
    );

    // Start UI
    this.ui.init();

    // Make available globally for event handlers
    window.app = this;
  }
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    window.appInstance = new App();
    window.appInstance.init();
  });
} else {
  window.appInstance = new App();
  window.appInstance.init();
}
