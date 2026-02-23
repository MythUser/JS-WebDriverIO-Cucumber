@registration

Feature: Registration journey

    As a customer
    I want to register to ecommerce portal
    So I can place an order online

    Background: Common steps
        Given customer is on ecommerce portal 'signup' page


    Scenario Outline: Customer registering to ecommerce portal
        When customer enters registration details "<name>"
        Then customer should be registered successfully
        And should be able to see 'home' page

        Examples:
            | name      |
            | jo smith  |
            | jo o'Neil |
            | jo        |


