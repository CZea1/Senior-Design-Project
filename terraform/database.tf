resource "aws_db_instance" "awsdatabase" {
  identifier           = "awsdatabase"
  db_name              = "awsdatabase"
  allocated_storage    = 20 // max free storage
  storage_type         = "gp2" // free tier
  instance_class       = "db.t3.micro" // free tier
  engine               = "postgres"
  engine_version       = "15.4" // free tier
  username             = "awsdatabaseusername"
  password             = "secretpassword"
  publicly_accessible  = false
  skip_final_snapshot  = true
}
