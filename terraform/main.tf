terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
    }
  }
  backend "http" {}
}

# Configure the AWS Provider
provider "aws" {
  region = "us-east-2"
}