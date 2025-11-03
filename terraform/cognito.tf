resource "aws_cognito_user_pool" "users" {
  name = "users"
  region = "us-east-2"
}