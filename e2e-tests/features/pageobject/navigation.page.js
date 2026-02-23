
import { $, browser } from "@wdio/globals";

class NavigationPage {

    get homeLinkElement() {
        return $('#link-home');
    }

    get productLinkElement() {
        return $('#link-products');
    }

    get myOrdersLinkElement() {
        return $('#link-orders');
    }

    get myBasketButtonElement() {
        return $('[title="Go to cart"]')
    }

    get userProfileElement() {
        return $('div > a > svg')
    }

    get logoutButtonElement() {
        return $('[data-testid="logout-button"]')
    }

    async navigateTo(pageName) {
        switch (pageName) {
            case 'home':
                await this.homeLinkElement.click();
                break;
            case 'product':
                await this.productLinkElement.click();
                break;
            case 'My Orders':
                await this.myOrdersLinkElement.click();
                break;
            case 'My Basket':
                await this.myBasketButtonElement.click();
                break;
            case 'User Profile':
                await this.userProfileElement.click();
                break;
            case 'Logout':
                await this.logoutButtonElement.click();
                break;

        }
    }

}

export default new NavigationPage();