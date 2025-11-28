/**
 * DIGIVAULT - Chart Rendering Module
 * Canvas-based sparkline chart for balance trends
 */

export class ChartRenderer {
  constructor() {
    this.canvas = null;
    this.ctx = null;
  }

  render(canvasId, data, options = {}) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;

    this.ctx = this.canvas.getContext('2d');
    
    // Set canvas size with device pixel ratio for sharp rendering
    const dpr = window.devicePixelRatio || 1;
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;
    this.ctx.scale(dpr, dpr);
    
    this.canvas.style.width = rect.width + 'px';
    this.canvas.style.height = rect.height + 'px';

    const config = {
      lineColor: options.lineColor || 'rgba(120, 89, 100, 1)',
      fillColor: options.fillColor || 'rgba(120, 89, 100, 0.2)',
      pointColor: options.pointColor || 'rgba(93, 53, 67, 1)',
      gridColor: options.gridColor || 'rgba(188, 171, 176, 0.1)',
      textColor: options.textColor || 'rgba(188, 171, 176, 0.6)',
      ...options
    };

    this.drawChart(data, config, rect.width, rect.height);
  }

  drawChart(data, config, width, height) {
    const ctx = this.ctx;
    const padding = 40;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    if (!data || data.length === 0) {
      ctx.fillStyle = config.textColor;
      ctx.font = '14px var(--font-primary)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('No data available', width / 2, height / 2);
      return;
    }

    // Get min/max values
    const values = data.map(d => d.balance);
    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);
    const range = maxValue - minValue || 1;

    // Draw grid lines
    ctx.strokeStyle = config.gridColor;
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padding + (chartHeight / 4) * i;
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(width - padding, y);
      ctx.stroke();
    }

    // Draw area fill
    ctx.beginPath();
    ctx.moveTo(padding, height - padding);

    data.forEach((point, index) => {
      const x = padding + (chartWidth / (data.length - 1)) * index;
      const y = padding + chartHeight - ((point.balance - minValue) / range) * chartHeight;
      
      if (index === 0) {
        ctx.lineTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });

    ctx.lineTo(width - padding, height - padding);
    ctx.closePath();
    ctx.fillStyle = config.fillColor;
    ctx.fill();

    // Draw line
    ctx.beginPath();
    data.forEach((point, index) => {
      const x = padding + (chartWidth / (data.length - 1)) * index;
      const y = padding + chartHeight - ((point.balance - minValue) / range) * chartHeight;
      
      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });

    ctx.strokeStyle = config.lineColor;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw points
    data.forEach((point, index) => {
      const x = padding + (chartWidth / (data.length - 1)) * index;
      const y = padding + chartHeight - ((point.balance - minValue) / range) * chartHeight;
      
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = config.pointColor;
      ctx.fill();
    });

    // Draw labels
    ctx.fillStyle = config.textColor;
    ctx.font = '12px var(--font-primary)';
    ctx.textAlign = 'center';
    
    data.forEach((point, index) => {
      const x = padding + (chartWidth / (data.length - 1)) * index;
      const date = new Date(point.date);
      const label = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      ctx.fillText(label, x, height - padding + 20);
    });
  }
}
