Feature: Authentication API

  Background:
    * url apiBaseUrl

  @smoke
  Scenario: Successful login returns JWT token
    Given path '/auth/login'
    And request { email: '#(authUser)', password: '#(authPass)' }
    When method post
    Then status 200
    And match response == { token: '#string', expiresIn: '#number', user: '#object' }
    And match response.user contains { email: '#(authUser)', role: '#string' }

  Scenario: Invalid credentials return 401
    Given path '/auth/login'
    And request { email: 'wrong@user.com', password: 'badpassword' }
    When method post
    Then status 401
    And match response.message == 'Invalid credentials'

  Scenario: Missing fields return 400 with validation errors
    Given path '/auth/login'
    And request { email: '' }
    When method post
    Then status 400
    And match response.errors contains { field: 'email', message: '#string' }
    And match response.errors contains { field: 'password', message: '#string' }

  Scenario: Token refresh
    * def authResult = call read('classpath:features/common/auth-header.feature')
    Given path '/auth/refresh'
    And header Authorization = 'Bearer ' + authResult.token
    When method post
    Then status 200
    And match response contains { token: '#string' }
    # New token should differ from original
    And match response.token != authResult.token
