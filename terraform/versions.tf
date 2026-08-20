terraform {
  required_version = ">= 1.5.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.40.0"
    }
  }

  # Production state backend template (AWS S3 + DynamoDB locking)
  # backend "s3" {
  #   bucket         = "streamflow-tf-state-bucket"
  #   key            = "platform/terraform.tfstate"
  #   region         = "us-east-1"
  #   dynamodb_table = "streamflow-tf-locks"
  # }
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Environment = var.environment
      Project     = "StreamFlow"
      ManagedBy   = "Terraform"
    }
  }
}
