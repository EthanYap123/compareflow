# Build context is the repo root, so tests can read testdata/quotes:
#   docker build -f api/Dockerfile --target test .       run the tests
#   docker build -f api/Dockerfile -t compareflow-api .  build the runtime image
#
# OCR runs the tesseract command-line program, so each image only needs the
# tesseract-ocr package from Ubuntu (see docs/design/spike-week4.md).

# ---- base: JDK, Maven and Tesseract, used to build and test ----
FROM maven:3.9-eclipse-temurin-25 AS base
RUN apt-get update \
 && apt-get install -y --no-install-recommends tesseract-ocr tesseract-ocr-eng \
 && rm -rf /var/lib/apt/lists/*
WORKDIR /workspace/api
COPY api/pom.xml .
RUN mvn -q -B dependency:go-offline
COPY api/src ./src

# ---- test: runs every test, including the OCR measurement ----
FROM base AS test
COPY testdata /workspace/testdata
RUN mvn -B verify -Dtestdata.dir=/workspace/testdata/quotes \
 && cat target/ocr-report.md

# ---- build: package without tests (tests run in the stage above) ----
FROM base AS build
RUN mvn -q -B package -DskipTests

# ---- runtime: JRE and Tesseract only ----
FROM eclipse-temurin:25-jre AS runtime
RUN apt-get update \
 && apt-get install -y --no-install-recommends tesseract-ocr tesseract-ocr-eng \
 && rm -rf /var/lib/apt/lists/* \
 && useradd --system --uid 10001 app
COPY --from=build /workspace/api/target/compareflow-api-*.jar /app/app.jar
USER app
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=60", "-jar", "/app/app.jar"]
