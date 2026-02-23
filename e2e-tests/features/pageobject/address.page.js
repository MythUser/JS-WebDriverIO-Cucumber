import{$, $$} from "@wdio/globals";
import { faker } from '@faker-js/faker';

class AddressPage{

    get streetInputElement(){
        return $('[name="street"]');
    }

    get cityInputElement(){
        return $('[name="city"]');
    }

    get stateInputElement(){
        return $('[name="state"]');
    }

    get zipcodeInputElement(){
        return $('[name="zip"]');
    }

    get saveAddressButtonElement(){
        return $('button=Save Address');
    }

    get cancelButtonElement(){
        return $('button=Cancel');
    }

    get makePaymentButtonElement(){
        return $('[aria-label="Proceed to payment"]');
    }

    async addNewAddress(){

        await this.streetInputElement.setValue(faker.location.streetAddress());
        await this.cityInputElement.setValue(faker.location.city());
        await this.stateInputElement.setValue(faker.location.state());
        await this.zipcodeInputElement.setValue(faker.location.zipCode());
        }

    async makePayment(){
        await this.makePaymentButtonElement.click();
    }

}

export default new AddressPage();