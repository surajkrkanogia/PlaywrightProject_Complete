Feature: Login to SauceDemo
  As a registered user
  I want to log into the SauceDemo store
  So that I can browse and purchase products

  Background:
    Given I am on the SauceDemo login page

  @smoke
  Scenario: Successful login with valid credentials
    When I log in with username "standard_user" and password "secret_sauce"
    Then I should be redirected to the inventory page
    And I should see the page title "Products"

  @negative
  Scenario: Login fails with invalid credentials
    When I log in with username "standard_user" and password "wrong_password"
    Then I should see an error message containing "Username and password do not match"

  @negative
  Scenario Outline: Login fails for locked out or blank users
    When I log in with username "<username>" and password "<password>"
    Then I should see an error message containing "<errorText>"

    Examples:
      | username      | password     | errorText                                    |
      | locked_out_user | secret_sauce | Sorry, this user has been locked out         |
      |               | secret_sauce | Username is required                         |
