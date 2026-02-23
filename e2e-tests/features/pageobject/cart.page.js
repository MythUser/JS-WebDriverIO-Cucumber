import { $, $$ } from '@wdio/globals'

class CartPage {

    get cartTableHeaderProductElement() {
        return $('#cart-header-product');
    }

    get cartTableHeaderPriceELement() {
        return $('#cart-header-price');
    }

    get cartTableHeaderQUantityElement() {
        return $('#cart-header-quantity');
    }

    get cartTableHeaderTotalElement() {
        return $('#cart-header-description');
    }

    get cartTableHeaderActionElement() {
        return $('#cart-header-action')
    }

    get productRowsElement() {
        return $$('[id^="cart-row-"]');
    }

    get proceedToCheckoutButtonElement() {
        return $('[aria-label="Proceed to checkout"]')
    }

    async proceedToCheckout() {
        await this.proceedToCheckoutButtonElement.click();
    }

    get cartProductTableElement() {
        return $$('tbody > tr');
    }

    async getProductNamefromUI(index){
        const name = await $('`cart-product-${index}`').getText();
        return name;
    }

}

export default new CartPage();