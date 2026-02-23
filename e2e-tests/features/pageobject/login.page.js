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


    async login(){
        await this.emailInputElement.setValue(process.env.USER_NAME);
        await this.passwordInputElement.setValue(process.env.USER_PASSWORD);
        await this.loginButtonElement.click();
    }

}

export default new LoginPage();