/**
 * DIGIVAULT - Transaction Management Module
 * Handles send/receive transactions
 */

export class TransactionManager {
  constructor(state, toast, modal) {
    this.state = state;
    this.toast = toast;
    this.modal = modal;
  }

  async sendMoney(formData) {
    const sourceWalletId = formData.get('sourceWallet');
    const recipientAddress = formData.get('recipient');
    const amount = parseFloat(formData.get('amount'));
    const note = formData.get('note');

    const sourceWallet = this.state.getWalletById(sourceWalletId);
    
    if (!sourceWallet) {
      this.toast.error('Source wallet not found');
      return;
    }

    if (sourceWallet.balance < amount) {
      this.toast.error('Insufficient balance');
      return;
    }

    // Deduct from source wallet
    sourceWallet.balance -= amount;

    // Create transaction
    const transaction = {
      id: 'tx_' + Date.now(),
      type: 'sent',
      amount,
      walletId: sourceWalletId,
      recipient: recipientAddress,
      note,
      date: new Date().toISOString(),
      status: 'completed'
    };

    this.state.addTransaction(transaction);
    await this.state.saveWallets();
    this.state.updateBalanceHistory();

    // Clear form
    document.getElementById('sendMoneyForm').reset();
    
    this.toast.success(`Successfully sent $${amount.toFixed(2)}`);
    
    // Update dashboard if visible
    if (window.app && window.app.dashboard) {
      window.app.dashboard.render();
    }
  }

  async receiveMoney(formData) {
    const walletId = formData.get('receiveWallet');
    const amount = parseFloat(formData.get('receiveAmount'));

    const wallet = this.state.getWalletById(walletId);
    
    if (!wallet) {
      this.toast.error('Wallet not found');
      return;
    }

    // Add to wallet
    wallet.balance += amount;

    // Create transaction
    const transaction = {
      id: 'tx_' + Date.now(),
      type: 'received',
      amount,
      walletId,
      date: new Date().toISOString(),
      status: 'completed'
    };

    this.state.addTransaction(transaction);
    await this.state.saveWallets();
    this.state.updateBalanceHistory();

    // Clear form
    document.getElementById('receiveMoneyForm').reset();
    
    this.toast.success(`Successfully received $${amount.toFixed(2)}`);
    
    // Update dashboard if visible
    if (window.app && window.app.dashboard) {
      window.app.dashboard.render();
    }
  }

  renderTransactionHistory() {
    const container = document.getElementById('transactionsContainer');
    if (!container) return;

    if (this.state.transactions.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <path d="M12 8v4m0 4h.01"/>
          </svg>
          <p>No transactions yet</p>
        </div>
      `;
      return;
    }

    container.innerHTML = this.state.transactions.map(tx => {
      const wallet = this.state.getWalletById(tx.walletId);
      const typeIcon = this.getTypeIcon(tx.type);
      const isNegative = tx.type === 'sent';
      
      return `
        <div class="transaction-item">
          <div class="transaction-icon ${tx.type}">
            ${typeIcon}
          </div>
          <div class="transaction-details">
            <div class="transaction-title">${this.getTransactionTitle(tx)}</div>
            <div class="transaction-meta">
              ${new Date(tx.date).toLocaleDateString()} • ${wallet ? wallet.name : 'Unknown Wallet'}
            </div>
          </div>
          <div class="transaction-amount ${isNegative ? 'negative' : 'positive'}">
            ${isNegative ? '-' : '+'}$${tx.amount.toFixed(2)}
          </div>
          <div class="transaction-status">
            <span class="badge badge-${tx.status}">${tx.status}</span>
          </div>
        </div>
      `;
    }).join('');
  }

  getTypeIcon(type) {
    const icons = {
      sent: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M22 2L11 13"/>
        <path d="M22 2l-7 20-4-9-9-4 20-7z"/>
      </svg>`,
      received: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M2 12h20M12 2v20"/>
      </svg>`,
      topup: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
      </svg>`
    };
    return icons[type] || icons.received;
  }

  getTransactionTitle(tx) {
    const titles = {
      sent: `Sent to ${tx.recipient || 'recipient'}`,
      received: 'Received money',
      topup: 'Wallet top-up'
    };
    return titles[tx.type] || 'Transaction';
  }

  generateQRCode(walletId) {
    const wallet = this.state.getWalletById(walletId);
    if (!wallet) return;

    const qrContainer = document.getElementById('qrCode');
    if (!qrContainer) return;

    // Simple QR code placeholder (in production, use a QR library)
    qrContainer.innerHTML = `
      <div class="qr-placeholder">
        <svg viewBox="0 0 200 200" fill="none">
          <rect width="200" height="200" fill="white"/>
          <rect x="20" y="20" width="40" height="40" fill="black"/>
          <rect x="140" y="20" width="40" height="40" fill="black"/>
          <rect x="20" y="140" width="40" height="40" fill="black"/>
          <rect x="80" y="80" width="40" height="40" fill="black"/>
        </svg>
        <p style="margin-top: 1rem;">QR Code for ${wallet.name}</p>
        <p style="font-size: 0.875rem; color: var(--text-muted);">${wallet.address}</p>
      </div>
    `;

    document.getElementById('walletAddressDisplay').textContent = wallet.address;
  }

  copyAddress() {
    const address = document.getElementById('walletAddressDisplay').textContent;
    navigator.clipboard.writeText(address).then(() => {
      this.toast.success('Address copied to clipboard!');
    }).catch(() => {
      this.toast.error('Failed to copy address');
    });
  }
}
