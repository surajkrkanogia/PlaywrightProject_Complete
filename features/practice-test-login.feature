Feature: Practice Test Automation login
  As a user of the practice login page
  I want to authenticate and log out safely
  So that valid and invalid login behavior is covered

  Background:
    Given I am on the Practice Test Automation login page

  @smoke @critical
  Scenario: Valid user logs in and logs out
    When I log in with the valid practice credentials
    Then I should see the successful login page
    When I log out
    Then I should be returned to the practice login page

  @regression
  Scenario: Invalid username is rejected
    When I log in with username "invalid-user" and password "Password123"
    Then I should see the invalid username error

  @regression
  Scenario: Invalid password is rejected
    When I log in with username "student" and password "invalid-password"
    Then I should see the invalid password error

  @regression
  Scenario: Blank credentials are rejected
    When I log in with username "" and password ""
    Then I should see the invalid username error

  @regression
  Scenario Outline: I am able to navigate the clicked pages
    When I click on the <tab> tab
    Then I should be able to view the <tab> page
    Examples:
      | tab     |
      | Practice |
      | Courses |
      | AI Workshop |
      | Blog |
      | Contact |
