import {$, $$} from '@wdio/globals';    
import { faker } from '@faker-js/faker';

class PaymentPage{

    get cardInputElement(){
        return $('[placeholder="Card Number"]')
    }

    get expiryDateInputElement(){
        return $('[placeholder="Expiry Date (MM/YY)"]')
    }

    get cvvInputElement(){
        return $('[placeholder="CVV"]')
    }

    get payNowButtonElement(){
        return $('button=Pay Now')
    }

    get paymentSuccessfullMessageElement(){
        return $('=Payment Successful!')
    }

    get confirmationEmailMEssageElement(){
        return $('=A confirmation email has been sent to your inbox.')
    }

    get downloadInvoiceButtonElement(){
        return $('button=Download Invoice')
    }

    get orderIDTextElement(){
        return $('button=Download Invoice')
    }

    async submitPaymentDetails(){
        const expiryDate = await this.createExpiryDate();
        await this.cardInputElement.setValue(faker.finance.creditCardNumber().trim());
        await this.expiryDateInputElement.setValue(expiryDate);
        await this.cvvInputElement.setValue(faker.finance.creditCardCVV());
        await this.payNowButtonElement.click();
    }

    async createExpiryDate(){
        const futureDate = faker.date.future({years: 2});
        const month = (futureDate.getMonth()).toString().padStart(2, 0);
        const year = (futureDate.getFullYear()).toString().slice(-2);
        return `${month}/${year}`;
    }

}

export default new PaymentPage();