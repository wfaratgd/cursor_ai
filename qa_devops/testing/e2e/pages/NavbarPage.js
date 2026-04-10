/**
 * Navbar Page Object - encapsulates global navigation
 */
import BasePage from './BasePage.js';

class NavbarPage extends BasePage {
  constructor(page, baseUrl) {
    super(page, baseUrl);
    this.selectors = {
      brand: '.navbar-brand',
      itemsLink: 'a[href="/items"]',
      cartLink: 'a[href="/cart"]',
      goBackButton: 'button:has-text("Go back")',
      userMenu: '.navbar-nav',
    };
  }

  async clickItems() {
    await this.page.click(this.selectors.itemsLink);
  }

  async clickCart() {
    await this.page.click(this.selectors.cartLink);
  }

  async getBrandText() {
    return this.page.textContent(this.selectors.brand);
  }
}

export default NavbarPage;
