import { test, expect, devices } from '@playwright/test';

test.describe('Hyper-Dev Application - Basic Functionality', () => {
  test('homepage loads successfully', async ({ page }) => {
    await page.goto('/');
    
    // Check if the page loads without errors
    await expect(page).toHaveTitle(/Hyper-Dev|React App|Hyper Dev/);
  });

  test('chat interface is visible', async ({ page }) => {
    await page.goto('/');
    
    // Check if the chat interface elements are visible
    const chatContainer = page.locator('#root');
    await expect(chatContainer).toBeVisible({ timeout: 10000 });
  });

  test('can send a message', async ({ page }) => {
    await page.goto('/');
    
    // Wait for the chat interface to load
    const inputBox = page.locator('input, textarea').first();
    await expect(inputBox).toBeVisible({ timeout: 10000 });
    
    // Type a test message
    await inputBox.fill('Hello, test message!');
    
    // Send the message (click send button or press enter)
    const sendButton = page.locator('button').filter({ hasText: /send|arrow|submit/i }).first();
    await sendButton.click();
    
    // Verify the message appears in the chat
    await expect(page.locator('.ant-layout-content, .ant-space')).toContainText('Hello, test message!', { timeout: 5000 });
  });
});

test.describe('Hyper-Dev Application - Responsive Design', () => {
  test('chat interface adapts to mobile viewport', async ({ page }) => {
    await page.goto('/');
    
    // Wait for page to load
    const chatContainer = page.locator('#root');
    await expect(chatContainer).toBeVisible({ timeout: 10000 });
    
    // Check mobile-specific layout expectations
    const viewport = page.viewportSize();
    console.log(`Testing on viewport: ${viewport?.width}x${viewport?.height}`);
    
    // On mobile, elements should be vertically stacked
    const chatInterface = page.locator('.ant-x-chat, .chat-interface');
    if (chatInterface) {
      await expect(chatInterface).toBeVisible();
      
      // Check if interface fits within viewport (no horizontal scroll)
      const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
      const viewportWidth = page.viewportSize()?.width || 0;
      expect(bodyWidth).toBeLessThanOrEqual(viewportWidth + 1); // Allow 1px tolerance
    }
  });

  test('chat interface adapts to tablet viewport', async ({ page }) => {
    await page.goto('/');
    
    // Wait for page to load
    const chatContainer = page.locator('#root');
    await expect(chatContainer).toBeVisible({ timeout: 10000 });
    
    // Tablet-specific expectations
    const inputBox = page.locator('input, textarea').first();
    await expect(inputBox).toBeVisible();
    
    // Check if input is properly sized for tablet
    const inputBoxSize = await inputBox.boundingBox();
    expect(inputBoxSize).toBeTruthy();
    if (inputBoxSize) {
      expect(inputBoxSize.width).toBeGreaterThan(200); // Should be reasonably wide on tablet
    }
  });

  test('chat interface adapts to desktop viewport', async ({ page }) => {
    await page.goto('/');
    
    // Wait for page to load
    const chatContainer = page.locator('#root');
    await expect(chatContainer).toBeVisible({ timeout: 10000 });
    
    // Desktop-specific expectations
    const inputBox = page.locator('input, textarea').first();
    await expect(inputBox).toBeVisible();
    
    // Check if interface takes advantage of desktop space
    const containerSize = await chatContainer.boundingBox();
    expect(containerSize).toBeTruthy();
    if (containerSize) {
      expect(containerSize.width).toBeGreaterThan(600); // Should be wider on desktop
    }
  });

  test('text readability across viewports', async ({ page }) => {
    await page.goto('/');
    
    // Check that text is readable and properly sized
    const textElements = page.locator('.message-content, .ant-x-bubble-content, p, span');
    await expect(textElements.first()).toBeVisible({ timeout: 10000 });
    
    // Test font sizes (should be reasonable for the viewport)
    const fontSize = await textElements.first().evaluate(el => {
      return window.getComputedStyle(el).fontSize;
    });
    
    expect(parseFloat(fontSize)).toBeGreaterThan(10); // Not too small
    expect(parseFloat(fontSize)).toBeLessThan(30); // Not too large
  });

  test('button accessibility across viewports', async ({ page }) => {
    await page.goto('/');
    
    // Find buttons (send button, code execution button, etc.)
    const buttons = page.locator('button');
    await expect(buttons.first()).toBeVisible({ timeout: 10000 });
    
    // Check that buttons are large enough to be tapped (44px minimum for touch)
    const buttonSize = await buttons.first().boundingBox();
    expect(buttonSize).toBeTruthy();
    if (buttonSize) {
      expect(buttonSize.height).toBeGreaterThanOrEqual(40); // Reasonable minimum size
      expect(buttonSize.width).toBeGreaterThanOrEqual(40);
    }
  });
});

test.describe('Hyper-Dev Application - Viewport-Specific Features', () => {
  test('code execution panel works on different viewports', async ({ page }) => {
    await page.goto('/');
    
    // Look for code execution button/panel
    const codeButton = page.locator('button').filter({ hasText: 'Code' }).first();
    
    if (await codeButton.isVisible()) {
      await codeButton.click();
      
      // Check that code execution panel is visible and functional
      const codePanel = page.locator('[data-testid="code-panel"], .code-panel, .code-execution-panel');
      await expect(codePanel).toBeVisible({ timeout: 5000 });
      
      // Test code input area
      const codeInput = codePanel.locator('textarea, .ant-input');
      if (await codeInput.isVisible()) {
        await expect(codeInput).toBeVisible();
      }
    }
  });

  test('scrolling behavior on mobile', async ({ page }) => {
    const viewport = page.viewportSize();
    if (!viewport) return;
    
    await page.goto('/');
    
    // Only test scrolling on smaller viewports
    if (viewport.width <= 768) {
      // Add content that might require scrolling
      const chatContainer = page.locator('#root');
      await expect(chatContainer).toBeVisible();
      
      // Test that page doesn't have unwanted horizontal scroll
      const htmlElement = page.locator('html');
      const htmlScrollWidth = await htmlElement.evaluate(el => el.scrollWidth);
      expect(htmlScrollWidth).toBeLessThanOrEqual(viewport.width + 1);
    }
  });

  test('touch interactions on mobile devices', async ({ page }) => {
    const viewport = page.viewportSize();
    const isMobile = viewport && (viewport.width <= 768);
    
    if (!isMobile) return; // Skip on desktop/tablet
    
    await page.goto('/');
    
    // Test touch-friendly interface elements
    const inputBox = page.locator('input, textarea').first();
    await expect(inputBox).toBeVisible();
    
    // Simulate touch events
    await inputBox.tap();
    await inputBox.fill('Touch test message');
    
    // Send button should be tappable
    const sendButton = page.locator('button').filter({ hasText: /send|arrow|submit/i }).first();
    await expect(sendButton).toBeVisible();
    await sendButton.tap();
  });
});