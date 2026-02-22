import {$} from '@wdio/globals';

class LoginPage {

    get emailInputElement(){
        return $('//input[@data-testid="input-email"]')
    }

    get passwordInputElement(){
        return $('//input[@data-testid="input-password"]')
    }

    get loginButtonElement(){
        return $('//button[@type="submit"]')
    }

    get signUpLinkElement(){
        return $('.text-blue-600');
    }

    async open(page){
        return browser.url(`/${page}`);
    }

    async signUpHere(){
        await this.signUpLinkElement.click();
    }


    async login(userName, password){
        await this.emailInputElement.setValue(userName);
        await this.passwordInputElement.setValue(password);
        await this.loginButtonElement.click();
    }

}

export default new LoginPage();