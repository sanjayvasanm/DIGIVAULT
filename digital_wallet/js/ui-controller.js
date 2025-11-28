/**
 * DIGIVAULT - UI Controller Module
 * Handles navigation, forms, and UI interactions
 */

export class UIController {
  constructor(state, toast, modal, dashboard, wallets, transactions, cards) {
    this.state = state;
    this.toast = toast;
    this.modal = modal;
    this.dashboard = dashboard;
    this.wallets = wallets;
    this.transactions = transactions;
    this.cards = cards;
  }

  init() {
    this.setupNavigation();
    this.setupTopbar();
    this.setupForms();
    this.dashboard.render();
    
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
        this.dashboard.render();
        break;
      case 'wallets':
        this.wallets.render();
        break;
      case 'send':
        this.wallets.populateSelects();
        break;
      case 'receive':
        this.wallets.populateSelects();
        if (this.state.wallets.length > 0) {
          this.transactions.generateQRCode(this.state.wallets[0].id);
        }
        break;
      case 'transactions':
        this.transactions.renderTransactionHistory();
        break;
      case 'cards':
        this.cards.render();
        break;
    }
  }

  setupTopbar() {
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', () => {
        this.state.toggleTheme();
        this.toast.show(`Switched to ${this.state.theme} mode`, 'success', 2000);
      });
    }

    // Notifications dropdown toggle
    const notifBtn = document.getElementById('notificationBtn');
    const notifDropdown = document.getElementById('notificationDropdown');
    if (notifBtn && notifDropdown) {
      notifBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notifDropdown.classList.toggle('show');
        // Close profile if open
        const pd = document.getElementById('profileDropdown');
        if (pd) pd.classList.remove('show');
      });
    }

    // Profile dropdown toggle
    const profileBtn = document.getElementById('profileBtn');
    const profileDropdown = document.getElementById('profileDropdown');
    if (profileBtn && profileDropdown) {
      profileBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        profileDropdown.classList.toggle('show');
        if (notifDropdown) notifDropdown.classList.remove('show');
      });
    }

    // Clear all notifications
    const clearAll = document.querySelector('.clear-all-btn');
    if (clearAll) {
      clearAll.addEventListener('click', () => {
        const list = document.getElementById('notificationList');
        if (list) list.innerHTML = '<div class="empty-state"><p>No notifications</p></div>';
      });
    }

    // Logout
    const logoutLink = document.getElementById('logoutLink');
    if (logoutLink) {
      logoutLink.addEventListener('click', (e) => {
        e.preventDefault();
        try {
          localStorage.removeItem('digivault_auth');
        } catch {}
        window.location.href = 'login.html';
      });
    }

    // Close dropdowns on outside click
    document.addEventListener('click', () => {
      if (notifDropdown) notifDropdown.classList.remove('show');
      if (profileDropdown) profileDropdown.classList.remove('show');
    });

    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.addEventListener('keydown', (e) => {
        if (e.key === '/') {
          e.preventDefault();
          searchInput.focus();
        }
      });
    }
  }

  setupForms() {
    // Create Wallet Button
    const createWalletBtn = document.getElementById('createWalletBtn');
    if (createWalletBtn) {
      createWalletBtn.addEventListener('click', () => {
        this.modal.open('createWalletModal');
      });
    }

    // Add Card Button
    const addCardBtn = document.getElementById('addCardBtn');
    if (addCardBtn) {
      addCardBtn.addEventListener('click', () => {
        this.modal.open('addCardModal');
      });
    }

    // Create Wallet Form
    const createWalletForm = document.getElementById('createWalletForm');
    if (createWalletForm) {
      createWalletForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        await this.wallets.createWallet(formData);
        this.dashboard.render();
      });
    }

    // Send Money Form
    const sendMoneyForm = document.getElementById('sendMoneyForm');
    if (sendMoneyForm) {
      sendMoneyForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        await this.transactions.sendMoney(formData);
      });
    }

    // Receive Money Form
    const receiveMoneyForm = document.getElementById('receiveMoneyForm');
    if (receiveMoneyForm) {
      receiveMoneyForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        await this.transactions.receiveMoney(formData);
      });
    }

    // Add Card Form
    const addCardForm = document.getElementById('addCardForm');
    if (addCardForm) {
      addCardForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        await this.cards.addCard(formData);
      });

      // Card number formatting
      const cardNumberInput = document.getElementById('cardNumber');
      if (cardNumberInput) {
        cardNumberInput.addEventListener('input', () => {
          this.cards.formatCardNumber(cardNumberInput);
        });
      }

      // Expiry formatting
      const cardExpiryInput = document.getElementById('cardExpiry');
      if (cardExpiryInput) {
        cardExpiryInput.addEventListener('input', () => {
          this.cards.formatExpiry(cardExpiryInput);
        });
      }
    }

    // Receive wallet change
    const receiveWalletSelect = document.getElementById('receiveWallet');
    if (receiveWalletSelect) {
      receiveWalletSelect.addEventListener('change', (e) => {
        if (e.target.value) {
          this.transactions.generateQRCode(e.target.value);
        }
      });
    }

    // Copy address button
    const copyAddressBtn = document.getElementById('copyAddressBtn');
    if (copyAddressBtn) {
      copyAddressBtn.addEventListener('click', () => {
        this.transactions.copyAddress();
      });
    }

    // Modal close buttons
    document.querySelectorAll('[data-modal-close]').forEach(btn => {
      btn.addEventListener('click', () => {
        const modalId = btn.closest('.modal').id;
        this.modal.close(modalId);
      });
    });
  }
}
