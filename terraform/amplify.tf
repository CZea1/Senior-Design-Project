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
