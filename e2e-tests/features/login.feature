
Feature: Login journey tests

    As a customer
    I want to login
    SO that I can shop and get items delivered

    @smoke
    Scenario: Login with valid credentiatls
        Given customer login with valid credentials
            | username       | password    |
            | test1@test.com | password123 |
        When customer submit the credentials
        Then should be able to see 'home' page

    Scenario: Login with invalid credentiatls
        Given customer login with valid credentials
            | username       | password    |
            | test1@test.com | password123 |
        When customer submit the credentials
        Then login error should be displayed