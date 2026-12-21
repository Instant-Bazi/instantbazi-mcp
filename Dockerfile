FROM node:22-alpine
WORKDIR /app
COPY . .
ENTRYPOINT ["node", "bin/instantbazi-mcp.js"]
