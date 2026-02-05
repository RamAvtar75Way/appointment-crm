FROM node:20-alpine

WORKDIR /app

# Copy shared-types and build it
COPY shared-types ./shared-types
WORKDIR /app/shared-types
RUN npm install && npm run build

# Setup Client
WORKDIR /app/client
COPY client/package*.json ./
RUN npm install

COPY client ./

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host"]
