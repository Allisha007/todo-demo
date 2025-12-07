import { neon } from '@neondatabase/serverless';

// 从环境变量中获取数据库连接字符串
const DATABASE_URL = process.env.psql || process.env.DATABASE_URL;

if (!DATABASE_URL) {
  throw new Error(
    'DATABASE_URL 或 psql 环境变量未设置。请在 .env.local 文件中配置数据库连接字符串。'
  );
}

// 创建数据库连接
export const sql = neon(DATABASE_URL);
