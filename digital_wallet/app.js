/*
 * DIGIVAULT - Digital Wallet Application
 * Clean version with no predefined data
 */

// ========== ENCRYPTION UTILITY ==========
class StorageEncryption {
  constructor() {
    this.keyName = 'digivault_encryption_key';
    this.key = null;
  }

  async init() {
    const storedKey = localStorage.getItem(this.keyName);
    if (storedKey) {
      const keyData = JSON.parse(storedKey);
      this.key = await crypto.subtle.importKey(
        'jwk',
        keyData,
        { name: 'AES-GCM', length: 256 },
        true,
        ['encrypt', 'decrypt']
      );
    } else {
      this.key = await crypto.subtle.generateKey(
        { name: 'AES-GCM', length: 256 },
        true,
        ['encrypt', 'decrypt']
      );
      const exportedKey = await crypto.subtle.exportKey('jwk', this.key);
      localStorage.setItem(this.keyName, JSON.stringify(exportedKey));
    }
  }

  async encrypt(data) {
    const encoded = new TextEncoder().encode(JSON.stringify(data));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encrypted = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      this.key,
      encoded
    );
    return {
      iv: Array.from(iv),
      data: Array.from(new Uint8Array(encrypted))
    };
  }

  async decrypt(encryptedObj) {
    const iv = new Uint8Array(encryptedObj.iv);
    const data = new Uint8Array(encryptedObj.data);
    const decrypted = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      this.key,
      data
    );
    const decoded = new TextDecoder().decode(decrypted);
    return JSON.parse(decoded);
  }
}

// ========== STATE MANAGEMENT ==========
class AppState {
  constructor() {
    this.wallets = [];
    this.cards = [];
    this.transactions = [];
    this.contacts = [];
    this.notifications = [];
    this.balanceHistory = [];
    this.currentSection = 'dashboard';
    this.theme = 'light';
    this.initialized = false;
    this.encryption = new StorageEncryption();
  }

  async init() {
    await this.encryption.init();
    await this.loadData();
    this.theme = localStorage.getItem('digivault_theme') || 'dark';
    document.body.setAttribute('data-theme', this.theme);
    this.initialized = true;
  }

  toggleTheme() {
    this.theme = this.theme === 'light' ? 'dark' : 'light';
    document.body.setAttribute('data-theme', this.theme);
    localStorage.setItem('digivault_theme', this.theme);
  }

  async loadData() {
    try {
      const storedWallets = localStorage.getItem('digivault_wallets');
      const storedCards = localStorage.getItem('digivault_cards');
      const storedTransactions = localStorage.getItem('digivault_transactions');
      const storedContacts = localStorage.getItem('digivault_contacts');
      const storedNotifications = localStorage.getItem('digivault_notifications');
      const storedBalanceHistory = localStorage.getItem('digivault_balanceHistory');

      if (storedWallets) {
        this.wallets = await this.encryption.decrypt(JSON.parse(storedWallets));
        this.cards = storedCards ? await this.encryption.decrypt(JSON.parse(storedCards)) : [];
        this.transactions = storedTransactions ? await this.encryption.decrypt(JSON.parse(storedTransactions)) : [];
        this.contacts = storedContacts ? await this.encryption.decrypt(JSON.parse(storedContacts)) : [];
        this.notifications = storedNotifications ? await this.encryption.decrypt(JSON.parse(storedNotifications)) : [];
        this.balanceHistory = storedBalanceHistory ? await this.encryption.decrypt(JSON.parse(storedBalanceHistory)) : [];
      } else {
        // Start with empty data
        this.wallets = [];
        this.cards = [];
        this.transactions = [];
        this.contacts = [];
        this.notifications = [];
        this.balanceHistory = [];
      }
    } catch (error) {
      console.error('Error loading encrypted data:', error);
      // Reset to empty if decryption fails
      this.wallets = [];
      this.cards = [];
      this.transactions = [];
      this.contacts = [];
      this.notifications = [];
      this.balanceHistory = [];
    }
  }

  async saveData() {
    try {
      const encryptedWallets = await this.encryption.encrypt(this.wallets);
      const encryptedCards = await this.encryption.encrypt(this.cards);
      const encryptedTransactions = await this.encryption.encrypt(this.transactions);
      const encryptedContacts = await this.encryption.encrypt(this.contacts);
      const encryptedNotifications = await this.encryption.encrypt(this.notifications);
      const encryptedBalanceHistory = await this.encryption.encrypt(this.balanceHistory);

      localStorage.setItem('digivault_wallets', JSON.stringify(encryptedWallets));
      localStorage.setItem('digivault_cards', JSON.stringify(encryptedCards));
      localStorage.setItem('digivault_transactions', JSON.stringify(encryptedTransactions));
      localStorage.setItem('digivault_contacts', JSON.stringify(encryptedContacts));
      localStorage.setItem('digivault_notifications', JSON.stringify(encryptedNotifications));
      localStorage.setItem('digivault_balanceHistory', JSON.stringify(encryptedBalanceHistory));
    } catch (error) {
      console.error('Error saving encrypted data:', error);
    }
  }

  getTotalBalance() {
    return this.wallets.reduce((sum, wallet) => sum + wallet.balance, 0);
  }

  getCardsBalance() {
    return this.cards.reduce((sum, card) => sum + card.balance, 0);
  }

  addTransaction(transaction) {
    const newTransaction = {
      ...transaction,
      id: `tx_${Date.now()}`,
      date: new Date().toISOString(),
      status: 'completed'
    };
    this.transactions.unshift(newTransaction);
    
    // Update balance history
    const today = new Date().toISOString().split('T')[0];
    const existingEntry = this.balanceHistory.find(h => h.date === today);
    if (existingEntry) {
      existingEntry.balance = this.getTotalBalance();
    } else {
      this.balanceHistory.push({ date: today, balance: this.getTotalBalance() });
      if (this.balanceHistory.length > 30) {
        this.balanceHistory = this.balanceHistory.slice(-30);
      }
    }
    
    this.saveData();
    return newTransaction;
  }

  updateWalletBalance(walletId, amount, type) {
    const wallet = this.wallets.find(w => w.id === walletId);
    if (wallet) {
      if (type === 'send') {
        wallet.balance -= amount;
      } else {
        wallet.balance += amount;
      }
      this.saveData();
    }
  }
}

// ========== TOAST NOTIFICATIONS ==========
class ToastManager {
  constructor() {
    this.container = document.getElementById('toastContainer');
    this.toasts = [];
  }

  show(message, type = 'info', duration = 3000) {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icon = this.getIcon(type);
    
    toast.innerHTML = `
      ${icon}
      <div class="toast-content">
        <div class="toast-title">${this.getTitle(type)}</div>
        <div class="toast-message">${message}</div>
      </div>
      <button class="toast-close" aria-label="Close">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M18 6L6 18M6 6l12 12"/>
        </svg>
      </button>
    `;

    this.container.appendChild(toast);
    this.toasts.push(toast);

    toast.querySelector('.toast-close').addEventListener('click', () => {
      this.remove(toast);
    });

    setTimeout(() => {
      this.remove(toast);
    }, duration);
  }

  getIcon(type) {
    const icons = {
      success: '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
      error: '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
      info: '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
    };
    return icons[type] || icons.info;
  }

  getTitle(type) {
    const titles = {
      success: 'Success',
      error: 'Error',
      info: 'Info'
    };
    return titles[type] || 'Notification';
  }

  remove(toast) {
    toast.style.animation = 'toastSlideIn 0.25s reverse';
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
      this.toasts = this.toasts.filter(t => t !== toast);
    }, 250);
  }
}

// ========== MODAL MANAGER ==========
class ModalManager {
  constructor() {
    this.activeModal = null;
    this.setupModalListeners();
  }

  setupModalListeners() {
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', () => {
        this.close();
      });
    });

    document.querySelectorAll('.modal-close, [data-dismiss="modal"]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.close();
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.activeModal) {
        this.close();
      }
    });
  }

  open(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('active');
      this.activeModal = modal;
      this.trapFocus(modal);
    }
  }

  close() {
    if (this.activeModal) {
      this.activeModal.classList.remove('active');
      const form = this.activeModal.querySelector('form');
      if (form) form.reset();
      this.activeModal = null;
    }
  }

  trapFocus(modal) {
    const focusableElements = modal.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    modal.addEventListener('keydown', function(e) {
      if (e.key === 'Tab') {
        if (e.shiftKey && document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        } else if (!e.shiftKey && document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    });

    if (firstElement) firstElement.focus();
  }
}

// ========== CHART RENDERER ==========
class ChartRenderer {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());
  }

  resizeCanvas() {
    const parent = this.canvas.parentElement;
    this.canvas.width = parent.clientWidth;
    this.canvas.height = 240;
  }

  drawLineChart(data) {
    if (!this.ctx || !data || data.length === 0) {
      // Draw empty state
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--text-secondary');
      this.ctx.font = '14px sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.fillText('No data available', this.canvas.width / 2, this.canvas.height / 2);
      return;
    }

    const width = this.canvas.width;
    const height = this.canvas.height;
    const padding = 40;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    this.ctx.clearRect(0, 0, width, height);

    const values = data.map(d => d.balance);
    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);
    const range = maxValue - minValue || 1;

    const points = data.map((d, i) => {
      const x = padding + (i / (data.length - 1)) * chartWidth;
      const y = height - padding - ((d.balance - minValue) / range) * chartHeight;
      return { x, y, value: d.balance, date: d.date };
    });

    // Draw grid
    this.ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue('--border-color');
    this.ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padding + (i / 4) * chartHeight;
      this.ctx.beginPath();
      this.ctx.moveTo(padding, y);
      this.ctx.lineTo(width - padding, y);
      this.ctx.stroke();
    }

    // Draw gradient fill
    const gradient = this.ctx.createLinearGradient(0, padding, 0, height - padding);
    gradient.addColorStop(0, 'rgba(99, 102, 241, 0.2)');
    gradient.addColorStop(1, 'rgba(99, 102, 241, 0)');

    this.ctx.beginPath();
    this.ctx.moveTo(points[0].x, height - padding);
    points.forEach(point => {
      this.ctx.lineTo(point.x, point.y);
    });
    this.ctx.lineTo(points[points.length - 1].x, height - padding);
    this.ctx.closePath();
    this.ctx.fillStyle = gradient;
    this.ctx.fill();

    // Draw line
    this.ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue('--primary');
    this.ctx.lineWidth = 3;
    this.ctx.beginPath();
    this.ctx.moveTo(points[0].x, points[0].y);
    points.forEach(point => {
      this.ctx.lineTo(point.x, point.y);
    });
    this.ctx.stroke();

    // Draw points
    points.forEach(point => {
      this.ctx.beginPath();
      this.ctx.arc(point.x, point.y, 5, 0, Math.PI * 2);
      this.ctx.fillStyle = '#ffffff';
      this.ctx.fill();
      this.ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue('--primary');
      this.ctx.lineWidth = 2;
      this.ctx.stroke();
    });

    // Draw labels
    this.ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--text-secondary');
    this.ctx.font = '12px sans-serif';
    this.ctx.textAlign = 'center';
    points.forEach((point, i) => {
      if (i % Math.max(1, Math.floor(points.length / 5)) === 0 || i === points.length - 1) {
        const date = new Date(point.date);
        const label = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        this.ctx.fillText(label, point.x, height - padding + 20);
      }
    });
  }
}

// ========== UI CONTROLLER ==========
class UIController {
  constructor(state, toast, modal) {
    this.state = state;
    this.toast = toast;
    this.modal = modal;
    this.chart = null;
  }

  init() {
    this.setupNavigation();
    this.setupTopbar();
    this.setupForms();
    this.setupTables();
    this.setupTabs();
    this.setupAccordion();
    this.setupCardsCarousel();
    this.renderDashboard();
    
    // Show welcome message if first time
    if (this.state.wallets.length === 0) {
      setTimeout(() => {
        this.toast.show('Welcome! Create your first wallet to get started.', 'info', 5000);
      }, 1000);
    }
  }

  setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const section = item.dataset.section;
        this.navigateToSection(section);
      });
    });

    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('sidebar');
    sidebarToggle.addEventListener('click', () => {
      sidebar.classList.toggle('collapsed');
    });

    document.querySelectorAll('[data-action]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const action = btn.dataset.action;
        this.navigateToSection(action);
      });
    });
  }

  navigateToSection(section) {
    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.remove('active');
      if (item.dataset.section === section) {
        item.classList.add('active');
      }
    });

    document.querySelectorAll('.content-section').forEach(s => {
      s.classList.remove('active');
    });
    const targetSection = document.getElementById(`${section}Section`);
    if (targetSection) {
      targetSection.classList.add('active');
      this.state.currentSection = section;
      this.onSectionChange(section);
    }
  }

  onSectionChange(section) {
    switch (section) {
      case 'dashboard':
        this.renderDashboard();
        break;
      case 'wallets':
        this.renderWallets();
        break;
      case 'send':
        this.populateWalletSelects();
        break;
      case 'receive':
        this.populateWalletSelects();
        break;
      case 'transactions':
        this.renderTransactions();
        break;
      case 'cards':
        this.renderCards();
        break;
    }
  }

  setupTopbar() {
    const themeToggle = document.getElementById('themeToggle');
    themeToggle.addEventListener('click', () => {
      this.state.toggleTheme();
      this.toast.show(`Switched to ${this.state.theme} mode`, 'success', 2000);
    });

    const notificationBtn = document.getElementById('notificationBtn');
    const notificationDropdown = document.getElementById('notificationDropdown');
    notificationBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      notificationDropdown.classList.toggle('active');
      this.renderNotifications();
    });

    const profileBtn = document.getElementById('profileBtn');
    const profileDropdown = document.getElementById('profileDropdown');
    profileBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      profileDropdown.classList.toggle('active');
    });

    document.addEventListener('click', () => {
      notificationDropdown.classList.remove('active');
      profileDropdown.classList.remove('active');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        e.preventDefault();
        document.getElementById('searchInput').focus();
      }
    });
  }

  renderNotifications() {
    const list = document.getElementById('notificationList');
    const badge = document.getElementById('notificationBadge');
    
    const unreadCount = this.state.notifications.filter(n => !n.read).length;
    badge.textContent = unreadCount;
    badge.style.display = unreadCount > 0 ? 'flex' : 'none';

    if (this.state.notifications.length === 0) {
      list.innerHTML = '<div style="padding: 2rem; text-align: center; color: var(--text-secondary);">No notifications</div>';
      return;
    }

    list.innerHTML = this.state.notifications.map(notif => `
      <div class="notification-item ${notif.read ? '' : 'unread'}">
        <div class="notification-item-title">${notif.title}</div>
        <div class="notification-item-text">${notif.message}</div>
        <div class="notification-item-time">${this.formatTimeAgo(notif.timestamp)}</div>
      </div>
    `).join('');
  }

  renderDashboard() {
    const totalBalance = this.state.getTotalBalance();
    document.getElementById('totalBalance').textContent = this.formatCurrency(totalBalance);
    document.getElementById('walletsBalance').textContent = this.formatCurrency(totalBalance);
    document.getElementById('cardsBalance').textContent = this.formatCurrency(this.state.getCardsBalance());

    setTimeout(() => {
      this.renderRecentActivity();
    }, 100);

    if (!this.chart) {
      this.chart = new ChartRenderer('balanceChart');
    }
    setTimeout(() => {
      this.chart.drawLineChart(this.state.balanceHistory);
    }, 100);
  }

  renderRecentActivity() {
    const activityList = document.getElementById('recentActivityList');
    const recentTransactions = this.state.transactions.slice(0, 5);

    if (recentTransactions.length === 0) {
      activityList.innerHTML = '<div style="padding: 2rem; text-align: center; color: var(--text-secondary);">No recent activity</div>';
      return;
    }

    activityList.innerHTML = recentTransactions.map((tx, index) => `
      <div class="activity-item" style="animation-delay: ${index * 0.1}s">
        <div class="activity-icon ${tx.type}">
          ${this.getTransactionIcon(tx.type)}
        </div>
        <div class="activity-info">
          <div class="activity-title">${tx.description}</div>
          <div class="activity-description">${this.formatDate(tx.date)}</div>
        </div>
        <div class="activity-amount ${tx.type === 'send' ? 'negative' : 'positive'}">
          ${tx.type === 'send' ? '-' : '+'}${this.formatCurrency(tx.amount)}
        </div>
      </div>
    `).join('');
  }

  getTransactionIcon(type) {
    const icons = {
      send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>',
      receive: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M2 12h20"/></svg>',
      topup: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>'
    };
    return icons[type] || icons.topup;
  }

  renderWallets() {
    const grid = document.getElementById('walletsGrid');
    
    if (this.state.wallets.length === 0) {
      grid.innerHTML = `
        <div style="padding: 3rem; text-align: center; color: var(--text-secondary); grid-column: 1/-1;">
          <svg style="width: 64px; height: 64px; margin-bottom: 1rem; opacity: 0.5;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="7" width="18" height="13" rx="2"/>
            <path d="M3 11h18"/>
          </svg>
          <h3 style="margin-bottom: 0.5rem;">No wallets yet</h3>
          <p style="margin-bottom: 1.5rem;">Create your first wallet to start managing your finances</p>
          <button class="btn btn-primary" onclick="document.getElementById('createWalletBtn').click()">Create Wallet</button>
        </div>
      `;
      return;
    }

    grid.innerHTML = this.state.wallets.map((wallet, index) => `
      <div class="wallet-card" style="animation-delay: ${index * 0.1}s">
        <div class="wallet-header">
          <div class="wallet-name">${wallet.name}</div>
          <div class="wallet-currency">${wallet.currency}</div>
        </div>
        <div class="wallet-balance">${this.formatCurrency(wallet.balance)}</div>
        <div class="wallet-transactions">
          <div class="wallet-transactions-title">Address</div>
          <div style="font-size: 0.75rem; color: var(--text-tertiary); word-break: break-all;">${wallet.address}</div>
        </div>
        <div class="wallet-actions">
          <button class="btn btn-primary" style="flex: 1;" onclick="app.ui.navigateToSection('send')">Send</button>
          <button class="btn btn-secondary" style="flex: 1;" onclick="app.ui.navigateToSection('receive')">Receive</button>
        </div>
      </div>
    `).join('');
  }

  renderCards() {
    const carousel = document.getElementById('cardsCarousel');
    
    if (this.state.cards.length === 0) {
      carousel.innerHTML = `
        <div style="padding: 3rem; text-align: center; color: var(--text-secondary);">
          <svg style="width: 64px; height: 64px; margin-bottom: 1rem; opacity: 0.5;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="2" y="5" width="20" height="14" rx="2"/>
            <line x1="2" y1="10" x2="22" y2="10"/>
          </svg>
          <h3 style="margin-bottom: 0.5rem;">No cards yet</h3>
          <p style="margin-bottom: 1.5rem;">Add your first card to link with your wallet</p>
          <button class="btn btn-primary" onclick="document.getElementById('addCardBtn').click()">Add Card</button>
        </div>
      `;
      return;
    }

    const cardColors = ['linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'];

    carousel.innerHTML = this.state.cards.map((card, index) => `
      <div class="card-item" style="background: ${cardColors[index % cardColors.length]}; animation-delay: ${index * 0.1}s">
        <div class="card-type">${card.type} Card</div>
        <div class="card-number">${card.number}</div>
        <div class="card-bottom">
          <div>
            <div class="card-holder">${card.holder}</div>
            <div class="card-expiry">Exp: ${card.expiry}</div>
          </div>
          <div style="text-align: right;">
            <div class="card-balance">${this.formatCurrency(card.balance)}</div>
            <div style="font-size: 0.875rem; opacity: 0.9;">${card.bank}</div>
          </div>
        </div>
      </div>
    `).join('');
  }

  setupCardsCarousel() {
    const carousel = document.getElementById('cardsCarousel');
    const prevBtn = document.getElementById('cardsPrevBtn');
    const nextBtn = document.getElementById('cardsNextBtn');

    prevBtn.addEventListener('click', () => {
      carousel.scrollBy({ left: -380, behavior: 'smooth' });
    });

    nextBtn.addEventListener('click', () => {
      carousel.scrollBy({ left: 380, behavior: 'smooth' });
    });
  }

  renderTransactions() {
    const tbody = document.getElementById('transactionsTableBody');
    
    if (this.state.transactions.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 2rem; color: var(--text-secondary);">No transactions yet</td></tr>';
      return;
    }

    tbody.innerHTML = this.state.transactions.map((tx, index) => `
      <tr style="animation-delay: ${index * 0.05}s">
        <td>${this.formatDate(tx.date)}</td>
        <td>${tx.description}</td>
        <td><span class="transaction-type ${tx.type}">${tx.type}</span></td>
        <td><strong>${this.formatCurrency(tx.amount)}</strong></td>
        <td><span class="transaction-status ${tx.status}">${tx.status}</span></td>
        <td>
          <button class="btn-icon" title="View details">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/>
            </svg>
          </button>
        </td>
      </tr>
    `).join('');
  }

  setupTables() {
    document.querySelectorAll('.sortable').forEach(th => {
      th.addEventListener('click', () => {
        const sortKey = th.dataset.sort;
        this.sortTransactions(sortKey);
      });
    });
  }

  sortTransactions(key) {
    this.state.transactions.sort((a, b) => {
      if (key === 'date') {
        return new Date(b.date) - new Date(a.date);
      } else if (key === 'amount') {
        return b.amount - a.amount;
      } else {
        return String(a[key]).localeCompare(String(b[key]));
      }
    });
    this.renderTransactions();
  }

  setupForms() {
    document.getElementById('createWalletBtn').addEventListener('click', () => {
      this.modal.open('createWalletModal');
    });

    document.getElementById('createWalletForm').addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleCreateWallet();
    });

    document.getElementById('addCardBtn').addEventListener('click', () => {
      this.modal.open('addCardModal');
    });

    const cardNumberInput = document.getElementById('newCardNumber');
    if (cardNumberInput) {
      cardNumberInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\s/g, '');
        let formatted = value.match(/.{1,4}/g)?.join(' ') || value;
        e.target.value = formatted;
      });
    }

    const expiryInput = document.getElementById('newCardExpiry');
    if (expiryInput) {
      expiryInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\//g, '');
        if (value.length >= 2) {
          e.target.value = value.slice(0, 2) + '/' + value.slice(2, 4);
        }
      });
    }

    document.getElementById('addCardForm').addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleAddCard();
    });

    document.getElementById('sendForm').addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleSendMoney();
    });

    const recipientInput = document.getElementById('sendRecipient');
    const suggestionsDiv = document.getElementById('recipientSuggestions');
    
    recipientInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase();
      if (query.length < 2) {
        suggestionsDiv.classList.remove('active');
        return;
      }

      const matches = this.state.contacts.filter(c => 
        c.name.toLowerCase().includes(query)
      );

      if (matches.length > 0) {
        suggestionsDiv.innerHTML = matches.map(contact => `
          <div class="suggestion-item" data-address="${contact.address}">
            <div class="suggestion-name">${contact.name}</div>
            <div class="suggestion-address">${contact.address}</div>
          </div>
        `).join('');
        suggestionsDiv.classList.add('active');

        suggestionsDiv.querySelectorAll('.suggestion-item').forEach(item => {
          item.addEventListener('click', () => {
            recipientInput.value = item.querySelector('.suggestion-name').textContent;
            recipientInput.dataset.address = item.dataset.address;
            suggestionsDiv.classList.remove('active');
          });
        });
      } else {
        suggestionsDiv.classList.remove('active');
      }
    });

    document.getElementById('copyAddressBtn').addEventListener('click', () => {
      const address = document.getElementById('walletAddress').textContent;
      navigator.clipboard.writeText(address).then(() => {
        this.toast.show('Address copied to clipboard!', 'success', 2000);
      });
    });

    document.getElementById('receiveWallet').addEventListener('change', (e) => {
      const walletId = e.target.value;
      const wallet = this.state.wallets.find(w => w.id === walletId);
      if (wallet) {
        document.getElementById('walletAddress').textContent = wallet.address;
      }
    });
  }

  populateWalletSelects() {
    const selects = ['sendFromWallet', 'receiveWallet'];
    selects.forEach(selectId => {
      const select = document.getElementById(selectId);
      if (select) {
        select.innerHTML = '<option value="">Select wallet...</option>' + 
          this.state.wallets.map(wallet => 
            `<option value="${wallet.id}">${wallet.name} (${this.formatCurrency(wallet.balance)})</option>`
          ).join('');
      }
    });
  }

  handleCreateWallet() {
    const name = document.getElementById('newWalletName').value;
    const currency = document.getElementById('newWalletCurrency').value;
    const balance = parseFloat(document.getElementById('newWalletBalance').value) || 0;

    const newWallet = {
      id: `wallet_${Date.now()}`,
      name,
      currency,
      balance,
      address: this.generateAddress(),
      createdAt: new Date().toISOString(),
      transactions: []
    };

    this.state.wallets.push(newWallet);
    
    // Initialize balance history
    const today = new Date().toISOString().split('T')[0];
    this.state.balanceHistory.push({ date: today, balance: this.state.getTotalBalance() });
    
    this.state.saveData();
    this.modal.close();
    this.toast.show(`Wallet "${name}" created successfully!`, 'success');
    this.renderWallets();
    this.renderDashboard();
  }

  handleAddCard() {
    const number = document.getElementById('newCardNumber').value;
    const name = document.getElementById('newCardName').value;
    const expiry = document.getElementById('newCardExpiry').value;
    const cvv = document.getElementById('newCardCVV').value;
    const type = document.getElementById('newCardType').value;

    const masked = '**** **** **** ' + number.replace(/\s/g, '').slice(-4);

    const newCard = {
      id: `card_${Date.now()}`,
      type,
      number: masked,
      holder: name.toUpperCase(),
      expiry,
      bank: 'Custom Bank',
      balance: 0,
      status: 'active',
      createdAt: new Date().toISOString()
    };

    this.state.cards.push(newCard);
    this.state.saveData();
    this.modal.close();
    this.toast.show('Card added successfully!', 'success');
    this.renderCards();
  }

  handleSendMoney() {
    const walletId = document.getElementById('sendFromWallet').value;
    const recipient = document.getElementById('sendRecipient').value;
    const amount = parseFloat(document.getElementById('sendAmount').value);
    const currency = document.getElementById('sendCurrency').value;
    const note = document.getElementById('sendNote').value;

    if (!walletId) {
      this.toast.show('Please select a wallet', 'error');
      return;
    }

    const wallet = this.state.wallets.find(w => w.id === walletId);
    if (!wallet) {
      this.toast.show('Wallet not found', 'error');
      return;
    }

    if (amount > wallet.balance) {
      this.toast.show('Insufficient balance', 'error');
      return;
    }

    const confirmModal = document.getElementById('confirmationModal');
    const confirmBody = document.getElementById('confirmModalBody');
    const confirmBtn = document.getElementById('confirmActionBtn');

    confirmBody.innerHTML = `
      <div style="padding: 1rem;">
        <p style="margin-bottom: 1rem; font-size: 1.125rem; font-weight: 600;">Confirm Transaction</p>
        <div style="background: var(--bg-secondary); padding: 1rem; border-radius: 8px; margin-bottom: 1rem;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
            <span style="color: var(--text-secondary);">From:</span>
            <strong>${wallet.name}</strong>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
            <span style="color: var(--text-secondary);">To:</span>
            <strong>${recipient}</strong>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
            <span style="color: var(--text-secondary);">Amount:</span>
            <strong style="font-size: 1.25rem; color: var(--primary);">${this.formatCurrency(amount)}</strong>
          </div>
          ${note ? `<div style="margin-top: 0.75rem; padding-top: 0.75rem; border-top: 1px solid var(--border-color); font-size: 0.875rem; color: var(--text-secondary);">Note: ${note}</div>` : ''}
        </div>
        <p style="font-size: 0.875rem; color: var(--text-secondary);">This action cannot be undone.</p>
      </div>
    `;

    this.modal.open('confirmationModal');

    confirmBtn.onclick = () => {
      this.state.updateWalletBalance(walletId, amount, 'send');
      this.state.addTransaction({
        walletId,
        type: 'send',
        amount,
        description: `Payment to ${recipient}`,
        from: wallet.name,
        to: recipient
      });

      // Add notification
      this.state.notifications.unshift({
        id: `notif_${Date.now()}`,
        title: 'Payment Sent',
        message: `You sent ${this.formatCurrency(amount)} to ${recipient}`,
        timestamp: new Date().toISOString(),
        read: false,
        type: 'info'
      });

      this.modal.close();
      document.getElementById('sendForm').reset();
      this.toast.show(`Successfully sent ${this.formatCurrency(amount)} to ${recipient}`, 'success');
      this.renderDashboard();
      this.renderWallets();
      this.renderTransactions();
    };
  }

  setupTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanels = document.querySelectorAll('.tab-panel');

    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const tabName = btn.dataset.tab;
        
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        tabPanels.forEach(panel => {
          panel.classList.remove('active');
          if (panel.id === `${tabName}Tab`) {
            panel.classList.add('active');
          }
        });
      });
    });

    const tabsNav = document.querySelector('.tabs-nav');
    if (tabsNav) {
      tabsNav.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          const currentBtn = document.activeElement;
          if (!currentBtn.classList.contains('tab-btn')) return;
          
          const btns = Array.from(tabBtns);
          const currentIndex = btns.indexOf(currentBtn);
          const nextIndex = e.key === 'ArrowLeft' 
            ? (currentIndex - 1 + btns.length) % btns.length
            : (currentIndex + 1) % btns.length;
          
          btns[nextIndex].click();
          btns[nextIndex].focus();
        }
      });
    }
  }

  setupAccordion() {
    const accordionHeaders = document.querySelectorAll('.accordion-header');
    
    accordionHeaders.forEach(header => {
      header.addEventListener('click', () => {
        const item = header.parentElement;
        const isActive = item.classList.contains('active');

        if (!isActive) {
          item.classList.add('active');
        } else {
          item.classList.remove('active');
        }
      });
    });
  }

  formatCurrency(amount, currency = 'USD') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(amount);
  }

  formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatTimeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now - date;
    const diffInMins = Math.floor(diffInMs / 60000);
    const diffInHours = Math.floor(diffInMs / 3600000);
    const diffInDays = Math.floor(diffInMs / 86400000);

    if (diffInMins < 1) return 'Just now';
    if (diffInMins < 60) return `${diffInMins}m ago`;
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInDays < 7) return `${diffInDays}d ago`;
    return this.formatDate(dateString);
  }

  generateAddress() {
    return '0x' + Array.from({ length: 40 }, () => 
      Math.floor(Math.random() * 16).toString(16)
    ).join('');
  }
}

// ========== WELCOME SCREEN WITH LIGHT RAYS ==========
class WelcomeScreen {
  constructor(onComplete) {
    this.onComplete = onComplete;
    this.isAnimating = false;
    this.animationId = null;
  }

  show() {
    // Create welcome screen element without destroying existing content
    const welcomeDiv = document.createElement('div');
    welcomeDiv.id = 'welcomeScreen';
    welcomeDiv.className = 'welcome-screen active';
    welcomeDiv.innerHTML = `
      <canvas id="lightRaysCanvas" class="light-rays-canvas"></canvas>
      <div class="welcome-content">
        <div class="welcome-logo-pulse">
          <svg class="welcome-logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <rect x="3" y="7" width="18" height="13" rx="2" stroke-width="2"/>
            <path d="M3 11h18" stroke-width="2"/>
            <circle cx="7" cy="15" r="1" fill="currentColor"/>
          </svg>
        </div>
        <h1 class="welcome-title">Welcome to DIGIVAULT</h1>
        <p class="welcome-subtitle">Your secure digital wallet for managing finances</p>
        <div class="welcome-features">
          <div class="welcome-feature">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
            <span>Secure</span>
          </div>
          <div class="welcome-feature">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
            </svg>
            <span>Fast</span>
          </div>
          <div class="welcome-feature">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/><path d="M9 10h.01M15 10h.01M9.5 15a3.5 3.5 0 005 0"/>
            </svg>
            <span>Easy</span>
          </div>
        </div>
        <button class="welcome-btn" id="getStartedBtn">
          <span>Get Started</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
        </button>
      </div>
    `;
    
    document.body.appendChild(welcomeDiv);

    this.initLightRays();
    
    document.getElementById('getStartedBtn').addEventListener('click', () => {
      if (!this.isAnimating) {
        this.isAnimating = true;
        this.hide();
      }
    });
  }

  initLightRays() {
    const canvas = document.getElementById('lightRaysCanvas');
    if (!canvas) return;

    const gl = canvas.getContext('webgl2');
    if (!gl) {
      console.warn('WebGL2 not supported, falling back to simple animation');
      this.initSimpleFallback(canvas);
      return;
    }

    // Initialize WebGL program
    const program = this.createPlasmaProgram(gl);
    if (!program) {
      this.initSimpleFallback(canvas);
      return;
    }

    // Setup rendering
    const { buffer, positionLoc } = this.setupGeometry(gl, program);
    const uniforms = this.setupUniforms(gl, program);
    
    // Handle resize
    const resize = () => this.resizeCanvas(canvas, gl, uniforms.iResolutionLoc);
    resize();
    window.addEventListener('resize', resize);

    // Start animation
    this.startPlasmaAnimation(gl, uniforms.iTimeLoc);

    // Store cleanup
    this.cleanup = () => {
      window.removeEventListener('resize', resize);
      if (program) gl.deleteProgram(program);
      if (buffer) gl.deleteBuffer(buffer);
    };
  }

  createPlasmaProgram(gl) {
    const vertexShaderSource = `#version 300 es
      in vec2 position;
      void main() {
        gl_Position = vec4(position, 0.0, 1.0);
      }
    `;

    // Optimized fragment shader - reduced from 60 to 30 iterations
    const fragmentShaderSource = `#version 300 es
      precision mediump float;
      uniform vec2 iResolution;
      uniform float iTime;
      out vec4 fragColor;

      void mainImage(out vec4 o, vec2 C) {
        vec2 center = iResolution.xy * 0.5;
        float i, d, z, T = iTime * 0.4;
        vec3 O, p, S;

        for (vec2 r = iResolution.xy, Q; ++i < 30.; O += o.w/d*o.xyz) {
          p = z*normalize(vec3(C-.5*r,r.y)); 
          p.z -= 4.; 
          S = p;
          d = p.y-T;
          
          p.x += .4*(1.+p.y)*sin(d + p.x*0.1)*cos(.34*d + p.x*0.05); 
          Q = p.xz *= mat2(cos(p.y+vec4(0,11,33,0)-T)); 
          z+= d = abs(sqrt(length(Q*Q)) - .25*(5.+S.y))/3.+8e-4; 
          o = 1.+sin(S.y+p.z*.5+S.z-length(S-p)+vec4(2,1,0,8));
        }
        
        o.xyz = tanh(O/1e4);
      }

      void main() {
        vec4 o = vec4(0.0);
        mainImage(o, gl_FragCoord.xy);
        vec3 rgb = clamp(o.rgb, 0.0, 1.0);
        float alpha = length(rgb) * 0.8;
        fragColor = vec4(rgb, alpha);
      }
    `;

    const vertexShader = this.compileShader(gl, vertexShaderSource, gl.VERTEX_SHADER);
    const fragmentShader = this.compileShader(gl, fragmentShaderSource, gl.FRAGMENT_SHADER);
    
    if (!vertexShader || !fragmentShader) return null;

    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);

    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      return null;
    }

    return program;
  }

  compileShader(gl, source, type) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('Shader compile error:', gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  setupGeometry(gl, program) {
    const positions = new Float32Array([-1, -1, 3, -1, -1, 3]);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

    const positionLoc = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(positionLoc);
    gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);

    return { buffer, positionLoc };
  }

  setupUniforms(gl, program) {
    const iTimeLoc = gl.getUniformLocation(program, 'iTime');
    const iResolutionLoc = gl.getUniformLocation(program, 'iResolution');
    gl.useProgram(program);
    return { iTimeLoc, iResolutionLoc };
  }

  resizeCanvas(canvas, gl, iResolutionLoc) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(iResolutionLoc, canvas.width, canvas.height);
  }

  startPlasmaAnimation(gl, iTimeLoc) {
    const startTime = performance.now();
    const animate = (currentTime) => {
      const time = (currentTime - startTime) * 0.001;
      gl.uniform1f(iTimeLoc, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      
      if (!this.isAnimating) {
        this.animationId = requestAnimationFrame(animate);
      }
    };
    this.animationId = requestAnimationFrame(animate);
  }

  initSimpleFallback(canvas) {
    // Fallback for browsers without WebGL2
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let time = 0;
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      time += 0.02;

      const radius = 100 + Math.sin(time) * 20;
      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius * 2);
      gradient.addColorStop(0, 'rgba(139, 92, 246, 0.3)');
      gradient.addColorStop(0.5, 'rgba(99, 102, 241, 0.15)');
      gradient.addColorStop(1, 'rgba(99, 102, 241, 0)');
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius * 2, 0, Math.PI * 2);
      ctx.fill();

      if (!this.isAnimating) {
        this.animationId = requestAnimationFrame(animate);
      }
    };

    animate();
  }

  hide() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
    
    if (this.cleanup) {
      this.cleanup();
    }
    
    const screen = document.getElementById('welcomeScreen');
    if (screen) {
      screen.classList.add('fade-out');
      setTimeout(() => {
        this.onComplete();
      }, 1000);
    }
  }
}

// ========== APPLICATION INITIALIZATION ==========
class App {
  constructor() {
    this.state = new AppState();
    this.toast = null;
    this.modal = null;
    this.ui = null;
  }

  async init() {
    try {
      await this.state.init();
      this.loadMainApp();
    } catch (error) {
      console.error('Error initializing app:', error);
    }
  }

  loadMainApp() {
    // Remove welcome screen
    const welcomeScreen = document.getElementById('welcomeScreen');
    if (welcomeScreen) {
      welcomeScreen.remove();
    }

    // Get the main app HTML from the template
    const template = document.getElementById('mainAppTemplate');
    if (!template) {
      console.error('Main app template not found');
      document.body.innerHTML = '<div style="padding: 2rem; text-align: center;">Error: Template not found. Please refresh the page.</div>';
      return;
    }

    // Clone template content
    const content = template.content.cloneNode(true);
    document.body.innerHTML = '';
    document.body.appendChild(content);

    // Re-initialize managers
    this.toast = new ToastManager();
    this.modal = new ModalManager();
    this.ui = new UIController(this.state, this.toast, this.modal);
    this.ui.init();
    
    console.log('DIGIVAULT initialized successfully');
  }
}

// Initialize app when DOM is ready
const app = new App();
document.addEventListener('DOMContentLoaded', () => {
  const welcome = new WelcomeScreen(() => {
    app.init();
  });
  welcome.show();
});

// Export for global access
window.app = app;
