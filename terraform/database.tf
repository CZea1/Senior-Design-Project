resource "aws_db_instance" "awsdatabase" {
  identifier           = "awsdatabase"
  db_name              = "awsdatabase"
  allocated_storage    = 20
  storage_type         = "gp2"
  instance_class       = "db.t3.micro"
  engine               = "postgres"
  engine_version       = "15.4"
  username             = "awsdatabaseusername"
  password             = "secretpassword"
  publicly_accessible  = false
  skip_final_snapshot  = true
}
