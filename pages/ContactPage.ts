import { Page, Locator } from '@playwright/test';

export class ContactPage {
    readonly page: Page;
    readonly firstNameInput: Locator;
    readonly lastNameInput: Locator;
    readonly emailInput: Locator;
    readonly calendarInput: Locator;
    readonly calendar: Locator;
    readonly submitBtn: Locator;
    readonly successWrapper: Locator;
    readonly successMsg: Locator;
    readonly errorWrapper: Locator;
    readonly errorMsg: Locator;
    readonly acceptCookieBtn: Locator;
    readonly linkToForm: Locator;

    constructor(page: Page) {
        this.page = page;
        this.linkToForm = page.locator('a.link-to-page', { hasText: 'tutaj' });
        this.firstNameInput = page.getByPlaceholder('Imię');
        this.lastNameInput = page.getByPlaceholder('Nazwisko');
        this.emailInput = page.getByPlaceholder('twoj@email.pl');
        this.calendarInput = page.locator('input.hasDatepicker');
        this.calendar = page.locator('.ui-datepicker-calendar');
        this.submitBtn = page.locator('.ww_submit_button_content');
        this.successWrapper = page.locator('.ww_form_frame_info_wrapper');
        this.successMsg = page.locator('.ww_form_frame_info');
        this.errorWrapper = page.locator('.ww_form_frame_info_wrapper');
        this.errorMsg = page.locator('.ww_form_frame_info_error');
        this.acceptCookieBtn = page.getByRole('button', { name: 'Zezwól na wszystkie' });
    }

    async goto() {
        await this.page.goto('/', { waitUntil: 'networkidle' });
    }

    async fillContactForm(firstName: string, lastName: string, email: string, day: string) {
        await this.firstNameInput.fill(firstName);
        await this.lastNameInput.fill(lastName);
        await this.emailInput.fill(email);

        await this.calendarInput.click();
        await this.getDayFromCalendar(day).click();
        await this.page.keyboard.press('Escape');
    }

    async submitForm() {
        await this.submitBtn.scrollIntoViewIfNeeded();
        await this.submitBtn.dispatchEvent('click');
    }

    getDayFromCalendar(day: string): Locator {
        return this.page.locator('a.ui-state-default').getByText(day, { exact: true });
    }

    async triggerUserInteraction() {
        await this.page.click('body');
    }

    async handleCookies(): Promise<void> {
        try {
            await this.triggerUserInteraction();
            await this.acceptCookieBtn.click({ timeout: 5000 });
            console.log('✅ Modal cookies obsłużony.');
        } catch (e) {
            console.log('⚠️ Modal cookies nie pojawił się - kontynuuję test.');
        }
    }

    async navigateToForm(): Promise<void> {
        try {
            await this.linkToForm.click({ timeout: 5000 });
            console.log('✅ Link znaleziony i kliknięty.');
        } catch (e) {
            console.log('⚠️ Link "tutaj" nie pojawił się - kontynuuję test.');
        }
    }

    waitForResponse(): Promise<any> {
        return this.page.waitForResponse(response =>
            response.url().includes('/publishedWebsite/sendMailsFromForm')
        );
    }
}