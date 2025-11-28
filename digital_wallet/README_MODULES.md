# DIGIVAULT - Modular Architecture

## 📁 Project Structure

```
digital_wallet/
├── index.html              # Main HTML template
├── main.js                 # Application entry point (ES6 modules)
├── layout-fix.js          # Layout & responsive utilities
├── styles.css             # Complete styling system
├── server.py              # Development server
├── js/                    # Modular JavaScript files
│   ├── encryption.js      # AES-GCM 256-bit encryption
│   ├── state.js           # Application state management
│   ├── toast.js           # Toast notification system
│   ├── modal.js           # Modal dialog manager
│   ├── chart.js           # Canvas chart renderer
│   ├── dashboard.js       # Dashboard view controller
│   ├── wallets.js         # Wallet CRUD operations
│   ├── transactions.js    # Transaction management
│   ├── cards.js           # Card carousel & management
│   ├── ui-controller.js   # Navigation & form handlers
│   └── welcome.js         # WebGL2 plasma welcome screen
└── README.md              # This file
```

## 🏗️ Module Overview

### Core Modules

**`encryption.js`** - Storage Encryption
- AES-GCM 256-bit encryption for localStorage
- Automatic key generation and storage
- Encrypt/decrypt operations for sensitive data

**`state.js`** - State Management
- Centralized application state
- Persistent storage with encryption
- Wallet, card, transaction management
- Balance history tracking

**`toast.js`** - Toast Notifications
- Auto-dismissing notification queue
- Success, error, warning, info types
- Customizable duration and styling

**`modal.js`** - Modal Dialogs
- Focus trapping for accessibility
- ESC key and backdrop click handling
- Confirm dialog helper
- Form reset on close

**`chart.js`** - Chart Rendering
- Canvas-based sparkline charts
- Device pixel ratio support for sharp rendering
- Responsive sizing
- Grid lines and labels

### Feature Modules

**`dashboard.js`** - Dashboard Manager
- Statistics rendering (balance, wallets, cards, transactions)
- Balance trend chart
- Recent activity feed
- Empty state handling

**`wallets.js`** - Wallet Manager
- Wallet creation with unique addresses
- Wallet grid display
- Delete confirmation
- Balance tracking

**`transactions.js`** - Transaction Manager
- Send money flow
- Receive money with QR code
- Transaction history table
- Address copy to clipboard

**`cards.js`** - Card Manager
- Add up to 10 cards
- Carousel navigation
- Auto-format card number and expiry
- Card type detection (Visa, Mastercard, Amex)
- Gradient backgrounds per card type

**`ui-controller.js`** - UI Controller
- Navigation between sections
- Form submissions
- Theme toggle
- Section-specific rendering

**`welcome.js`** - Welcome Screen
- WebGL2 plasma shader animation (30 iterations)
- Canvas 2D fallback for unsupported browsers
- Fade-out transition
- One-time display

## 🚀 Getting Started

1. **Start the server:**
   ```powershell
   python server.py
   ```

2. **Open browser:**
   Navigate to `http://127.0.0.1:8000`

3. **First time:**
   - Welcome screen with plasma animation
   - Click "Get Started"
   - Create your first wallet

## 🎯 Benefits of Modular Architecture

### ✅ Maintainability
- Each module has a single responsibility
- Easy to locate and fix bugs
- Clear dependencies

### ✅ Scalability
- Add new features without affecting existing code
- Modules can be extended independently
- Easy to add new sections

### ✅ Testability
- Each module can be tested in isolation
- Mock dependencies for unit tests
- Clear input/output contracts

### ✅ Reusability
- Modules can be reused across projects
- Toast, Modal, Chart modules are generic
- Encryption module is standalone

### ✅ Performance
- ES6 modules load efficiently
- Tree-shaking ready (unused code can be removed)
- Lazy loading potential

## 🔧 Adding a New Feature

1. **Create a new module:**
   ```javascript
   // js/my-feature.js
   export class MyFeature {
     constructor(state, toast) {
       this.state = state;
       this.toast = toast;
     }
     
     render() {
       // Your code here
     }
   }
   ```

2. **Import in main.js:**
   ```javascript
   import { MyFeature } from './js/my-feature.js';
   ```

3. **Initialize in App class:**
   ```javascript
   this.myFeature = new MyFeature(this.state, this.toast);
   ```

4. **Use in UI:**
   ```javascript
   this.myFeature.render();
   ```

## 📐 Layout System v2.0

### Fluid Spacing
- Uses `clamp()` for viewport-aware sizing
- Scales from 4px (mobile) to 48px (desktop)

### Responsive Breakpoints
- **420px** - Mobile (xs)
- **640px** - Mobile (sm)
- **900px** - Tablet (md)
- **1200px** - Desktop (lg)
- **1600px** - Desktop (xl)

### Debug Mode
Press `Ctrl+Shift+D` to toggle debug rhythm overlay

## 🔒 Security Features

- AES-GCM 256-bit encryption for localStorage
- Automatic encryption key management
- All sensitive data encrypted (wallets, cards, transactions)
- Localhost-only server binding
- File type restrictions

## 🎨 Theming

Dark/light modes with CSS custom properties:
- Pure Onyx (#0A0A0A)
- Light (#FFFCFC)
- Neutral (#BCABB0)
- Accent Mid (#785964)
- Accent Deep (#5D3543)

## 📝 Code Style

- ES6+ JavaScript with modules
- Async/await for asynchronous operations
- Class-based architecture
- JSDoc comments for public APIs
- Semantic HTML5
- BEM-inspired CSS naming

## 🐛 Troubleshooting

**Issue: Modules not loading**
- Ensure server is running (not file:// protocol)
- Check browser console for errors
- Verify all module imports use `.js` extension

**Issue: Sidebar not collapsing**
- Check `layout-fix.js` is loaded
- Verify `sidebarToggle` button ID exists
- Clear localStorage and refresh

**Issue: Data not persisting**
- Check browser localStorage is enabled
- Verify encryption module initialized
- Check browser console for encryption errors

## 📄 License

Demo project for educational purposes.

---

**Built with ❤️ using pure HTML, CSS, and ES6 JavaScript modules**

No frameworks • No build tools • Modular architecture
