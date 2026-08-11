require('dotenv').config();

module.exports.config = {
  port: process.env.PORT,
  redis_url: process.env.REDIS_URL,

  kafka_broker: process.env.KAFKA_BROKER,
  kafka_topic: process.env.KAFKA_TOPIC,
  kafka_group: process.env.KAFKA_GROUP,

  chunk_size: process.env.CHUNK_SIZE,
};
