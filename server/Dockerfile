FROM node:20

WORKDIR /app

# Copy shared-types and build it
COPY shared-types ./shared-types
WORKDIR /app/shared-types
RUN npm install && npm run build

# Setup Server
WORKDIR /app/server
COPY server/package*.json ./
RUN npm install

COPY server ./

# Re-link shared-types if necessary or rely on npm install referencing parent
# Since we are in /app/server and package.json says "file:../shared-types"
# and we have /app/shared-types, it should work.

CMD ["npm", "run", "dev"]
