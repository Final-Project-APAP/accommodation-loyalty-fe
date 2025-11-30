FROM node:20 AS build-stage

WORKDIR /app

COPY package*.json ./

# Tambahkan semua ARG baru
ARG VITE_API_URL
ARG VITE_API_BILL_URL
ARG VITE_API_PROFILE_URL
ARG VITE_PROFILE_URL
ARG VITE_SELF_URL
ARG VITE_BILL_URL
ARG VITE_API_KEY_BE
ARG VITE_API_KEY_BE_BILL

# Masukkan juga ENV agar terbaca saat build
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_API_BILL_URL=$VITE_API_BILL_URL
ENV VITE_API_PROFILE_URL=$VITE_API_PROFILE_URL
ENV VITE_PROFILE_URL=$VITE_PROFILE_URL
ENV VITE_SELF_URL=$VITE_SELF_URL
ENV VITE_BILL_URL=$VITE_BILL_URL
ENV VITE_API_KEY_BE=$VITE_API_KEY_BE
ENV VITE_API_KEY_BE_BILL=$VITE_API_KEY_BE_BILL

RUN npm ci

COPY . .

# Tulis semua variable ke .env.production (Vite akan baca saat build)
RUN echo "VITE_API_URL=$VITE_API_URL" > .env.production && \
    echo "VITE_API_BILL_URL=$VITE_API_BILL_URL" >> .env.production && \
    echo "VITE_API_PROFILE_URL=$VITE_API_PROFILE_URL" >> .env.production && \
    echo "VITE_PROFILE_URL=$VITE_PROFILE_URL" >> .env.production && \
    echo "VITE_SELF_URL=$VITE_SELF_URL" >> .env.production && \
    echo "VITE_BILL_URL=$VITE_BILL_URL" >> .env.production && \
    echo "VITE_API_KEY_BE=$VITE_API_KEY_BE" >> .env.production && \
    echo "VITE_API_KEY_BE_BILL=$VITE_API_KEY_BE_BILL" >> .env.production

RUN npm run build

FROM nginx:alpine

RUN rm -rf /usr/share/nginx/html/*

COPY --from=build-stage /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
