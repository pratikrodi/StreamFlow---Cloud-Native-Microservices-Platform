variable "services" {
  type        = list(string)
  description = "List of microservice repository names"
}

variable "environment" {
  type = string
}
