@regression

Feature: End 2 End tests for the ecommerce application

    As a customer
    I want to select and checkout products
    So that I can get it delivered

    @smoke @wip
    Scenario: Buy products
        Given customer is on ecommerce portal 'login' page
        And login with valid credentials
        When add items to the basket
            | Red Trouser        |
            | Bluetooth Speaker |
            | Notebook           |
        And submit the address and payment details
        Then order is placed successfully


    Scenario: View Order History
        Given customer is on ecommerce portal 'login' page
        And login with valid credentials
        When selects view Orders
        Then order history should appear