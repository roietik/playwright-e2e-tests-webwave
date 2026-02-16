import { test, expect } from '@playwright/test';
import { ContactPage } from '../pages/ContactPage';
import { testData } from '../data/contactFormData';

test.describe('Contact Form - WebWave E2E Tests', () => {
    let contactPage: ContactPage;
    const { 
        user: { firstName, lastName, emailValid, emailInvalid }, 
        calendar: {targetDay},
        messages: { success }
    } = testData;

    test.beforeEach(async ({ page }) => {
        contactPage = new ContactPage(page);
        await contactPage.goto();
        await contactPage.navigateToForm();
        await expect(contactPage.firstNameInput).toBeVisible({timeout: 5000});
        await contactPage.handleCookies();
    });

    test('Should successfully submit form and clear inputs', async () => {
        await contactPage.fillContactForm(firstName, lastName, emailValid, targetDay);
        await expect(contactPage.calendar).not.toBeVisible();

        const [response] = await Promise.all([
            contactPage.waitForResponse(),
            contactPage.submitForm()
        ]);

        expect(response.status()).toBe(200);
        await expect(contactPage.successWrapper).toBeVisible();
        await expect(contactPage.successMsg).toContainText(success);
        await expect(contactPage.firstNameInput).toHaveValue('');
        await expect(contactPage.lastNameInput).toHaveValue('');
        await expect(contactPage.emailInput).toHaveValue('');
        await expect(contactPage.calendarInput).toHaveValue('');
    });

    test('Should show validation error and retain data', async () => {
        await contactPage.fillContactForm(firstName, lastName, emailInvalid, targetDay);
        await expect(contactPage.calendar).not.toBeVisible();
        
        await contactPage.submitForm();

        await expect(contactPage.errorWrapper).toBeVisible();
        await expect(contactPage.errorMsg).toContainText(testData.messages.error);
        await expect(contactPage.firstNameInput).toHaveValue(testData.user.firstName);
        await expect(contactPage.lastNameInput).toHaveValue(testData.user.lastName);
        await expect(contactPage.emailInput).toHaveValue(testData.user.emailInvalid);
        await expect(contactPage.calendarInput).toHaveValue(testData.calendar.fullDate);
    });
});