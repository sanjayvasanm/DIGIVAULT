/**
 * DIGIVAULT - State Management Module
 * Centralized application state with persistence
 */

import { StorageEncryption } from './encryption.js';

export class AppState {
  constructor() {
    this.wallets = [];
    this.cards = [];
    this.transactions = [];
    this.contacts = [];
    this.notifications = [];
    this.balanceHistory = [];
    this.currentSection = 'dashboard';
    this.theme = 'dark';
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
      }
      if (storedCards) {
        this.cards = await this.encryption.decrypt(JSON.parse(storedCards));
      }
      if (storedTransactions) {
        this.transactions = await this.encryption.decrypt(JSON.parse(storedTransactions));
      }
      if (storedContacts) {
        this.contacts = await this.encryption.decrypt(JSON.parse(storedContacts));
      }
      if (storedNotifications) {
        this.notifications = JSON.parse(storedNotifications);
      }
      if (storedBalanceHistory) {
        this.balanceHistory = JSON.parse(storedBalanceHistory);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  }

  async saveWallets() {
    const encrypted = await this.encryption.encrypt(this.wallets);
    localStorage.setItem('digivault_wallets', JSON.stringify(encrypted));
  }

  async saveCards() {
    const encrypted = await this.encryption.encrypt(this.cards);
    localStorage.setItem('digivault_cards', JSON.stringify(encrypted));
  }

  async saveTransactions() {
    const encrypted = await this.encryption.encrypt(this.transactions);
    localStorage.setItem('digivault_transactions', JSON.stringify(encrypted));
  }

  async saveContacts() {
    const encrypted = await this.encryption.encrypt(this.contacts);
    localStorage.setItem('digivault_contacts', JSON.stringify(encrypted));
  }

  saveNotifications() {
    localStorage.setItem('digivault_notifications', JSON.stringify(this.notifications));
  }

  saveBalanceHistory() {
    localStorage.setItem('digivault_balanceHistory', JSON.stringify(this.balanceHistory));
  }

  getTotalBalance() {
    return this.wallets.reduce((sum, wallet) => sum + wallet.balance, 0);
  }

  getWalletById(id) {
    return this.wallets.find(w => w.id === id);
  }

  getCardById(id) {
    return this.cards.find(c => c.id === id);
  }

  addTransaction(transaction) {
    this.transactions.unshift(transaction);
    this.saveTransactions();
  }

  updateBalanceHistory() {
    const today = new Date().toISOString().split('T')[0];
    const balance = this.getTotalBalance();
    
    if (!this.balanceHistory.length || this.balanceHistory[this.balanceHistory.length - 1].date !== today) {
      this.balanceHistory.push({ date: today, balance });
      if (this.balanceHistory.length > 7) {
        this.balanceHistory.shift();
      }
      this.saveBalanceHistory();
    }
  }
}
