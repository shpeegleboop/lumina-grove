// Grove manages the grid state and cell-to-pixel coordinate mapping

export class Grove {
  constructor(width = 8, height = 6) {
    this.width = width;
    this.height = height;
    this.cellSize = 70;
    this.padding = 20;
    this.offsetX = 0;
    this.offsetY = 0;
  }

  // Recalculate positions based on canvas size
  layout(canvasWidth, canvasHeight, topOffset = 50, bottomOffset = 70) {
    const availableWidth = canvasWidth - this.padding * 2;
    const availableHeight = canvasHeight - topOffset - bottomOffset - this.padding * 2;

    // Fit grid into available space
    const cellW = availableWidth / this.width;
    const cellH = availableHeight / this.height;
    this.cellSize = Math.min(cellW, cellH, 85);

    // Center the grid
    const gridWidth = this.width * this.cellSize;
    const gridHeight = this.height * this.cellSize;
    this.offsetX = (canvasWidth - gridWidth) / 2;
    this.offsetY = topOffset + (availableHeight - gridHeight) / 2 + this.padding;
  }

  // Convert grid position to pixel position (center of cell)
  gridToPixel(gx, gy) {
    return {
      x: this.offsetX + gx * this.cellSize + this.cellSize / 2,
      y: this.offsetY + gy * this.cellSize + this.cellSize / 2,
    };
  }

  // Convert pixel position to grid position
  pixelToGrid(px, py) {
    const gx = Math.floor((px - this.offsetX) / this.cellSize);
    const gy = Math.floor((py - this.offsetY) / this.cellSize);
    if (gx >= 0 && gx < this.width && gy >= 0 && gy < this.height) {
      return { x: gx, y: gy };
    }
    return null;
  }

  // Check if a grid position is valid
  isValid(gx, gy) {
    return gx >= 0 && gx < this.width && gy >= 0 && gy < this.height;
  }
}
