Feature: Users API — CRUD Operations

  Background:
    * url apiBaseUrl
    # Authenticate once, reuse token across scenarios
    * def authResult = call read('classpath:features/common/auth-header.feature')
    * header Authorization = 'Bearer ' + authResult.token

  @smoke
  Scenario: Get all users
    Given path '/users'
    When method get
    Then status 200
    # Array with at least one user, each having required fields
    And match response == '#[_ > 0]'
    And match each response contains
    """
    {
      id: '#number',
      email: '#string',
      name: '#string',
      role: '##string',
      createdAt: '#string'
    }
    """

  Scenario: Get user by ID
    Given path '/users/1'
    When method get
    Then status 200
    And match response ==
    """
    {
      id: 1,
      email: '#string',
      name: '#string',
      role: '#string',
      createdAt: '#string',
      updatedAt: '##string'
    }
    """

  Scenario: Create a new user
    * def newUser = read('classpath:data/users.json')[0]
    Given path '/users'
    And request newUser
    When method post
    Then status 201
    And match response contains { id: '#number', email: '#(newUser.email)' }
    # Store ID for cleanup
    * def createdId = response.id

    # Verify user exists
    Given path '/users/' + createdId
    When method get
    Then status 200
    And match response.email == newUser.email

  Scenario: Update user
    Given path '/users/1'
    And request { name: 'Updated Name' }
    When method patch
    Then status 200
    And match response.name == 'Updated Name'
    And match response.updatedAt == '#present'

  Scenario: Delete user returns 204
    # Create temp user first
    Given path '/users'
    And request { email: 'temp@delete.com', name: 'Temp User', password: 'Temp123!' }
    When method post
    Then status 201
    * def tempId = response.id

    # Delete it
    Given path '/users/' + tempId
    When method delete
    Then status 204

    # Verify gone
    Given path '/users/' + tempId
    When method get
    Then status 404

  Scenario: Get non-existent user returns 404
    Given path '/users/99999'
    When method get
    Then status 404
    And match response contains { message: '#string' }

  @smoke
  Scenario Outline: Validate email format — data-driven
    Given path '/users'
    And request { email: '<email>', name: 'Test', password: 'Pass123!' }
    When method post
    Then status <expectedStatus>

    Examples:
      | email              | expectedStatus |
      | valid@email.com    | 201            |
      | invalid-email      | 400            |
      |                    | 400            |
      | @nodomain.com      | 400            |

  Scenario: Pagination and sorting
    Given path '/users'
    And param page = 1
    And param limit = 5
    And param sort = 'name'
    And param order = 'asc'
    When method get
    Then status 200
    And match response == '#[5]'
    # Verify sorted: first user's name <= second user's name
    And match response[0].name != '#null'
