resource "aws_db_instance" "default" {
    db_name = "awsdatabase"
    allocated_storage = 20 // max free tier limit
    instance_class = "db.t3.micro" // free tier computing power
    engine = "postgres"

    username = "sdmay26-20"
    password = "secretpassword"
}