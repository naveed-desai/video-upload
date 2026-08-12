const {Kafka} = require('kafkajs');
const config = require('../config/config');

const kafka = new Kafka({
  clientId: 'large-file-upload',
  brokers: [config.kafka_broker],
});

const producer = kafka.producer();

const consumer = kafka.consumer({
  groupId: config.kafka_group,
});

module.exports = {
  kafka,
  producer,
  consumer,
};
