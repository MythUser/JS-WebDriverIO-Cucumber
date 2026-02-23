import { Given, When, Then } from '@wdio/cucumber-framework';
import { browser, expect } from '@wdio/globals'
import loginPage from '../pageobject/login.page';
import homePage from '../pageobject/home.page';
import navigationPage from '../pageobject/navigation.page';
import cartPage from '../pageobject/cart.page';
import addressPage from '../pageobject/address.page';   
import paymentPage from '../pageobject/payment.page';
import {setValue, getValue} from '@wdio/shared-store-service';

When('login with valid credentials', async () => {
    await loginPage.login();
})

When('add items to the basket', async (dataTable) => {
    let items = dataTable.raw().flat();
    await homePage.addToCartByName(items);

})

When('submit the address and payment details', async() => {
    await navigationPage.navigateTo("My Basket");

    let productList = await getValue('products');

    const tRows = cartPage.cartProductTableElement;
    for(let i = 0; i < tRows.length; i++){
        const productName = await cartPage.getProductNamefromUI();
        expect(productList).toContain(productName);
    }

    await cartPage.proceedToCheckout();
    await addressPage.makePayment();
    await paymentPage.submitPaymentDetails();;
})

Then('order is placed successfully', async () => {
    await expect(paymentPage.paymentSuccessfullMessageElement).toHaveText('Payment Successful!')
    await expect(paymentPage.downloadInvoiceButtonElement).toBeDisplayed();
    await expect(paymentPage.confirmationEmailMEssageElement).toHaveText('A confirmation email has been sent to your inbox.')
    
})

When('selects view Orders', async () => {

})

Then('order history should appear', async () => {

})