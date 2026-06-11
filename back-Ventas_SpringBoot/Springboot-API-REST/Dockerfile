# === FASE 1: Compilación (Build) ===
FROM maven:3.8.5-openjdk-17 AS build
WORKDIR /app

# Copiar el archivo de configuración de Maven y descargar dependencias en caché
COPY pom.xml .
RUN mvn dependency:go-offline

# Copiar el código fuente y compilar el archivo .jar omitiendo los tests para apurar
COPY src ./src
RUN mvn clean package -DskipTests

# === FASE 2: Ejecución (Run) ===
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

# Copiar el archivo .jar generado en la fase anterior
COPY --from=build /app/target/*.jar app.jar

# Aplicar Principio de Mínimo Privilegio en Java (Usuario sin root)
RUN addgroup -S spring && adduser -S spring -G spring
USER spring:spring

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
