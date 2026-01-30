# Viewport Testing Guide

This guide covers comprehensive viewport testing for the Hyper-Dev application using Playwright.

## Viewport Configurations

Our Playwright setup includes **9 different viewport configurations** across 3 major browser engines:

### Desktop Viewports
- **Desktop Standard**: 1920x1080 (Chrome, Firefox, Safari)
- **Large Desktop**: 2560x1440 (Chrome) - Tests 2K resolution displays

### Tablet Viewports  
- **iPad Pro**: 1024x1366 (Chrome, Safari) - Tests tablet experience

### Mobile Viewports
- **Pixel 5**: 393x851 (Chrome) - Modern Android device
- **iPhone 12**: 390x844 (Safari) - Modern iOS device  
- **Small Mobile**: 320x568 (Chrome) - iPhone SE size - minimum viewport

## Test Coverage

### Basic Functionality Tests
✅ **Homepage loads successfully** - Verifies app initializes correctly  
✅ **Chat interface is visible** - Checks core UI components render  
✅ **Can send a message** - Tests user interaction workflow

### Responsive Design Tests
✅ **Mobile viewport adaptation** - Ensures mobile-first design works  
✅ **Tablet viewport adaptation** - Tests medium screen layouts  
✅ **Desktop viewport adaptation** - Verifies large screen utilization  
✅ **Text readability** - Ensures fonts scale appropriately  
✅ **Button accessibility** - Validates touch-friendly sizing (44px+)

### Viewport-Specific Tests  
✅ **Code execution panel** - Tests responsive panel behavior  
✅ **Mobile scrolling** - Prevents horizontal scroll on small screens  
✅ **Touch interactions** - Validates mobile touch events

## Running Tests

### All Viewports & Browsers
```bash
npm run test
# Runs 99 tests across all configurations
```

### Specific Viewport
```bash
# Mobile only
npm run test -- --project=chromium-mobile

# Desktop only  
npm run test -- --project=chromium-desktop

# Tablet only
npm run test -- --project=chromium-tablet
```

### Specific Browser
```bash
# Firefox desktop
npm run test -- --project=firefox-desktop

# Safari mobile
npm run test -- --project=webkit-mobile
```

### Interactive Testing
```bash
# Run with visual UI
npm run test:ui

# Debug specific test
npm run test:debug -- --grep="mobile viewport"
```

## Viewport Testing Best Practices

### 1. Mobile-First Approach
- Test smallest viewport (320x568) first
- Ensure content fits without horizontal scroll
- Verify touch targets are ≥44px

### 2. Progressive Enhancement
- Desktop should utilize additional screen space
- Tablet should bridge mobile/desktop experiences
- Text and buttons should scale appropriately

### 3. Performance Considerations
- Mobile tests verify touch performance
- Desktop tests can use mouse interactions
- Different rendering engines tested separately

### 4. Accessibility Standards
- Touch targets minimum 44x44px on mobile
- Text size minimum 14px for readability
- Sufficient contrast ratios across viewports

## Viewport Dimensions Reference

| Device Type | Width | Height | Use Case |
|-------------|-------|--------|----------|
| Small Mobile | 320px | 568px | Minimum viewport, iPhone SE |
| Mobile | 390px | 844px | Standard mobile, iPhone 12 |
| Mobile (Android) | 393px | 851px | Modern Android, Pixel 5 |
| Tablet | 1024px | 1366px | iPad Pro, landscape tablet |
| Desktop | 1920px | 1080px | Standard desktop/HD |
| Large Desktop | 2560px | 1440px | Large monitors, 2K displays |

## Adding New Viewport Tests

To add a new viewport configuration:

1. **Update `playwright.config.ts`:**
```typescript
{
  name: 'custom-viewport',
  use: {
    viewport: { width: 1440, height: 900 },
    userAgent: 'Custom User Agent',
    deviceScaleFactor: 1,
    isMobile: false,
    hasTouch: false,
  },
}
```

2. **Add viewport-specific tests:**
```typescript
test('custom viewport behavior', async ({ page }) => {
  const viewport = page.viewportSize();
  // Test custom viewport logic
});
```

3. **Run new configuration:**
```bash
npm run test -- --project=custom-viewport
```

## Troubleshooting

### Tests Fail on Small Viewports
- Check for horizontal scrolling
- Verify touch target sizes
- Ensure content fits viewport

### Tests Fail on Large Viewports  
- Check if content is utilizing space
- Verify no excessive white space
- Test layout overflow handling

### Mobile Touch Issues
- Ensure `hasTouch: true` in config
- Use `.tap()` instead of `.click()` for mobile
- Verify touch event listeners

## Continuous Integration

The viewport tests are optimized for CI environments:
- Parallel execution for faster feedback
- Retry logic for flaky tests
- Automatic browser installation
- HTML reports for test results

Run in CI:
```bash
npm run test
# All 99 tests run in parallel
```

This comprehensive viewport testing ensures the Hyper-Dev application provides an excellent user experience across all device types and screen sizes.