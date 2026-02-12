locals {
  project_name        = "sdmay26-20"
  frontend_app_root   = "Frontend/AgDrone"
  frontend_build_dir  = "dist"
  amplify_branch_name = "main"
}

variable "frontend_env" {
  type      = map(string)
  default   = {}
  sensitive = true
}

variable "tags" {
  type    = map(string)
  default = {}
}

data "aws_iam_policy_document" "amplify_assume_role" {
  statement {
    effect  = "Allow"
    actions = ["sts:AssumeRole"]

    principals {
      type        = "Service"
      identifiers = ["amplify.amazonaws.com"]
    }
  }
}

//this is the actual user, with their defined permissions
resource "aws_iam_user" "aws_amplify" {
  name = "amplify-dev"
  permissions_boundary = "arn:aws:iam::aws:policy/AdministratorAccess-Amplify"
}

resource "aws_iam_role" "amplify_service_role" {
  name               = "${local.project_name}-amplify-service-role"
  assume_role_policy = data.aws_iam_policy_document.amplify_assume_role.json
  tags               = var.tags
}

resource "aws_iam_role_policy_attachment" "amplify_admin_attach" {
  role       = aws_iam_role.amplify_service_role.name
  policy_arn = "arn:aws:iam::aws:policy/AdministratorAccess-Amplify"
}

resource "aws_codecommit_repository" "frontend_mirror" {
  repository_name = "${local.project_name}-frontend"
  description     = "Mirror target for self-hosted GitLab -> CodeCommit so Amplify can deploy."
  tags            = var.tags
}

resource "aws_amplify_app" "frontend" {
  name                 = "${local.project_name}-frontend"
  repository           = aws_codecommit_repository.frontend_mirror.clone_url_http
  oauth_token          = "codecommit"
  iam_service_role_arn = aws_iam_role.amplify_service_role.arn

  custom_rule {
    source = "/<*>"
    target = "/index.html"
    status = "200"
  }

  build_spec = <<-YAML
    version: 1
    applications:
      - appRoot: ${local.frontend_app_root}
        frontend:
          phases:
            preBuild:
              commands:
                - node --version
                - npm --version
                - npm ci
            build:
              commands:
                - npm run build
          artifacts:
            baseDirectory: ${local.frontend_build_dir}
            files:
              - "**/*"
          cache:
            paths:
              - node_modules/**/*
  YAML

  environment_variables       = var.frontend_env
  enable_branch_auto_build    = true
  enable_auto_branch_creation = false

  tags = merge(var.tags, {
    Service = "frontend"
    Managed = "terraform"
    Repo    = "codecommit"
  })
}

resource "aws_amplify_branch" "main" {
  app_id      = aws_amplify_app.frontend.id
  branch_name = local.amplify_branch_name

  framework         = "React"
  stage             = "PRODUCTION"
  enable_auto_build = true
  tags              = var.tags
}

resource "aws_amplify_webhook" "main" {
  app_id      = aws_amplify_app.frontend.id
  branch_name = aws_amplify_branch.main.branch_name
  description = "Manual build trigger for ${local.project_name} frontend"
}

output "amplify_app_id" {
  value = aws_amplify_app.frontend.id
}

output "amplify_default_domain" {
  value = aws_amplify_app.frontend.default_domain
}

output "amplify_branch_url" {
  value = "https://${aws_amplify_branch.main.branch_name}.${aws_amplify_app.frontend.default_domain}"
}

output "amplify_webhook_url" {
  value     = aws_amplify_webhook.main.url
  sensitive = true
}

output "codecommit_frontend_clone_url_http" {
  value = aws_codecommit_repository.frontend_mirror.clone_url_http
}
