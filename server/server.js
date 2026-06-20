const { app, connectDB } = require('./app');
const PORT = process.env.PORT || 5000;

const { seedDatabase } = require('./services/dbSeeder');

// Start Server for traditional Node environment (local dev / non-serverless)
connectDB().then(async () => {
  await seedDatabase();
  app.listen(PORT, () => {
    console.log(`Finova Server running on port ${PORT}`);
    console.log(`API URL: http://localhost:${PORT}/api`);
  });
});
