Feature: Practice Test Automation login
  As a user of the practice login page
  I want to authenticate and log out safely
  So that valid and invalid login behavior is covered

  @smoke @critical
  Scenario: Valid user logs in and logs out
    Given I am on the Practice Test Automation login page
    When I log in with the valid practice credentials
    Then I should see the successful login page
    When I log out
    Then I should be returned to the practice login page

  @regression
  Scenario: Invalid username is rejected
    Given I am on the Practice Test Automation login page
    When I log in with username "invalid-user" and password "Password123"
    Then I should see the invalid username error

  @regression
  Scenario: Invalid password is rejected
    Given I am on the Practice Test Automation login page
    When I log in with username "student" and password "invalid-password"
    Then I should see the invalid password error

  @regression
  Scenario: Blank credentials are rejected
    Given I am on the Practice Test Automation login page
    When I log in with username "" and password ""
    Then I should see the invalid username error