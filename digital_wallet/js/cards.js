/**
 * DIGIVAULT - Card Management Module
 * Handles credit/debit card operations
 */

export class CardManager {
  constructor(state, toast, modal) {
    this.state = state;
    this.toast = toast;
    this.modal = modal;
    this.currentCardIndex = 0;
  }

  render() {
    const container = document.getElementById('cardsContainer');
    if (!container) return;

    if (this.state.cards.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="1" y="4" width="22" height="16" rx="2"/>
            <line x1="1" y1="10" x2="23" y2="10"/>
          </svg>
          <h3>No Cards Yet</h3>
          <p>Add your first card to manage payments</p>
          <button class="btn btn-primary" onclick="window.app.modal.open('addCardModal')">Add Card</button>
        </div>
      `;
      return;
    }

    const card = this.state.cards[this.currentCardIndex];
    container.innerHTML = `
      <div class="card-visual" style="background: ${this.getCardGradient(card.type)}">
        <div class="card-type">${card.type}</div>
        <div class="card-chip">
          <svg viewBox="0 0 40 30" fill="none">
            <rect width="40" height="30" rx="4" fill="gold"/>
            <line x1="5" y1="10" x2="35" y2="10" stroke="black" stroke-width="0.5"/>
            <line x1="5" y1="20" x2="35" y2="20" stroke="black" stroke-width="0.5"/>
          </svg>
        </div>
        <div class="card-number">${this.maskCardNumber(card.number)}</div>
        <div class="card-footer">
          <div class="card-holder">
            <div class="card-label">Card Holder</div>
            <div>${card.holder}</div>
          </div>
          <div class="card-expiry">
            <div class="card-label">Expires</div>
            <div>${card.expiry}</div>
          </div>
        </div>
      </div>
      
      <div class="cards-nav">
        <button class="btn-icon" onclick="window.app.cards.prevCard()" ${this.currentCardIndex === 0 ? 'disabled' : ''}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M15 18l-6-6 6-6"/>
          </svg>
        </button>
        <span class="cards-count">${this.currentCardIndex + 1} / ${this.state.cards.length}</span>
        <button class="btn-icon" onclick="window.app.cards.nextCard()" ${this.currentCardIndex === this.state.cards.length - 1 ? 'disabled' : ''}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 18l6-6-6-6"/>
          </svg>
        </button>
        <button class="btn-icon" onclick="window.app.cards.deleteCard('${card.id}')" aria-label="Delete card">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
          </svg>
        </button>
      </div>
    `;
  }

  async addCard(formData) {
    if (this.state.cards.length >= 10) {
      this.toast.error('Maximum 10 cards allowed');
      return;
    }

    const card = {
      id: 'card_' + Date.now(),
      number: formData.get('cardNumber'),
      holder: formData.get('cardHolder'),
      expiry: formData.get('cardExpiry'),
      cvv: formData.get('cardCVV'),
      type: this.detectCardType(formData.get('cardNumber')),
      createdAt: new Date().toISOString()
    };

    this.state.cards.push(card);
    await this.state.saveCards();
    
    this.currentCardIndex = this.state.cards.length - 1;
    this.modal.close('addCardModal');
    this.render();
    this.toast.success('Card added successfully!');
  }

  async deleteCard(cardId) {
    this.modal.confirm(
      'Delete Card',
      'Are you sure you want to delete this card?',
      async () => {
        this.state.cards = this.state.cards.filter(c => c.id !== cardId);
        await this.state.saveCards();
        
        if (this.currentCardIndex >= this.state.cards.length) {
          this.currentCardIndex = Math.max(0, this.state.cards.length - 1);
        }
        
        this.render();
        this.toast.success('Card deleted successfully');
      }
    );
  }

  prevCard() {
    if (this.currentCardIndex > 0) {
      this.currentCardIndex--;
      this.render();
    }
  }

  nextCard() {
    if (this.currentCardIndex < this.state.cards.length - 1) {
      this.currentCardIndex++;
      this.render();
    }
  }

  maskCardNumber(number) {
    return number.replace(/(\d{4})(\d{4})(\d{4})(\d{4})/, '$1 **** **** $4');
  }

  detectCardType(number) {
    if (number.startsWith('4')) return 'Visa';
    if (number.startsWith('5')) return 'Mastercard';
    if (number.startsWith('3')) return 'Amex';
    return 'Unknown';
  }

  getCardGradient(type) {
    const gradients = {
      'Visa': 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
      'Mastercard': 'linear-gradient(135deg, #eb3349 0%, #f45c43 100%)',
      'Amex': 'linear-gradient(135deg, #006fcf 0%, #0047ab 100%)',
      'Unknown': 'var(--gradient-accent)'
    };
    return gradients[type] || gradients.Unknown;
  }

  formatCardNumber(input) {
    let value = input.value.replace(/\s/g, '');
    let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
    input.value = formattedValue;
  }

  formatExpiry(input) {
    let value = input.value.replace(/\D/g, '');
    if (value.length >= 2) {
      value = value.slice(0, 2) + '/' + value.slice(2, 4);
    }
    input.value = value;
  }
}
