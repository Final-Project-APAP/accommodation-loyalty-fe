# Build stage
FROM node:20 AS build-stage
WORKDIR /app
COPY package*.json ./

ARG VITE_API_URL

RUN npm config set registry https://registry.npmjs.org/ \
    && apt-get update \
    && apt-get install -y --no-install-recommends dnsutils \
    && ping -c 3 registry.npmjs.org || echo "DNS lookup failed, proceeding..."

ENV VITE_API_URL=$VITE_API_URL

RUN npm ci

COPY . .

# Pastikan variabel API tersimpan untuk build, sesuaikan dengan attr di env kalian
RUN echo "VITE_API_URL=$VITE_API_URL" > .env.production
    
RUN chmod -R +x /app/node_modules/.bin

RUN npm run build

# Production stage
FROM nginx:alpine AS production-stage

RUN rm -rf /usr/share/nginx/html/*
COPY --from=build-stage /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
HEALTHCHECK CMD wget -qO- http://localhost:80 || exit 1
CMD ["nginx", "-g", "daemon off;"]