import { test, expect } from '@playwright/test';

const testData = {
    user: {
        firstName: 'Jan',
        lastName: 'Kowalski',
        emailValid: 'jan.kowalski@test.pl',
        emailInvalid: 'test',
    },
    calendar: {
        targetDay: '20',
        fullDate: getDynamicDate(20) 
    },
    messages: {
        success: 'Formularz został wysłany — dziękujemy.',
        error: 'Proszę wypełnić wszystkie wymagane pola!'
    }
};

function getDynamicDate(value: number) {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(value); 

    return `${month}/${day}/${year}`;
}

test.describe('Contact Form - WebWave E2E Tests', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/', { waitUntil: 'networkidle' });

        const linkToForm = page.locator('a.link-to-page', { hasText: 'tutaj' });
        const triggerUserInteraction = async () => await page.click('body');
        const firstNameInput = page.getByPlaceholder('Imię');

        await linkToForm.click({ timeout: 5000 })
            .then(() => console.log('✅ Link znaleziony i kliknięty.'))
            .catch(() => console.log('⚠️ Link "tutaj" nie pojawił się - kontynuuję test.'));

        await firstNameInput.waitFor({state: 'visible', timeout: 15000});

        await triggerUserInteraction();
        const acceptCookiesBtn = page.getByRole('button', { name: 'Zezwól na wszystkie' });
        await acceptCookiesBtn.click({ timeout: 5000 })
            .then(() => console.log('✅ Modal cookies pojawił się.'))
            .catch(() => console.log('⚠️ Modal cookies nie pojawił się - - kontynuuję test.'));
    });

    test('Should successfully submit form and clear inputs', async ({ page }) => {
        const firstNameInput = page.getByPlaceholder('Imię');
        const lastNameInput = page.getByPlaceholder('Nazwisko');
        const emailInput = page.getByPlaceholder('twoj@email.pl');
        const calendarInput = page.locator('input.hasDatepicker');
        const dayFromCalendar = page.locator('a.ui-state-default').getByText(testData.calendar.targetDay, { exact: true });
        const submitBtn = page.locator('.ww_submit_button_content');
        const successMsg = page.locator('.ww_form_frame_info');
        const successWrapper = page.locator('.ww_form_frame_info_wrapper');

        await firstNameInput.fill(testData.user.firstName);
        await lastNameInput.fill(testData.user.lastName);
        await emailInput.fill(testData.user.emailValid);

        await calendarInput.click();
        await dayFromCalendar.click();
        await page.keyboard.press('Escape');
        await expect(page.locator('.ui-datepicker-calendar')).not.toBeVisible();

        const responsePromise = page.waitForResponse(response =>
            response.url().includes('/publishedWebsite/sendMailsFromForm') && response.status() === 200
        );

        await submitBtn.scrollIntoViewIfNeeded();
        await page.evaluate((el) => el!.scrollIntoView({ block: 'center' }), await submitBtn.elementHandle());
        await submitBtn.click({ force: true }); // alternaywnie - submitBtn.dispatchEvent('click');
        
        const response = await responsePromise;
        expect(response.status()).toBe(200);

        await expect(successWrapper).toBeVisible();
        await expect(successMsg).toContainText(testData.messages.success);

        await expect(firstNameInput).toHaveValue('');
        await expect(lastNameInput).toHaveValue('');
        await expect(emailInput).toHaveValue('');
        await expect(calendarInput).toHaveValue('');
    });

    test('Should show validation error and retain data', async ({ page }) => {
        const firstNameInput = page.getByPlaceholder('Imię');
        const lastNameInput = page.getByPlaceholder('Nazwisko');
        const emailInput = page.getByPlaceholder('twoj@email.pl');
        const calendarInput = page.locator('input.hasDatepicker');
        const dayFromCalendar = page.locator('a.ui-state-default').getByText(testData.calendar.targetDay, { exact: true });
        const submitBtn = page.locator('.ww_submit_button_content');
        const errorWrapper = page.locator('.ww_form_frame_info_wrapper');
        const errorMsg = page.locator('.ww_form_frame_info_error');

        await firstNameInput.fill(testData.user.firstName);
        await lastNameInput.fill(testData.user.lastName);
        await emailInput.fill(testData.user.emailInvalid);

        await calendarInput.click();
        await dayFromCalendar.click();
        await page.keyboard.press('Escape');
        await expect(page.locator('.ui-datepicker-calendar')).not.toBeVisible();

        await submitBtn.scrollIntoViewIfNeeded();
        await page.evaluate((el) => el!.scrollIntoView({ block: 'center' }), await submitBtn.elementHandle());
        await submitBtn.click({ force: true }); // alternaywnie - submitBtn.dispatchEvent('click');

        await expect(errorWrapper).toBeVisible();
        await expect(errorMsg).toContainText(testData.messages.error);

        await expect(firstNameInput).toHaveValue(testData.user.firstName);
        await expect(lastNameInput).toHaveValue(testData.user.lastName);
        await expect(emailInput).toHaveValue(testData.user.emailInvalid);
        await expect(calendarInput).toHaveValue(testData.calendar.fullDate);
    });
});