# ---- Stage 1: build the jar with Maven (Java 21) ----
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /build
COPY pom.xml .
RUN mvn -q -B dependency:go-offline
COPY src ./src
RUN mvn -q -B package -DskipTests

# ---- Stage 2: small runtime image (only the JRE) ----
FROM eclipse-temurin:21-jre
WORKDIR /app
RUN useradd --system --create-home gradfork && mkdir -p /app/uploads && chown -R gradfork /app
COPY --from=build /build/target/*.jar app.jar
USER gradfork
ENV UPLOAD_DIR=/app/uploads
VOLUME /app/uploads
EXPOSE 8080
# All secrets (DB_PASSWORD, JWT_SECRET, OPENROUTER_API_KEY ...) are passed as environment variables when the container starts.
ENTRYPOINT ["java", "-jar", "app.jar"]
