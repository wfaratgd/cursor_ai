/**
 * Items Page Object - encapsulates items/catalog page selectors and actions
 */
import BasePage from './BasePage.js';

class ItemsPage extends BasePage {
  constructor(page, baseUrl) {
    super(page, baseUrl);
    this.selectors = {
      itemsList: '.items-list',
      itemLinks: 'a[href*="/items/"]',
      itemsNavLink: 'a[href="/items"]',
      cartNavLink: 'a[href="/cart"]',
      addToCartButtons: 'button',
    };
  }

  async goto() {
    await super.goto('/items');
  }

  async getItemsCount() {
    const items = await this.page.$$(this.selectors.itemLinks);
    return items.length;
  }

  async clickFirstItem() {
    await this.page.click(`${this.selectors.itemLinks}:first-child`);
  }

  async clickItemsNav() {
    await this.page.click(this.selectors.itemsNavLink);
  }

  async clickCartNav() {
    await this.page.click(this.selectors.cartNavLink);
  }

  async waitForItemsToLoad() {
    await this.page.waitForSelector(this.selectors.itemsList, { timeout: 10000 });
  }

  async addFirstItemToCart() {
    await this.waitForItemsToLoad();
    await this.page.getByRole('button', { name: 'ok' }).first().click();
  }
}

export default ItemsPage;
