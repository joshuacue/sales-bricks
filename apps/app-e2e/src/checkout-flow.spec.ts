import { test, expect } from '@playwright/test';

test.describe('Checkout Flow', () => {
  test('should complete full checkout flow', async ({ page }) => {
    // Stage 1: Customer Information
    await page.goto('/checkout/1');
    await expect(page.locator('h2')).toContainText('Stage 1 of 4');
    
    // Fill account name
    await page.fill('input[id="accountName"]', 'Test Account');
    
    // Continue to next stage
    await page.click('button:has-text("Continue to Product Selection")');
    
    // Stage 2: Product Selection
    await expect(page).toHaveURL('/checkout/2');
    await expect(page.locator('h2')).toContainText('Stage 2 of 4');
    
    // Wait for the page to load
    await page.waitForLoadState('domcontentloaded');
    
    // Continue to next stage (plan is pre-selected)
    await page.click('button:has-text("Continue")');
    
    // Stage 3: Contract Terms
    await expect(page).toHaveURL('/checkout/3');
    await expect(page.locator('h2')).toContainText('Stage 3 of 4');
    
    // Wait for the page to load
    await page.waitForLoadState('domcontentloaded');
    
    // Continue to next stage (duration is pre-selected)
    await page.click('button:has-text("Continue to Review")');
    
    // Stage 4: Review & Fine Tune
    await expect(page).toHaveURL('/checkout/4');
    await expect(page.locator('h2')).toContainText('Stage 4 of 4');
    
    // Verify order summary shows customer info
    await expect(page.locator('text=Test Account')).toBeVisible();
    
    // Submit order
    await page.click('button:has-text("Submit Order")');
    
    // Should show processing modal
    await expect(page.locator('text=Processing Your Order')).toBeVisible();
    
    // Wait for redirect to success page
    await expect(page).toHaveURL('/checkout/success');
    await expect(page.locator('text=Order Submitted Successfully')).toBeVisible();
  });

  test('should handle pre-populate checkbox', async ({ page }) => {
    // Navigate to checkout
    await page.goto('/checkout/1');
    
    // Fill account name
    await page.fill('input[id="accountName"]', 'Test Account');
    
    // Check pre-populate by clicking the checkbox (Radix UI component)
    await page.click('[data-state="unchecked"]');
    
    // Address fields should appear
    await expect(page.locator('input[id="address1"]')).toBeVisible();
    
    // Uncheck pre-populate
    await page.click('[data-state="checked"]');
    
    // Address fields should disappear
    await expect(page.locator('input[id="address1"]')).not.toBeVisible();
  });
}); 