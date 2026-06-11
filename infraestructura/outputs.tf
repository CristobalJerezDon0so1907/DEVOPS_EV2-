output "ip_publica_web" {
  value       = aws_eip.eip_web.public_ip
  description = "Usa esta IP en tu navegador para abrir el Frontend"
}

output "ip_privada_app" {
  value       = aws_instance.ec2_app.private_ip
  description = "Usa esta IP interna para conectar el Backend"
}

output "ip_privada_datos" {
  value       = aws_instance.ec2_datos.private_ip
  description = "IP interna de la base de datos"
}