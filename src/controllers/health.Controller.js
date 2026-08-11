const getSystemHealth = (req, res) => {
  res.status(200).json({
    success: true,
    details: 'server is up and running fine',
  });
};

module.exports = getSystemHealth;