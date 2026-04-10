/**
 * Cart Page Object - encapsulates cart page selectors and actions
 */
import BasePage from './BasePage.js';

class CartPage extends BasePage {
  constructor(page, baseUrl) {
    super(page, baseUrl);
    this.selectors = {
      cartContainer: '.cart-container',
      cartItems: '.cart-item',
      checkoutButton: 'button.cart-submit',
      loginToCheckoutButton: 'button.login',
      totalPrice: '.total',
    };
  }

  async goto() {
    await super.goto('/cart');
  }

  async getCartItemsCount() {
    const items = await this.page.$$(`${this.selectors.cartItems}:not(:first-child)`);
    return items.length;
  }

  async clickCheckout() {
    await this.page.click(this.selectors.checkoutButton);
  }

  async getTotalPriceText() {
    return this.page.textContent(this.selectors.totalPrice);
  }

  async isCheckoutButtonVisible() {
    return this.page.isVisible(this.selectors.checkoutButton);
  }

  async isLoginToCheckoutVisible() {
    return this.page.isVisible(this.selectors.loginToCheckoutButton);
  }

  async waitForCartToLoad() {
    await this.page.waitForSelector(this.selectors.cartContainer, { timeout: 10000 });
  }
}

export default CartPage;
