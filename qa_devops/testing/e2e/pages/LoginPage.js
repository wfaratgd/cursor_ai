/**
 * Login Page Object - encapsulates login page selectors and actions
 */
import BasePage from './BasePage.js';

class LoginPage extends BasePage {
  constructor(page, baseUrl) {
    super(page, baseUrl);
    this.selectors = {
      emailInput: 'input[type="email"]',
      passwordInput: 'input[type="password"]',
      submitButton: 'button:has-text("Submit")',
      googleLoginButton: 'button:has-text("Login with Google")',
      signUpLink: 'a[href*="register"]',
      messageText: '.text-danger',
    };
  }

  async goto() {
    await super.goto('/login');
  }

  async enterEmail(email) {
    await this.page.fill(this.selectors.emailInput, email);
  }

  async enterPassword(password) {
    await this.page.fill(this.selectors.passwordInput, password);
  }

  async clickSubmit() {
    await this.page.click(this.selectors.submitButton);
  }

  async login(email, password) {
    await this.enterEmail(email);
    await this.enterPassword(password);
    await this.clickSubmit();
  }

  async getMessageText() {
    return this.page.textContent(this.selectors.messageText);
  }

  async clickSignUpLink() {
    await this.page.click(this.selectors.signUpLink);
  }
}

export default LoginPage;
