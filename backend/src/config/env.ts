import 'dotenv/config';

const nodeEnv = process.env.NODE_ENV ?? 'development';

export const env = {
  port: Number(process.env.PORT ?? 5000),
  nodeEnv,
  isProduction: nodeEnv === 'production',
  clientOrigin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173',
  databaseUrl:
    process.env.DATABASE_URL ?? 'postgresql://postgres:password@localhost:5432/soulsync',
  jwtSecret:
    process.env.JWT_SECRET ?? 'soulsync-dev-secret-change-before-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
};
