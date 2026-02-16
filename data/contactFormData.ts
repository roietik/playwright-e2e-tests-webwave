function getDynamicDate(dayValue: number): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(dayValue).padStart(2, '0');
    return `${month}/${day}/${year}`;
}

export const testData = {
    user: {
        firstName: 'Jan',
        lastName: 'Kowalski',
        emailValid: 'jan.kowalski@test.pl',
        emailInvalid: 'test-nie-mail',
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