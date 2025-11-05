FROM node:20 AS build-env
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM node:20
WORKDIR /app

COPY package*.json ./

COPY --from=build-env /app/node_modules ./node_modules
COPY --from=build-env /app/dist ./dist    

EXPOSE 4000

CMD ["node", "dist/main"]


# version: '3.8'
# services:
#   mysql:
#     image: mysql:8
#     environment:
#       MYSQL_ROOT_PASSWORD: password
#       MYSQL_DATABASE: quicksale
#     ports:
#       - "3306:3306"

#   redis:
#     image: redis:7
#     ports:
#       - "6379:6379"

#   zookeeper:
#     image: wurstmeister/zookeeper
#     ports:
#       - "2181:2181"

#   kafka:
#     image: wurstmeister/kafka
#     environment:
#       KAFKA_ZOOKEEPER_CONNECT: zookeeper:2181
#       KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://kafka:9092
#       KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1
#     ports:
#       - "9092:9092"
#     depends_on:
#       - zookeeper