output "repository_urls" {
  value = { for idx, name in var.services : name => aws_ecr_repository.services[idx].repository_url }
}
