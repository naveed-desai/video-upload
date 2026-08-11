const {Kafka} = require('kafkajs');

const kafka = new Kafka({
  clientId: 'large-file-upload',
  brokers: [process.env.KAFKA_BROKER],
});

const producer = kafka.producer();

const consumer = kafka.consumer({
  groupId: process.env.KAFKA_GROUP,
});

module.exports = {
  kafka,
  producer,
  consumer,
};
