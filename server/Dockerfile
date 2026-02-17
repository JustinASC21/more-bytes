FROM node:18-alpine

# Create app directory
WORKDIR /usr/src/app

# Install app dependencies
# A wildcard is used to ensure both package.json AND package-lock.json are copied.
COPY package*.json ./

RUN npm install --production

# Bundle app source
COPY . .

# Default port the app will listen on
ENV PORT=3000

EXPOSE 3000

# Start the server
CMD ["node", "index.js"]

