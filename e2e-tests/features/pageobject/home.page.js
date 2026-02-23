import { $ } from '@wdio/globals';



class HomePage {

    get shopProductsTextElement() {
        return $('div > h1')
    }

    get featuredProductSectionELement() {
        return $('div[data-testid="featured-section"]')
    }

    async addToCartByName(itemName) {
        for (const item of itemName) {
            let productElem = $(`[aria-label="Add ${item} to cart"]`);
             await productElem.click();
        }

    }






}

export default new HomePage()