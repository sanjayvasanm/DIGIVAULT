/**
 * DIGIVAULT - Wallet Management Module
 * Handles wallet CRUD operations and rendering
 */

export class WalletManager {
  constructor(state, toast, modal) {
    this.state = state;
    this.toast = toast;
    this.modal = modal;
  }

  render() {
    const container = document.getElementById('walletsGrid');
    if (!container) return;

    if (this.state.wallets.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/>
            <path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/>
            <path d="M18 12a2 2 0 0 0 0 4h4v-4z"/>
          </svg>
          <h3>No Wallets Yet</h3>
          <p>Create your first wallet to get started</p>
          <button class="btn btn-primary" onclick="window.app.modal.open('createWalletModal')">Create Wallet</button>
        </div>
      `;
      return;
    }

    container.innerHTML = this.state.wallets.map(wallet => `
      <div class="wallet-card" data-wallet-id="${wallet.id}">
        <div class="wallet-header">
          <div class="wallet-currency">${wallet.currency}</div>
          <button class="btn-icon" onclick="window.app.wallets.deleteWallet('${wallet.id}')" aria-label="Delete wallet">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
            </svg>
          </button>
        </div>
        <div class="wallet-balance">$${wallet.balance.toFixed(2)}</div>
        <div class="wallet-name">${wallet.name}</div>
        <div class="wallet-address">${wallet.address}</div>
      </div>
    `).join('');
  }

  async createWallet(formData) {
    const wallet = {
      id: 'wallet_' + Date.now(),
      name: formData.get('walletName'),
      currency: formData.get('walletCurrency'),
      balance: parseFloat(formData.get('initialBalance')) || 0,
      address: this.generateWalletAddress(),
      createdAt: new Date().toISOString()
    };

    this.state.wallets.push(wallet);
    await this.state.saveWallets();
    this.state.updateBalanceHistory();
    
    this.modal.close('createWalletModal');
    this.render();
    this.toast.success('Wallet created successfully!');
  }

  async deleteWallet(walletId) {
    this.modal.confirm(
      'Delete Wallet',
      'Are you sure you want to delete this wallet? This action cannot be undone.',
      async () => {
        this.state.wallets = this.state.wallets.filter(w => w.id !== walletId);
        await this.state.saveWallets();
        this.state.updateBalanceHistory();
        this.render();
        this.toast.success('Wallet deleted successfully');
      }
    );
  }

  generateWalletAddress() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let address = '0x';
    for (let i = 0; i < 40; i++) {
      address += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return address;
  }

  populateSelects() {
    const selects = document.querySelectorAll('[data-wallet-select]');
    selects.forEach(select => {
      select.innerHTML = '<option value="">Select wallet</option>' +
        this.state.wallets.map(w => `
          <option value="${w.id}">${w.name} (${w.currency}) - $${w.balance.toFixed(2)}</option>
        `).join('');
    });
  }
}
