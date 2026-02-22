import {$} from '@wdio/globals';
import { faker } from '@faker-js/faker';


class RegistrationPage {

    get nameInputElement(){
        return $('//input[@data-testid="input-name"]')
    }

    get emailInputElement(){
        return $('//input[@data-testid="input-email"]')
    }

    get passwordInputElement(){
        return $('//input[@data-testid="input-password"]')
    }

    get signUpButtonElement(){
        return $('//button[@type="submit"]')
    }


    async registerACustomer(name){
        await this.nameInputElement.setValue(name);
        await this.emailInputElement.setValue(faker.internet.email())
        await this.passwordInputElement.setValue(faker.internet.password())
        await this.signUpButtonElement.click();
    }



}

export default new RegistrationPage();