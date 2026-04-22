FROM node:20-alpine

RUN apk add --no-cache bash python3 make g++

WORKDIR /srv/app

COPY scaffold /opt/strapi-scaffold
COPY docker/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

EXPOSE 1337

ENTRYPOINT ["/entrypoint.sh"]
