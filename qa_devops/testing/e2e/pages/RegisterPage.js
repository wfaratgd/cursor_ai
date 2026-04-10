/**
 * Register Page Object - encapsulates registration page selectors and actions
 */
import BasePage from './BasePage.js';

class RegisterPage extends BasePage {
  constructor(page, baseUrl) {
    super(page, baseUrl);
    this.selectors = {
      emailInput: 'input[type="email"]',
      passwordInput: '#formBasicPassword',
      firstnameInput: 'input[placeholder="Enter first name"]',
      lastnameInput: 'input[placeholder="Enter last name"]',
      repeatPasswordInput: '#formRepeatPassword',
      submitButton: 'button:has-text("Submit")',
      signInLink: 'a[href*="login"]',
      messageText: '.text-danger',
    };
  }

  async goto() {
    await super.goto('/register');
  }

  async enterEmail(email) {
    await this.page.fill(this.selectors.emailInput, email);
  }

  async enterFirstname(firstname) {
    await this.page.fill(this.selectors.firstnameInput, firstname);
  }

  async enterLastname(lastname) {
    await this.page.fill(this.selectors.lastnameInput, lastname);
  }

  async enterPassword(password) {
    await this.page.fill(this.selectors.passwordInput, password);
  }

  async enterRepeatPassword(password) {
    await this.page.fill(this.selectors.repeatPasswordInput, password);
  }

  async register(email, firstname, lastname, password) {
    await this.enterEmail(email);
    await this.enterFirstname(firstname);
    await this.enterLastname(lastname);
    await this.enterPassword(password);
    await this.enterRepeatPassword(password);
    await this.page.click(this.selectors.submitButton);
  }

  async clickSubmit() {
    await this.page.click(this.selectors.submitButton);
  }

  async getMessageText() {
    return this.page.textContent(this.selectors.messageText);
  }
}

export default RegisterPage;
