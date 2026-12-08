# Build stage
FROM golang:1.23-alpine AS build
ARG VERSION=dev
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -ldflags "-X main.version=${VERSION}" -o /out/orders ./cmd/orders

# Runtime stage
FROM gcr.io/distroless/static:nonroot
COPY --from=build /out/orders /orders
ENV PORT=8080
EXPOSE 8080
USER nonroot:nonroot
ENTRYPOINT ["/orders", "serve"]
