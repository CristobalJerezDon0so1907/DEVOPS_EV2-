terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
    tls = {
      source  = "hashicorp/tls"
      version = "~> 4.0"
    }
    local = {
      source  = "hashicorp/local"
      version = "~> 2.0"
    }
  }
}

# =====================================================================
# CONFIGURACIÓN DEL PROVEEDOR (EXTRACCIÓN SEGURA DE CREDENCIALES)
# =====================================================================
provider "aws" {
  region = "us-east-1"
}

# =====================================================================
# 1. GENERACIÓN AUTOMÁTICA DE CLAVES SSH (.PEM)
# =====================================================================
resource "tls_private_key" "clave_ssh" {
  algorithm = "RSA"
  rsa_bits  = 4096
}

resource "aws_key_pair" "key_pair" {
  key_name   = "clave-proyecto-academy"
  public_key = tls_private_key.clave_ssh.public_key_openssh
}

resource "local_file" "guardar_clave" {
  content         = tls_private_key.clave_ssh.private_key_pem
  filename        = "${path.module}/clave-academia.pem"
  file_permission = "0400"
}

# =====================================================================
# 2. CONFIGURACIÓN DE RED (VPC, SUBREDES Y GATEWAYS)
# =====================================================================
resource "aws_vpc" "vpc_principal" {
  cidr_block           = "10.0.0.0/16"
  enable_dns_hostnames = true
  enable_dns_support   = true
  tags                 = { Name = "vpc-proyecto" }
}

resource "aws_internet_gateway" "igw" {
  vpc_id = aws_vpc.vpc_principal.id
  tags   = { Name = "igw-proyecto" }
}

resource "aws_subnet" "subred_web" {
  vpc_id            = aws_vpc.vpc_principal.id
  cidr_block        = "10.0.1.0/24"
  availability_zone = "us-east-1a"
  tags              = { Name = "subred-web-publica" }
}

resource "aws_subnet" "subred_app" {
  vpc_id            = aws_vpc.vpc_principal.id
  cidr_block        = "10.0.2.0/24"
  availability_zone = "us-east-1a"
  tags              = { Name = "subred-app-privada" }
}

resource "aws_subnet" "subred_datos" {
  vpc_id            = aws_vpc.vpc_principal.id
  cidr_block        = "10.0.3.0/24"
  availability_zone = "us-east-1a"
  tags              = { Name = "subred-datos-privada" }
}

resource "aws_eip" "eip_nat" {
  domain     = "vpc"
  depends_on = [aws_internet_gateway.igw]
}

resource "aws_nat_gateway" "nat_gw" {
  allocation_id = aws_eip.eip_nat.id
  subnet_id     = aws_subnet.subred_web.id
  tags          = { Name = "nat-gateway" }
}

# =====================================================================
# 3. TABLAS DE RUTEO
# =====================================================================
resource "aws_route_table" "rt_publica" {
  vpc_id = aws_vpc.vpc_principal.id
  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.igw.id
  }
  tags = { Name = "rt-publica" }
}

resource "aws_route_table_association" "assoc_web" {
  subnet_id      = aws_subnet.subred_web.id
  route_table_id = aws_route_table.rt_publica.id
}

resource "aws_route_table" "rt_privada" {
  vpc_id = aws_vpc.vpc_principal.id
  route {
    cidr_block     = "0.0.0.0/0"
    nat_gateway_id = aws_nat_gateway.nat_gw.id
  }
  tags = { Name = "rt-privada" }
}

resource "aws_route_table_association" "assoc_app" {
  subnet_id      = aws_subnet.subred_app.id
  route_table_id = aws_route_table.rt_privada.id
}

resource "aws_route_table_association" "assoc_datos" {
  subnet_id      = aws_subnet.subred_datos.id
  route_table_id = aws_route_table.rt_privada.id
}

# =====================================================================
# 4. GRUPOS DE SEGURIDAD (SECURITY GROUPS)
# =====================================================================
resource "aws_security_group" "sg_web" {
  name        = "sg_capa_web"
  description = "Accesos para el Frontend"
  vpc_id      = aws_vpc.vpc_principal.id

  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_security_group" "sg_app" {
  name        = "sg_capa_app"
  description = "Accesos para la API REST"
  vpc_id      = aws_vpc.vpc_principal.id

  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["10.0.0.0/16"]
  }

  ingress {
    from_port   = 8081
    to_port     = 8082
    protocol    = "tcp"
    cidr_blocks = ["10.0.0.0/16"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_security_group" "sg_datos" {
  name        = "sg_capa_datos"
  description = "Accesos para MySQL"
  vpc_id      = aws_vpc.vpc_principal.id

  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["10.0.0.0/16"]
  }

  ingress {
    from_port   = 3306
    to_port     = 3306
    protocol    = "tcp"
    cidr_blocks = ["10.0.0.0/16"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

# IP Publica Elastica para la Instancia Web
resource "aws_eip" "eip_web" {
  domain = "vpc"
}

resource "aws_eip_association" "eip_assoc" {
  instance_id   = aws_instance.ec2_web.id
  allocation_id = aws_eip.eip_web.id
}

# =====================================================================
# 5. INSTANCIAS VIRTUALES CON INSTALACIÓN AUTOMÁTICA DE DOCKER + AWS CLI
# =====================================================================
resource "aws_instance" "ec2_web" {
  ami                    = "ami-00e801948462f718a" # Amazon Linux 2023
  instance_type          = "t3.micro"
  subnet_id              = aws_subnet.subred_web.id
  vpc_security_group_ids = [aws_security_group.sg_web.id]
  key_name               = aws_key_pair.key_pair.key_name
  tags                   = { Name = "ec2-web" }

  user_data = <<-EOF
              #!/bin/bash
              yum update -y
              yum install docker git unzip -y
              curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
              unzip awscliv2.zip
              ./aws/install
              systemctl enable docker
              systemctl start docker
              usermod -aG docker ec2-user
              EOF
}

resource "aws_instance" "ec2_app" {
  ami                    = "ami-00e801948462f718a"
  instance_type          = "t3.micro"
  subnet_id              = aws_subnet.subred_app.id
  vpc_security_group_ids = [aws_security_group.sg_app.id]
  key_name               = aws_key_pair.key_pair.key_name
  tags                   = { Name = "ec2-app" }

  user_data = <<-EOF
              #!/bin/bash
              yum update -y
              yum install docker git unzip -y
              curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
              unzip awscliv2.zip
              ./aws/install
              systemctl enable docker
              systemctl start docker
              usermod -aG docker ec2-user
              EOF
}

resource "aws_instance" "ec2_datos" {
  ami                    = "ami-00e801948462f718a"
  instance_type          = "t3.micro"
  subnet_id              = aws_subnet.subred_datos.id
  vpc_security_group_ids = [aws_security_group.sg_datos.id]
  key_name               = aws_key_pair.key_pair.key_name
  tags                   = { Name = "ec2-datos" }

  user_data = <<-EOF
              #!/bin/bash
              yum update -y
              yum install docker git unzip -y
              curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
              unzip awscliv2.zip
              ./aws/install
              systemctl enable docker
              systemctl start docker
              usermod -aG docker ec2-user
              EOF
}