# DIGIVAULT - Digital Wallet Application

A complete, production-ready digital wallet web application built with vanilla HTML, CSS, and JavaScript. Inspired by ReactBits component library design patterns.

## 🚀 Quick Start

1. **Open the application:**
   - Simply open `index.html` in any modern web browser (Chrome, Firefox, Safari, Edge)
   - No build tools or server required!

2. **First time setup:**
   - The app will automatically load with sample data
   - All data is stored in `localStorage` for persistence
   - Dark mode preference is automatically saved

## ✨ Features

### Core Functionality
- **Dashboard**: Overview of total balance, wallets, and recent activity
- **Wallets Management**: Create, view, and manage multiple currency wallets
- **Send Money**: Transfer funds with recipient search and confirmation
- **Receive Money**: Generate QR codes and copy wallet addresses
- **Transactions**: Sortable, filterable transaction history with pagination
- **Cards Management**: Add up to 10 cards with carousel navigation
- **Settings**: Profile, security (2FA toggle), and notification preferences
- **Help & Support**: FAQ accordion and contact support

### UI/UX Features
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Dark Mode**: Toggle with persistent preference
- **Keyboard Accessible**: Full keyboard navigation support (Tab, Enter, Escape)
- **Toast Notifications**: Success, error, and info messages
- **Skeleton Loaders**: Loading states for better perceived performance
- **Animated Components**: Smooth transitions and micro-interactions
- **Focus Trapping**: Proper modal focus management

## 🎨 ReactBits Components Implemented

This project implements vanilla JS equivalents of these ReactBits patterns:

### Navigation & Layout
- **Animated Sidebar**: Collapsible navigation with smooth transitions
  - Inspiration: ReactBits sidebar with collapse animation
  - Implementation: CSS transforms + JS state management

- **Responsive Topbar**: Search, notifications, and profile dropdown
  - Inspiration: ReactBits header with dropdowns
  - Implementation: Vanilla JS click-outside handling

### Interactive Components
- **Modal Dialogs**: Create wallet, add card, confirmation modals
  - Inspiration: ReactBits modal with overlay
  - Implementation: Focus trap, ESC key handling, ARIA attributes

- **Toast Notifications**: Auto-dismissing notifications queue
  - Inspiration: ReactBits toast system
  - Implementation: Queue management with stacked animations

- **Dropdown Menus**: Notifications and profile dropdowns
  - Inspiration: ReactBits dropdown with animations
  - Implementation: Position calculation + click-outside

- **Tabs Component**: Settings with Profile/Security/Notifications
  - Inspiration: ReactBits tabs with indicator
  - Implementation: Keyboard navigation (Arrow keys)

- **Accordion**: FAQ section in Help
  - Inspiration: ReactBits accordion
  - Implementation: Max-height animation, multiple expand support

### Data Display
- **Animated Cards**: Wallet and credit card displays
  - Inspiration: ReactBits card with hover effects
  - Implementation: CSS 3D transforms and gradient backgrounds

- **Cards Carousel**: Horizontal scrolling card carousel
  - Inspiration: ReactBits carousel
  - Implementation: Scroll snap + navigation buttons

- **Data Tables**: Sortable transaction table
  - Inspiration: ReactBits table with sorting
  - Implementation: Client-side sort with visual indicators

- **Pagination**: Transaction pagination
  - Inspiration: ReactBits pagination
  - Implementation: Page state management

### Form Elements
- **Form Validation**: Client-side validation with error messages
  - Inspiration: ReactBits form patterns
  - Implementation: HTML5 validation + custom messages

- **Toggle Switches**: Settings toggles
  - Inspiration: ReactBits switch
  - Implementation: Pure CSS with checkbox

- **Searchable Dropdown**: Recipient suggestions
  - Inspiration: ReactBits combobox
  - Implementation: Filter on input with keyboard navigation

### Visual Feedback
- **Skeleton Loaders**: Loading states for activity feed
  - Inspiration: ReactBits skeleton
  - Implementation: Shimmer animation with gradient

- **Balance Chart**: 7-day sparkline chart
  - Inspiration: ReactBits chart components
  - Implementation: Canvas API with custom drawing

- **Progress Indicators**: Loading states
  - Inspiration: ReactBits progress bars
  - Implementation: CSS animations

- **Avatar Component**: User profile avatars
  - Inspiration: ReactBits avatar
  - Implementation: Gradient backgrounds with initials

## 📁 Project Structure

```
digital_wallet/
├── index.html          # Main HTML file
├── styles.css          # All styles with CSS variables
├── app.js              # Application logic (ES6 modules)
├── data/
│   └── sample-data.json  # Seed data for demo
├── assets/             # Icons and images (SVG inline)
└── README.md           # This file
```

## 📐 Layout System v2.0

DIGIVAULT uses a comprehensive responsive layout system for consistent visual proportions across all viewports.

### Before/After
- **BEFORE**: Fixed pixel sizes caused viewport inconsistencies, cards stretched incorrectly, modals overflowed on mobile
- **AFTER**: Fluid clamp-based spacing, consistent aspect ratios (16:9, 4:3, 1:1), responsive sidebar (64px-280px), max-width containers
- **TESTED**: 360px, 420px, 640px, 768px, 900px, 1024px, 1200px, 1366px, 1600px - all layouts maintain visual consistency

### Key Features

#### Fluid Spacing System
```css
--spacing-xs:  clamp(0.25rem, 0.5vw, 0.5rem)   /* 4px - 8px */
--spacing-sm:  clamp(0.5rem, 1vw, 1rem)        /* 8px - 16px */
--spacing-md:  clamp(0.75rem, 1.5vw, 1.5rem)   /* 12px - 24px */
--spacing-lg:  clamp(1rem, 2vw, 2rem)          /* 16px - 32px */
--spacing-xl:  clamp(1.5rem, 3vw, 3rem)        /* 24px - 48px */
--spacing-xxl: clamp(2rem, 4vw, 4rem)          /* 32px - 64px */
```

#### Typography Scale (6 levels, all fluid)
```css
--type-scale-1: clamp(1.8rem, 3vw, 2.5rem)     /* Headings */
--type-scale-2: clamp(1.3rem, 2vw, 1.8rem)     /* Subheadings */
--type-scale-3: clamp(1.1rem, 1.5vw, 1.5rem)   /* Large text */
--type-scale-4: clamp(0.95rem, 1.2vw, 1.1rem)  /* Body text */
--type-scale-5: clamp(0.875rem, 1vw, 1rem)     /* Small text */
--type-scale-6: clamp(0.75rem, 0.9vw, 0.875rem)/* Tiny text */
```

#### Responsive Breakpoints
- **420px** - Mobile (xs): Single column, 60px topbar, stacked buttons
- **640px** - Mobile (sm): 2-column stats grid, larger charts (350px)
- **900px** - Tablet (md): Sidebar collapse, 2-column dashboard grid
- **1200px** - Desktop (lg): Auto-fit dashboard grid, 4-column stats
- **1600px** - Desktop (xl): Maximum spacing and typography sizes

#### Grid System
```css
.grid       /* Auto-fit columns with min 220px */
.grid-2     /* 2 columns, 1 on mobile */
.grid-3     /* 3 columns, 1 on mobile */
.grid-4     /* 4 columns, 2 on tablet, 1 on mobile */
```

#### Aspect Ratio Utilities
```css
.aspect-16-9   /* 16:9 ratio (cards, videos) */
.aspect-4-3    /* 4:3 ratio (standard photos) */
.aspect-square /* 1:1 ratio (avatars, icons) */
.aspect-21-9   /* 21:9 ratio (ultrawide banners) */
```

#### Component Sizing Standards
```css
--btn-height: 44px        /* Unified button height */
--input-height: 44px      /* Unified input height */
--card-padding: var(--spacing-lg)
--card-radius: 12px
--modal-max-width: min(720px, 92vw)
--modal-max-height: min(90vh, 800px)
```

#### Responsive Sidebar
- Desktop: `clamp(64px, 18vw, 280px)` with collapse to 64px
- Collapsed state hides all text labels (icons only)
- Tablet/Mobile: Full-width overlay with backdrop

### Testing Checklist

Test at these specific widths to verify responsive behavior:

1. **360px** (iPhone SE) - Minimum mobile width
   - [ ] Single column layout
   - [ ] Buttons stack vertically
   - [ ] Sidebar full-width overlay
   - [ ] Card visual: min-height 180px

2. **420px** (Small mobile) - First breakpoint
   - [ ] Topbar: 60px height
   - [ ] Stats: 1 column
   - [ ] Add button: 56px

3. **640px** (Large mobile) - Second breakpoint
   - [ ] Stats: 2 columns
   - [ ] Chart: 350px height
   - [ ] Card visual: min-height 240px

4. **768px** (Tablet portrait) - Between breakpoints
   - [ ] Dashboard: 2 columns
   - [ ] Sidebar: Fluid width with collapse

5. **900px** (Tablet landscape) - Third breakpoint
   - [ ] Sidebar: Collapse available
   - [ ] Stats: 4 columns
   - [ ] Dashboard: 2 columns minimum

6. **1024px** (Small desktop) - Common laptop
   - [ ] Dashboard: auto-fit columns
   - [ ] All spacing scales appropriately

7. **1366px** (Standard desktop) - Most common resolution
   - [ ] Site container: max-width 1400px
   - [ ] Sidebar: full 280px width
   - [ ] Typography: near maximum sizes

8. **1600px+** (Large desktop) - Maximum spacing
   - [ ] All clamp() functions at maximum values
   - [ ] Content centered with max-width constraint

### Debug Mode

Press **`Ctrl+Shift+D`** to toggle debug rhythm overlay:
- Shows vertical baseline grid (8px rhythm)
- Highlights layout container boundaries
- Logs viewport category to console
- State saved in localStorage

Debug features:
```javascript
window.layoutManager.debugMode      // Check current state
window.layoutManager.getBreakpoint() // Current breakpoint (xs/sm/md/lg/xl/xxl)
window.layoutManager.isMobile()     // Returns true if <= 900px
```

## 🎯 Keyboard Shortcuts

- **`/`** - Focus search input
- **`Escape`** - Close modals/dropdowns
- **`Tab`** - Navigate through elements
- **`Arrow Keys`** - Navigate tabs and accordion
- **`Enter`** - Activate buttons and links
- **`Space`** - Toggle checkboxes and switches
- **`Ctrl+Shift+D`** - Toggle debug rhythm overlay

## 🎨 Theming

The app supports light and dark modes with CSS custom properties:

```css
/* Light mode (default) */
--primary: #6366f1
--bg-primary: #ffffff
--text-primary: #111827

/* Dark mode */
--primary: #818cf8
--bg-primary: #1f2937
--text-primary: #f9fafb
```

Toggle with the moon/sun icon in the topbar.

## 🔧 Testing Flows

### 1. Create a Wallet
- Click "Create Wallet" button
- Fill in wallet name and currency
- Optionally add initial balance
- Submit to see new wallet in grid

### 2. Send Money
- Navigate to Send section
- Select source wallet
- Enter or search recipient
- Enter amount and optional note
- Confirm transaction
- See success toast and updated balance

### 3. Add a Card
- Go to Cards section
- Click "Add Card"
- Enter card details (auto-formatting)
- Card appears in carousel
- Use prev/next buttons to navigate

### 4. Filter Transactions
- Go to Transactions section
- Use type, date, and status filters
- Click column headers to sort
- Navigate pages with pagination

### 5. Toggle Settings
- Open Settings
- Switch between tabs with keyboard
- Toggle 2FA and other preferences
- Changes save to localStorage

## 💾 Data Persistence

All data is stored in browser `localStorage`:
- `digivault_wallets` - Wallet data
- `digivault_cards` - Card data
- `digivault_transactions` - Transaction history
- `digivault_contacts` - Contact list
- `digivault_theme` - Theme preference
- `digivault_notifications` - Notification settings

## 🌐 Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🔒 Security Notes

This is a **demo application** for UI/UX purposes:
- Card numbers are masked for display
- No actual payment processing
- All data stored locally in browser
- No backend or API calls
- Use for demonstration purposes only

## 📝 Code Organization

### HTML Structure
- Semantic HTML5 elements
- ARIA attributes for accessibility
- SVG icons inline for performance
- Modular sections with data-section attributes

### CSS Architecture
- CSS Custom Properties for theming
- BEM-inspired naming convention
- Mobile-first responsive design
- Keyframe animations for micro-interactions
- Grid and Flexbox layouts

### JavaScript Modules
- ES6 modules with imports/exports
- State management in App class
- Event delegation for performance
- LocalStorage API for persistence
- Canvas API for charts

## 🎓 Learning Resources

This project demonstrates:
- Modern CSS (Grid, Flexbox, Custom Properties)
- Vanilla JavaScript ES6+
- Accessibility best practices
- Responsive design patterns
- Progressive enhancement
- Client-side state management

## 🐛 Known Limitations

- No real-time updates (single-user app)
- No backend persistence
- Limited to browser storage capacity
- Basic form validation only
- Simulated delays for demo effect

## 🚀 Future Enhancements

Potential additions (not included):
- WebSocket for real-time updates
- IndexedDB for larger datasets
- Service Worker for offline support
- Web Crypto API for encryption
- Export transactions to CSV
- Multi-language support (i18n)

## 📄 License

This is a demo project for educational purposes.

## 🤝 Contributing

This is a standalone demo. Feel free to fork and modify for your own use.

---

**Built with ❤️ using pure HTML, CSS, and JavaScript**

No frameworks • No build tools • No dependencies
