const { test, expect } = require('@playwright/test');
const path = require('path');

test.describe('BRT Agro Website Automated Test Suite', () => {

    test.beforeEach(async ({ page }) => {
        // Intercept form submissions to FormSubmit.co and mock successful response
        await page.route('https://formsubmit.co/ajax/**', async (route) => {
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({ success: "true", message: "Mock success" })
            });
        });

        // Intercept Counter API calls and mock value response
        await page.route('https://api.counterapi.dev/v1/**', async (route) => {
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({ value: 123 })
            });
        });

        // Mock speechSynthesis to trigger TTS events in headless environments
        await page.addInitScript(() => {
            const mockSpeechSynthesis = {
                speaking: false,
                pending: false,
                paused: false,
                getVoices: () => [],
                speak: (utterance) => {
                    mockSpeechSynthesis.speaking = true;
                    if (utterance.onstart) {
                        setTimeout(() => {
                            utterance.onstart();
                            // Simulate completion after 800ms
                            setTimeout(() => {
                                mockSpeechSynthesis.speaking = false;
                                if (utterance.onend) {
                                    utterance.onend();
                                }
                            }, 800);
                        }, 50);
                    }
                },
                cancel: () => {
                    mockSpeechSynthesis.speaking = false;
                },
                pause: () => {},
                resume: () => {}
            };
            Object.defineProperty(window, 'speechSynthesis', {
                value: mockSpeechSynthesis,
                writable: true
            });
        });

        // Load the local HTML file directly
        const filePath = path.resolve(__dirname, '../index.html');
        await page.goto(`file://${filePath}`);
    });

    test('should load the homepage and check title and elements', async ({ page }) => {
        // Check Page Title
        await expect(page).toHaveTitle('BRT Agro | Premium Dry Red Chillies');

        // Check header logo
        const logoText = await page.textContent('.logo span');
        expect(logoText.trim()).toBe('BRT Agro');

        // Check hero section main title
        const mainHeading = await page.locator('.hero-title').textContent();
        expect(mainHeading).toContain('Dry Red Chillies');
    });

    test('should verify the interactive specifications tab switching', async ({ page }) => {
        // Scroll to specifications section
        await page.locator('#specs').scrollIntoViewIfNeeded();

        // Check that Stemless is active by default
        const stemlessTab = page.locator('.tab-btn[data-tab="tab-stemless"]');
        await expect(stemlessTab).toHaveClass(/active/);

        // Click on the Stemcut tab
        const stemcutTab = page.locator('.tab-btn[data-tab="tab-stemcut"]');
        await stemcutTab.click();

        // Verify Stemcut tab is active and Stemless is not
        await expect(stemcutTab).toHaveClass(/active/);
        await expect(stemlessTab).not.toHaveClass(/active/);

        // Check that the Stemcut spec table panel is visible
        const stemcutPanel = page.locator('#tab-stemcut');
        await expect(stemcutPanel).toHaveClass(/active/);
    });

    test('should trigger tour scrolling and tab switching from product cards', async ({ page }) => {
        // Scroll to products section
        await page.locator('#products').scrollIntoViewIfNeeded();

        // Click "View Technical Specs" on the Farmer Packing Card
        const farmerCardBtn = page.locator('.product-card[data-product="farmer-packing"] .spec-trigger');
        await farmerCardBtn.click();

        // Wait for page to scroll and verify the Farmer Packing tab is selected in specs
        const farmerTab = page.locator('.tab-btn[data-tab="tab-farmer-packing"]');
        await expect(farmerTab).toHaveClass(/active/);
    });



    test('should fill out and successfully submit the inquiry form', async ({ page }) => {
        // Scroll to contact form
        await page.locator('#contact').scrollIntoViewIfNeeded();

        // Fill out form details
        await page.fill('#name', 'Automated Test Runner');
        await page.fill('#company', 'AgriTech Automation Corp');
        await page.fill('#email', 'tester@agritechautomation.com');
        await page.fill('#phone', '+91 99999 88888');
        await page.selectOption('#grade', 'stemless');
        await page.fill('#quantity', '40');
        await page.fill('#destination', 'Port of Hamburg');
        await page.fill('#message', 'This is an automated integration test verifying inquiry pipeline.');

        // Submit form
        const submitBtn = page.locator('#submit-btn');
        await submitBtn.click();

        // Check for success modal overlay and email population
        const successModal = page.locator('#form-success');
        await expect(successModal).toHaveClass(/active/);

        const successEmail = await page.locator('#success-email').textContent();
        expect(successEmail).toBe('tester@agritechautomation.com');

        // Click Close/Done button to reset form
        const closeBtn = page.locator('#success-close');
        await closeBtn.click();

        // Verify success modal closed
        await expect(successModal).not.toHaveClass(/active/);
    });

    test('should change page language successfully when dropdown option is selected', async ({ page }) => {
        // Select 'hi' (Hindi)
        await page.selectOption('#lang-select', 'hi');

        // Verify navigation link matches Hindi translation
        const homeLink = page.locator('[data-translate="nav_home"]');
        await expect(homeLink).toHaveText('मुख्य पृष्ठ');

        // Select 'ar' (Arabic)
        await page.selectOption('#lang-select', 'ar');

        // Verify HTML dir attribute becomes RTL
        const htmlElement = page.locator('html');
        await expect(htmlElement).toHaveAttribute('dir', 'rtl');

        // Select back to 'en' (English)
        await page.selectOption('#lang-select', 'en');
        await expect(homeLink).toHaveText('Home');
        await expect(htmlElement).toHaveAttribute('dir', 'ltr');
    });
});
