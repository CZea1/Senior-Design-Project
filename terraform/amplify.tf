variable "project_name" {
  description = "Base project name/prefix used across resources."
  type        = string
  default     = "sdmay26-20"
}

variable "amplify_repo_url" {
  description = "Git repository URL for Amplify to connect to (GitLab HTTPS clone URL)."
  type        = string
  default     = "https://git.ece.iastate.edu/sd/sdmay26-20.git"
}

variable "amplify_gitlab_token" {
  description = "GitLab Personal Access Token (PAT) for Amplify to read the repo."
  type        = string
  default     = "glpat-dSUXKRKDB1DUPLgtjUnM4m86MQp1OjNtbwk.01.0z00fdvb8"
}

variable "amplify_branch" {
  description = "Git branch Amplify should build/deploy."
  type        = string
  default     = "main"
}

variable "frontend_app_root" {
  description = "Monorepo path to the frontend app root (contains package.json)."
  type        = string
  default     = "Frontend/AgDrone"
}

variable "frontend_build_dir" {
  description = "Build output directory produced by the frontend build."
  type        = string
  default     = "dist"
}

variable "frontend_env" {
  description = "Environment variables injected into the Amplify build."
  type        = map(string)
  default     = {}
}

variable "tags" {
  description = "Common tags."
  type        = map(string)
  default     = {}
}

data "aws_iam_policy_document" "amplify_assume_role" {
  statement {
    effect = "Allow"
    actions = [
      "sts:AssumeRole",
    ]
    principals {
      type        = "Service"
      identifiers = ["amplify.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "amplify_service_role" {
  name               = "${var.project_name}-amplify-service-role"
  assume_role_policy = data.aws_iam_policy_document.amplify_assume_role.json
  tags               = var.tags
}

resource "aws_iam_role_policy_attachment" "amplify_admin_attach" {
  role       = aws_iam_role.amplify_service_role.name
  policy_arn = "arn:aws:iam::aws:policy/AdministratorAccess-Amplify"
}


resource "aws_amplify_app" "frontend" {
  name                 = "${var.project_name}-frontend"
  repository           = var.amplify_repo_url
  oauth_token          = var.amplify_gitlab_token
  iam_service_role_arn = aws_iam_role.amplify_service_role.arn

  # Vite SPA: rewrite all non-file routes to index.html
  custom_rule {
    source = "/<*>"
    target = "/index.html"
    status = "200"
  }

  # Build spec geared for your layout:
  # - appRoot points at Frontend/AgDrone
  # - uses npm ci + npm run build
  # - artifacts from dist/
  build_spec = <<-YAML
    version: 1
    applications:
      - appRoot: ${var.frontend_app_root}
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
            baseDirectory: ${var.frontend_build_dir}
            files:
              - "**/*"
          cache:
            paths:
              - node_modules/**/*
  YAML

  # Your app will often need these (API base URL, Cognito IDs, etc.).
  # Put them in TF_VAR_frontend_env in GitLab CI/CD variables.
  environment_variables = var.frontend_env

  # Nice defaults
  enable_branch_auto_build = true
  enable_auto_branch_creation = false

  tags = merge(var.tags, {
    "Service" = "frontend"
    "Managed" = "terraform"
  })
}

resource "aws_amplify_branch" "main" {
  app_id      = aws_amplify_app.frontend.id
  branch_name = var.amplify_branch

  framework = "React"
  stage     = "PRODUCTION"

  enable_auto_build = true

  # If you want a custom subdomain prefix per branch:
  # (Amplify will still provide its default amplifyapp.com URL)
  # display_name = "production"

  tags = var.tags
}

output "amplify_app_id" {
  value = aws_amplify_app.frontend.id
}

output "amplify_default_domain" {
  value = aws_amplify_app.frontend.default_domain
}

output "amplify_branch_web_url" {
  value = "https://${aws_amplify_branch.main.branch_name}.${aws_amplify_app.frontend.default_domain}"
}
