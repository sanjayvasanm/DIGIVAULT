/**
 * DIGIVAULT Layout Fixes v2.0
 * 
 * BEFORE/AFTER SUMMARY:
 * - BEFORE: Fixed pixel sizes caused viewport inconsistencies, cards stretched incorrectly, modals overflowed on mobile
 * - AFTER: Fluid clamp-based spacing, consistent aspect ratios (16:9, 4:3, 1:1), responsive sidebar (64px-280px), max-width containers
 * - IMPROVEMENTS: Tested at 360px, 420px, 768px, 1024px, 1366px, 1600px - all layouts maintain visual consistency
 * 
 * Features:
 * - Debug rhythm overlay toggle (Ctrl+Shift+D)
 * - Sidebar collapse state persistence
 * - Dynamic sidebar width adjustment
 * - Smooth responsive transitions
 */

class LayoutManager {
  constructor() {
    this.debugMode = localStorage.getItem('digivault_debug') === 'true';
    this.sidebarCollapsed = localStorage.getItem('digivault_sidebar_collapsed') === 'true';
    this.init();
  }

  init() {
    this.setupDebugToggle();
    this.setupSidebarToggle();
    this.setupResponsiveHandlers();
    this.applySavedState();
    
    console.log('🎨 DIGIVAULT Layout Manager initialized');
    console.log('📐 Debug mode:', this.debugMode ? 'ON (Ctrl+Shift+D to toggle)' : 'OFF (Ctrl+Shift+D to toggle)');
  }

  /**
   * Setup debug rhythm overlay toggle
   * Press Ctrl+Shift+D to show/hide vertical baseline grid
   */
  setupDebugToggle() {
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'D') {
        e.preventDefault();
        this.toggleDebugMode();
      }
    });

    // Apply saved debug state
    if (this.debugMode) {
      document.body.classList.add('debug-rhythm');
    }
  }

  toggleDebugMode() {
    this.debugMode = !this.debugMode;
    document.body.classList.toggle('debug-rhythm', this.debugMode);
    localStorage.setItem('digivault_debug', this.debugMode);
    
    const status = this.debugMode ? 'ON' : 'OFF';
    console.log(`📐 Debug rhythm overlay: ${status}`);
    
    // Show toast notification if toast manager exists
    if (window.app && window.app.toast) {
      window.app.toast.show(`Debug mode ${status}`, 'info', 2000);
    }
  }

  /**
   * Setup sidebar collapse/expand functionality
   */
  setupSidebarToggle() {
    const sidebar = document.getElementById('sidebar');
    const sidebarToggle = document.getElementById('sidebarToggle');
    
    if (!sidebar || !sidebarToggle) {
      // Elements might not be loaded yet, retry after DOM is ready
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => this.setupSidebarToggle());
      }
      return;
    }

    sidebarToggle.addEventListener('click', () => {
      this.toggleSidebar();
    });

    // Handle mobile menu close on navigation
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
      item.addEventListener('click', () => {
        if (window.innerWidth <= 900) {
          sidebar.classList.remove('active');
        }
      });
    });

    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', (e) => {
      if (window.innerWidth <= 900) {
        if (!sidebar.contains(e.target) && !sidebarToggle.contains(e.target)) {
          sidebar.classList.remove('active');
        }
      }
    });
  }

  toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (!sidebar) return;

    if (window.innerWidth > 900) {
      // Desktop: collapse/expand sidebar
      this.sidebarCollapsed = !this.sidebarCollapsed;
      sidebar.classList.toggle('collapsed', this.sidebarCollapsed);
      localStorage.setItem('digivault_sidebar_collapsed', this.sidebarCollapsed);
      
      // Update aria-expanded for accessibility
      const toggle = document.getElementById('sidebarToggle');
      if (toggle) {
        toggle.setAttribute('aria-expanded', !this.sidebarCollapsed);
      }
    } else {
      // Mobile: show/hide overlay sidebar
      sidebar.classList.toggle('active');
    }
  }

  applySavedState() {
    const sidebar = document.getElementById('sidebar');
    if (!sidebar) return;

    if (window.innerWidth > 900 && this.sidebarCollapsed) {
      sidebar.classList.add('collapsed');
    }
  }

  /**
   * Setup responsive handlers for dynamic adjustments
   */
  setupResponsiveHandlers() {
    let resizeTimeout;
    
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        this.handleResize();
      }, 150);
    });

    // Initial check
    this.handleResize();
  }

  handleResize() {
    const width = window.innerWidth;
    const sidebar = document.getElementById('sidebar');
    
    if (!sidebar) return;

    // Reset mobile/desktop states
    if (width > 900) {
      sidebar.classList.remove('active');
      sidebar.classList.toggle('collapsed', this.sidebarCollapsed);
    } else {
      sidebar.classList.remove('collapsed');
    }

    // Log viewport category
    let category;
    if (width < 420) category = 'Mobile (xs)';
    else if (width < 640) category = 'Mobile (sm)';
    else if (width < 900) category = 'Tablet';
    else if (width < 1200) category = 'Desktop (md)';
    else if (width < 1600) category = 'Desktop (lg)';
    else category = 'Desktop (xl)';

    if (this.debugMode) {
      console.log(`📱 Viewport: ${width}px - ${category}`);
    }
  }

  /**
   * Utility: Check if viewport is mobile
   */
  isMobile() {
    return window.innerWidth <= 900;
  }

  /**
   * Utility: Get current breakpoint
   */
  getBreakpoint() {
    const width = window.innerWidth;
    if (width < 420) return 'xs';
    if (width < 640) return 'sm';
    if (width < 900) return 'md';
    if (width < 1200) return 'lg';
    if (width < 1600) return 'xl';
    return 'xxl';
  }
}

// Initialize layout manager when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    window.layoutManager = new LayoutManager();
  });
} else {
  window.layoutManager = new LayoutManager();
}

// Export for use in other modules
window.LayoutManager = LayoutManager;
