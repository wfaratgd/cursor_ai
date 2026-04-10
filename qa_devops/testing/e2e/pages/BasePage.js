/**
 * Base Page Object - common methods for all page objects
 */
class BasePage {
  constructor(page, baseUrl = 'http://localhost:3001') {
    this.page = page;
    this.baseUrl = baseUrl;
  }

  async goto(path = '/') {
    await this.page.goto(`${this.baseUrl}${path}`);
  }

  async getTitle() {
    return this.page.title();
  }

  async waitForNavigation(options = {}) {
    return this.page.waitForNavigation(options);
  }

  getPage() {
    return this.page;
  }
}

export default BasePage;
