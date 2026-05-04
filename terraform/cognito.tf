// User Pool used to store users (like a database)
// Documentation: registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/cognito_user_pool
resource "aws_cognito_user_pool" "users" {
  name = "users"
  auto_verified_attributes = [
    "email",
  ]

  user_attribute_update_settings {
    attributes_require_verification_before_update = [
      "email",
    ]
  }
}

// App client that our software can use to interface with the user pool
// Documentation: registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/cognito_user_pool_client
resource "aws_cognito_user_pool_client" "client" {
  name         = "app_client"
  user_pool_id = aws_cognito_user_pool.users.id

  explicit_auth_flows = [
    "ALLOW_USER_PASSWORD_AUTH",
    "ALLOW_REFRESH_TOKEN_AUTH",
    "ALLOW_USER_SRP_AUTH"
  ]
}

resource "aws_cognito_identity_pool" "identity_pool" {
  identity_pool_name               = "identities"
  allow_unauthenticated_identities = false

  cognito_identity_providers {
    provider_name = aws_cognito_user_pool.users.endpoint
    client_id     = aws_cognito_user_pool_client.client.id
  }
}

// Sets up an AI service service account
// Needed to authenticate the AI service with its own scope
// (so users can't access its stuff) and so we don't have to
// do username/password for it

resource "aws_cognito_resource_server" "resource" {
  identifier = "ai-service"
  name       = "AI Service"

  user_pool_id = aws_cognito_user_pool.users.id

  scope {
    scope_name        = "work"
    scope_description = "Access AI service endpoints"
  }
}

resource "aws_cognito_user_pool_client" "ai_service_client" {
  name         = "ai_service_client"
  user_pool_id = aws_cognito_user_pool.users.id

  allowed_oauth_flows = ["client_credentials"]

  explicit_auth_flows = [
    "ALLOW_REFRESH_TOKEN_AUTH"
  ]

  allowed_oauth_scopes = [
    for scope in aws_cognito_resource_server.resource.scope :
    "${aws_cognito_resource_server.resource.identifier}/${scope.scope_name}"
  ]

  generate_secret = true
}
