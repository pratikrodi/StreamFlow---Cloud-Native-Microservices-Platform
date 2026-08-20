resource "aws_ecr_repository" "services" {
  count                = length(var.services)
  name                 = "streamflow/${var.services[count.index]}"
  image_tag_mutability = "MUTABLE"

  image_scanning_configuration {
    scan_on_push = true
  }

  tags = {
    Name        = "streamflow-${var.services[count.index]}-ecr"
    Environment = var.environment
  }
}

resource "aws_ecr_lifecycle_policy" "services_policy" {
  count      = length(var.services)
  repository = aws_ecr_repository.services[count.index].name

  policy = jsonencode({
    rules = [
      {
        rulePriority = 1
        description  = "Keep last 10 images"
        selection = {
          tagStatus   = "any"
          countType   = "sinceImagePushed"
          countUnit   = "days"
          countNumber = 30
        }
        action = {
          type = "expire"
        }
      }
    ]
  })
}
