import {$} from '@wdio/globals';
import {faker} from '@faker-js/faker';


class HomePage {

    get shopProductsTextElement(){
        return $('div > h1')
    }

    get featuredProductSectionELement(){
        return $('div[data-testid="featured-section"]')
    }






}

export default new HomePage()