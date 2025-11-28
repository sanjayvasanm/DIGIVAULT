/**
 * DIGIVAULT - Dashboard Module
 * Handles dashboard rendering and statistics
 */

export class DashboardManager {
  constructor(state, toast, chart) {
    this.state = state;
    this.toast = toast;
    this.chart = chart;
  }

  render() {
    this.renderStats();
    this.renderBalanceChart();
    this.renderRecentActivity();
  }

  renderStats() {
    const totalBalance = this.state.getTotalBalance();
    const activeWallets = this.state.wallets.length;
    const activeCards = this.state.cards.length;
    const recentTransactions = this.state.transactions.slice(0, 5).length;

    const statsGrid = document.querySelector('.stats-grid');
    if (!statsGrid) return;

    statsGrid.innerHTML = `
      <div class="stat-card">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2v20M2 12h20"/>
          </svg>
        </div>
        <div class="stat-label">Total Balance</div>
        <div class="stat-value">$${totalBalance.toFixed(2)}</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/>
            <path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/>
          </svg>
        </div>
        <div class="stat-label">Active Wallets</div>
        <div class="stat-value">${activeWallets}</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="1" y="4" width="22" height="16" rx="2"/>
            <line x1="1" y1="10" x2="23" y2="10"/>
          </svg>
        </div>
        <div class="stat-label">Active Cards</div>
        <div class="stat-value">${activeCards}</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 3h18v18H3z"/>
            <path d="M9 9h6v6H9z"/>
          </svg>
        </div>
        <div class="stat-label">Recent Transactions</div>
        <div class="stat-value">${recentTransactions}</div>
      </div>
    `;
  }

  renderBalanceChart() {
    const canvas = document.getElementById('balanceChart');
    if (!canvas) return;

    if (this.state.balanceHistory.length === 0) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'rgba(188, 171, 176, 0.6)';
      ctx.font = '14px var(--font-primary)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('No data available', canvas.width / 2, canvas.height / 2);
      return;
    }

    this.chart.render('balanceChart', this.state.balanceHistory, {
      lineColor: getComputedStyle(document.documentElement).getPropertyValue('--color-accent-mid').trim() || 'rgba(120, 89, 100, 1)',
      fillColor: 'rgba(120, 89, 100, 0.15)',
      pointColor: getComputedStyle(document.documentElement).getPropertyValue('--color-accent-deep').trim() || 'rgba(93, 53, 67, 1)',
    });
  }

  renderRecentActivity() {
    const container = document.getElementById('recentActivity');
    if (!container) return;

    const recent = this.state.transactions.slice(0, 5);

    if (recent.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <path d="M12 8v4m0 4h.01"/>
          </svg>
          <p>No recent activity</p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="activity-list">
        ${recent.map(tx => `
          <div class="activity-item">
            <div class="activity-icon ${tx.type}">
              ${this.getTransactionIcon(tx.type)}
            </div>
            <div class="activity-details">
              <div class="activity-title">${this.getTransactionTitle(tx)}</div>
              <div class="activity-meta">${new Date(tx.date).toLocaleDateString()} • ${tx.status}</div>
            </div>
            <div class="activity-amount ${tx.type === 'sent' ? 'negative' : 'positive'}">
              ${tx.type === 'sent' ? '-' : '+'}$${tx.amount.toFixed(2)}
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  getTransactionIcon(type) {
    const icons = {
      sent: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>',
      received: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 14l-7 7m0 0l-7-7m7 7V3"/></svg>',
      topup: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14m7-7l-7-7-7 7"/></svg>'
    };
    return icons[type] || icons.sent;
  }

  getTransactionTitle(tx) {
    if (tx.type === 'sent') return `Sent to ${tx.recipient}`;
    if (tx.type === 'received') return `Received from ${tx.sender || 'Unknown'}`;
    if (tx.type === 'topup') return 'Wallet Top Up';
    return 'Transaction';
  }
}
