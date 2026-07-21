import pg from "pg";
import path from "path";
import fs from "fs";

const { Pool } = pg;

let pool: pg.Pool | null = null;

export function getDbPool(): pg.Pool | null {
  if (pool) return pool;

  // Read connection string from standard environment variables
  const connectionString = process.env.POSTGRES_URL || process.env.POSTGRES_PRISMA_URL || process.env.POSTGRES_URL_NON_POOLING;
  
  if (connectionString) {
    console.log("[DB] Initializing PostgreSQL Pool with Connection String...");
    let finalConnectionString = connectionString;
    try {
      const url = new URL(connectionString);
      url.searchParams.delete("sslmode");
      finalConnectionString = url.toString();
    } catch (e) {
      console.warn("[DB] Failed to parse connection string with URL parser, using regex replacement", e);
      finalConnectionString = connectionString.replace(/[?&]sslmode=[^&]+/g, "");
    }
    pool = new Pool({
      connectionString: finalConnectionString,
      ssl: { rejectUnauthorized: false } // Required for Supabase secure SSL connections
    });
    return pool;
  }

  const host = process.env.POSTGRES_HOST;
  const user = process.env.POSTGRES_USER || "postgres";
  const password = process.env.POSTGRES_PASSWORD;
  const database = process.env.POSTGRES_DATABASE || "postgres";

  if (host && password) {
    console.log("[DB] Initializing PostgreSQL Pool with host parameters...");
    pool = new Pool({
      host,
      user,
      password,
      database,
      port: 5432,
      ssl: { rejectUnauthorized: false }
    });
    return pool;
  }

  return null;
}

export async function initDatabase(): Promise<boolean> {
  const activePool = getDbPool();
  if (!activePool) {
    console.log("[DB] No PostgreSQL configuration found. Operating in local JSON mode.");
    return false;
  }

  try {
    const client = await activePool.connect();
    console.log("[DB] Connected to PostgreSQL/Supabase database successfully!");

    // 1. Create store_settings table
    await client.query(`
      CREATE TABLE IF NOT EXISTS store_settings (
        id SERIAL PRIMARY KEY,
        store_name VARCHAR(255) DEFAULT 'AURA',
        store_logo_text VARCHAR(255) DEFAULT 'AURA',
        store_logo_icon VARCHAR(50) DEFAULT 'A',
        store_accent_color VARCHAR(50) DEFAULT '#0E45EB',
        store_accent_color_hover VARCHAR(50) DEFAULT '#0832B5',
        store_description TEXT,
        slogan VARCHAR(255) DEFAULT 'Premium Engineered T-Shirts',
        contact_phone VARCHAR(100) DEFAULT '+880 1700-000000',
        contact_email VARCHAR(255) DEFAULT 'concierge@aura.com',
        contact_address TEXT,
        telegram_bot_token VARCHAR(255) DEFAULT '',
        telegram_chat_id VARCHAR(255) DEFAULT ''
      );
    `);

    // Seed store_settings if empty
    const settingsCheck = await client.query("SELECT COUNT(*) FROM store_settings;");
    if (parseInt(settingsCheck.rows[0].count) === 0) {
      console.log("[DB] Seeding store_settings table...");
      const settingsPath = path.join(process.cwd(), "data", "settings.json");
      let defaultSettings = {
        storeName: "AURA",
        storeLogoText: "AURA",
        storeLogoIcon: "A",
        storeAccentColor: "#0E45EB",
        storeAccentColorHover: "#0832B5",
        storeDescription: "Engineering premium t-shirts for the modern aesthetic. Designed for uncompromising fit, tailored longevity, and sustainable circular craftsmanship.",
        slogan: "Premium Engineered T-Shirts",
        contactPhone: "+880 1700-000000",
        contactEmail: "concierge@aura.com",
        contactAddress: "House 12, Road 5, Banani, Dhaka, Bangladesh",
        telegramBotToken: "",
        telegramChatId: ""
      };
      if (fs.existsSync(settingsPath)) {
        try {
          defaultSettings = { ...defaultSettings, ...JSON.parse(fs.readFileSync(settingsPath, "utf-8")) };
        } catch (e) {
          console.error("[DB] Failed to read local settings.json for seeding:", e);
        }
      }
      await client.query(`
        INSERT INTO store_settings (
          store_name, store_logo_text, store_logo_icon, store_accent_color, store_accent_color_hover,
          store_description, slogan, contact_phone, contact_email, contact_address,
          telegram_bot_token, telegram_chat_id
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12);
      `, [
        defaultSettings.storeName,
        defaultSettings.storeLogoText,
        defaultSettings.storeLogoIcon,
        defaultSettings.storeAccentColor,
        defaultSettings.storeAccentColorHover,
        defaultSettings.storeDescription,
        defaultSettings.slogan,
        defaultSettings.contactPhone,
        defaultSettings.contactEmail,
        defaultSettings.contactAddress,
        defaultSettings.telegramBotToken,
        defaultSettings.telegramChatId
      ]);
    }

    // 2. Create products table
    // Check if products table exists and has the slug column
    const slugCheck = await client.query(`
      SELECT COUNT(*) 
      FROM information_schema.columns 
      WHERE table_schema = 'public' AND table_name = 'products' AND column_name = 'slug';
    `);
    const tableCheck = await client.query(`
      SELECT COUNT(*) 
      FROM information_schema.tables 
      WHERE table_schema = 'public' AND table_name = 'products';
    `);
    const hasSlugColumn = parseInt(slugCheck.rows[0].count) > 0;
    const productsTableExists = parseInt(tableCheck.rows[0].count) > 0;

    if (productsTableExists && !hasSlugColumn) {
      console.log("[DB] Mismatched 'products' table found (missing 'slug' column). Dropping and recreating...");
      await client.query("DROP TABLE products CASCADE;");
    }

    await client.query(`
      CREATE TABLE IF NOT EXISTS products (
        id INT PRIMARY KEY,
        slug VARCHAR(255) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        category VARCHAR(255),
        brand VARCHAR(255),
        price DECIMAL(10,2) NOT NULL,
        discount DECIMAL(10,2) DEFAULT 0,
        stock INT DEFAULT 0,
        colors JSONB DEFAULT '[]'::jsonb,
        sizes JSONB DEFAULT '[]'::jsonb,
        description TEXT,
        specifications JSONB DEFAULT '{}'::jsonb,
        images JSONB DEFAULT '[]'::jsonb,
        featured BOOLEAN DEFAULT false,
        bestseller BOOLEAN DEFAULT false
      );
    `);

    // Seed products if empty
    const productsCheck = await client.query("SELECT COUNT(*) FROM products;");
    if (parseInt(productsCheck.rows[0].count) === 0) {
      console.log("[DB] Seeding products table from products.json...");
      const productsPath = path.join(process.cwd(), "data", "products.json");
      if (fs.existsSync(productsPath)) {
        try {
          const fileProducts = JSON.parse(fs.readFileSync(productsPath, "utf-8"));
          for (const p of fileProducts) {
            await client.query(`
              INSERT INTO products (
                id, slug, name, category, brand, price, discount, stock,
                colors, sizes, description, specifications, images, featured, bestseller
              ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
              ON CONFLICT (id) DO NOTHING;
            `, [
              p.id, p.slug, p.name, p.category, p.brand, p.price, p.discount, p.stock,
              JSON.stringify(p.colors || []), JSON.stringify(p.sizes || []),
              p.description, JSON.stringify(p.specifications || {}),
              JSON.stringify(p.images || []), p.featured || false, p.bestseller || false
            ]);
          }
        } catch (e) {
          console.error("[DB] Failed to seed products:", e);
        }
      }
    }

    // 3. Create orders table
    await client.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        order_id VARCHAR(100) UNIQUE NOT NULL,
        customer_info JSONB NOT NULL,
        ordered_products JSONB NOT NULL,
        total_quantity INT NOT NULL,
        total_price DECIMAL(10,2) NOT NULL,
        timestamp VARCHAR(100) NOT NULL
      );
    `);

    client.release();
    return true;
  } catch (error) {
    console.error("[DB] Connection or Schema Initialization error:", error);
    return false;
  }
}
