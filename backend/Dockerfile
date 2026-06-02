FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies with legacy peer deps support
RUN npm install --legacy-peer-deps || npm install

# Copy application code
COPY . .

# Expose port
EXPOSE 5000

# Run the app
CMD ["npm", "start"]
