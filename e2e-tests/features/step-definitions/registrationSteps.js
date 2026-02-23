import { Given, When, Then } from '@wdio/cucumber-framework';
import { browser } from '@wdio/globals'
import { faker } from '@faker-js/faker';
import loginPage from '../pageobject/login.page';
import registrationPage from '../pageobject/registration.page';
import homePage from '../pageobject/home.page';


Given('customer is on ecommerce portal {string} page', async (pageName) => {
    await loginPage.open('auth');

    await browser.getTitle();
    await expect(browser).toHaveUrl(expect.stringContaining("/auth"));

    if (pageName === 'signup') {
        await loginPage.signUpHere();
    }

});

When('customer enters registration details {string}', async (name) => {

    await registrationPage.registerACustomer(name);
    await expect(registrationPage.nameInputElement).toHaveAttribute('placeholder', 'Email');
})

Then('customer should be registered successfully', async () => {
    await expect(browser).toHaveUrl(expect.stringContaining("/home"));
    await expect(homePage.shopProductsTextElement).toHaveText('Shop Products');
    await expect(homePage.featuredProductSectionELement).toBeDisplayed();

})

Then('should be able to see {string} page', async (pageName) => {
    console.log("This is" + pageName)
})

Then('customer should see a failure in registration', async (pageName) => {
    await expect(browser).toHaveUrl(expect.stringContaining(pageName));
})




// Regex version of above step definitions
// Given(
//   /^customer is on ecommerce portal 'signup' page$/,
//   async () => {
//     console.log("This is GIVEN Statement");
//   }
// );

// When(
//   /^customer enters registration details$/,
//   async (dataTable) => {
//     console.log("This is WHEN Statement");
//     console.log(dataTable.hashes());
//   }
// );

// Then(
//   /^customer should be registered successfully$/,
//   async () => {
//     console.log("This is THEN Statement");
//   }
// );

// Then(
//   /^should be able to see home page$/,
//   async () => {
//     console.log("This is AND Statement");
//   }
// );

// Then(/^should be able to see (\w+) page$/, (pageName) => {
// console.log("This is " + pageName)
// })
