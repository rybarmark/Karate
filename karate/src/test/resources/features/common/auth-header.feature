@ignore
Feature: Reusable Authentication

  # This feature is called from other features to get a valid auth token.
  # Usage:  * def authResult = call read('classpath:features/common/auth-header.feature')
  #         * def token = authResult.token

  Scenario: Get auth token
    Given url apiBaseUrl + '/auth/login'
    And request { email: '#(authUser)', password: '#(authPass)' }
    When method post
    Then status 200
    And match response contains { token: '#string' }
    * def token = response.token
