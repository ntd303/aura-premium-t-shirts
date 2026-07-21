import express from "express";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
dotenv.config();

import { createServer as createViteServer } from "vite";
import { initDatabase, getDbPool } from "./db.js";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Initialize Database
  const hasDb = await initDatabase();
  const dbPool = getDbPool();

  // Body parsing middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // API Route: Get store branding and contact settings
  app.get("/api/settings", async (req, res) => {
    try {
      if (hasDb && dbPool) {
        const result = await dbPool.query("SELECT * FROM store_settings ORDER BY id ASC LIMIT 1;");
        if (result.rows.length > 0) {
          const row = result.rows[0];
          return res.json({
            storeName: row.store_name,
            storeLogoText: row.store_logo_text,
            storeLogoIcon: row.store_logo_icon,
            storeAccentColor: row.store_accent_color,
            storeAccentColorHover: row.store_accent_color_hover,
            storeDescription: row.store_description,
            slogan: row.slogan,
            contactPhone: row.contact_phone,
            contactEmail: row.contact_email,
            contactAddress: row.contact_address,
            telegramBotToken: row.telegram_bot_token,
            telegramChatId: row.telegram_chat_id
          });
        }
      }

      const settingsPath = path.join(process.cwd(), "data", "settings.json");
      if (fs.existsSync(settingsPath)) {
        const settingsData = fs.readFileSync(settingsPath, "utf-8");
        return res.json(JSON.parse(settingsData));
      } else {
        // Fallback default settings
        const defaultSettings = {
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
        return res.json(defaultSettings);
      }
    } catch (error: any) {
      console.error("Error reading settings:", error);
      return res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  // API Route: Update store branding and contact settings
  app.put("/api/settings", async (req, res) => {
    try {
      const {
        storeName, storeLogoText, storeLogoIcon, storeAccentColor, storeAccentColorHover,
        storeDescription, slogan, contactPhone, contactEmail, contactAddress,
        telegramBotToken, telegramChatId
      } = req.body;

      if (hasDb && dbPool) {
        await dbPool.query(`
          UPDATE store_settings
          SET store_name = $1, store_logo_text = $2, store_logo_icon = $3, store_accent_color = $4,
              store_accent_color_hover = $5, store_description = $6, slogan = $7, contact_phone = $8,
              contact_email = $9, contact_address = $10, telegram_bot_token = $11, telegram_chat_id = $12
          WHERE id = (SELECT id FROM store_settings ORDER BY id ASC LIMIT 1);
        `, [
          storeName, storeLogoText, storeLogoIcon, storeAccentColor, storeAccentColorHover,
          storeDescription, slogan, contactPhone, contactEmail, contactAddress,
          telegramBotToken, telegramChatId
        ]);
      }

      // Also sync to local filesystem as backup/fallback
      const settingsPath = path.join(process.cwd(), "data", "settings.json");
      const currentSettings = fs.existsSync(settingsPath)
        ? JSON.parse(fs.readFileSync(settingsPath, "utf-8"))
        : {};
      
      const updatedSettings = { ...currentSettings, ...req.body };
      fs.writeFileSync(settingsPath, JSON.stringify(updatedSettings, null, 2), "utf-8");
      return res.json(updatedSettings);
    } catch (error: any) {
      console.error("Error updating settings:", error);
      return res.status(500).json({ error: "Failed to update settings" });
    }
  });

  // API Route: Get all premium products
  app.get("/api/products", async (req, res) => {
    try {
      if (hasDb && dbPool) {
        const result = await dbPool.query("SELECT * FROM products ORDER BY id ASC;");
        const products = result.rows.map(row => ({
          id: row.id,
          slug: row.slug,
          name: row.name,
          category: row.category,
          brand: row.brand,
          price: parseFloat(row.price),
          discount: parseFloat(row.discount),
          stock: parseInt(row.stock),
          colors: typeof row.colors === 'string' ? JSON.parse(row.colors) : row.colors,
          sizes: typeof row.sizes === 'string' ? JSON.parse(row.sizes) : row.sizes,
          description: row.description,
          specifications: typeof row.specifications === 'string' ? JSON.parse(row.specifications) : row.specifications,
          images: typeof row.images === 'string' ? JSON.parse(row.images) : row.images,
          featured: !!row.featured,
          bestseller: !!row.bestseller
        }));
        return res.json(products);
      }

      const productsPath = path.join(process.cwd(), "data", "products.json");
      if (fs.existsSync(productsPath)) {
        const productsData = fs.readFileSync(productsPath, "utf-8");
        return res.json(JSON.parse(productsData));
      } else {
        return res.status(404).json({ error: "Product database not found." });
      }
    } catch (error: any) {
      console.error("Error reading products:", error);
      return res.status(500).json({ error: "Failed to fetch products" });
    }
  });

  // API Route: Create a new product (Admin Privilege)
  app.post("/api/products", async (req, res) => {
    try {
      const newProduct = req.body;

      // Auto-assign unique ID and insert to DB if DB is active
      if (hasDb && dbPool) {
        const idRes = await dbPool.query("SELECT COALESCE(MAX(id), 0) as max_id FROM products;");
        const maxId = idRes.rows[0].max_id;
        newProduct.id = maxId + 1;

        if (!newProduct.slug) {
          newProduct.slug = newProduct.name.toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)+/g, "");
        }

        await dbPool.query(`
          INSERT INTO products (
            id, slug, name, category, brand, price, discount, stock,
            colors, sizes, description, specifications, images, featured, bestseller
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15);
        `, [
          newProduct.id,
          newProduct.slug,
          newProduct.name,
          newProduct.category,
          newProduct.brand,
          newProduct.price,
          newProduct.discount,
          newProduct.stock,
          JSON.stringify(newProduct.colors || []),
          JSON.stringify(newProduct.sizes || []),
          newProduct.description,
          JSON.stringify(newProduct.specifications || {}),
          JSON.stringify(newProduct.images || []),
          !!newProduct.featured,
          !!newProduct.bestseller
        ]);
      }

      // Read local file, add newProduct, write back to local file for backup/fallback
      const productsPath = path.join(process.cwd(), "data", "products.json");
      let fileProducts = [];
      if (fs.existsSync(productsPath)) {
        fileProducts = JSON.parse(fs.readFileSync(productsPath, "utf-8"));
      }
      
      if (!newProduct.id) {
        const maxId = fileProducts.reduce((max: number, p: any) => p.id > max ? p.id : max, 0);
        newProduct.id = maxId + 1;
      }
      if (!newProduct.slug) {
        newProduct.slug = newProduct.name.toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)+/g, "");
      }

      fileProducts.push(newProduct);
      fs.writeFileSync(productsPath, JSON.stringify(fileProducts, null, 2), "utf-8");

      return res.status(201).json(newProduct);
    } catch (error: any) {
      console.error("Error creating product:", error);
      return res.status(500).json({ error: "Failed to create product" });
    }
  });

  // API Route: Update an existing product (Admin Privilege)
  app.put("/api/products/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updatedData = req.body;

      if (hasDb && dbPool) {
        // Build slug if name changed but slug not provided
        let slug = updatedData.slug;
        if (!slug && updatedData.name) {
          slug = updatedData.name.toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)+/g, "");
        }

        const result = await dbPool.query(`
          UPDATE products
          SET slug = COALESCE($1, slug),
              name = COALESCE($2, name),
              category = COALESCE($3, category),
              brand = COALESCE($4, brand),
              price = COALESCE($5, price),
              discount = COALESCE($6, discount),
              stock = COALESCE($7, stock),
              colors = COALESCE($8, colors),
              sizes = COALESCE($9, sizes),
              description = COALESCE($10, description),
              specifications = COALESCE($11, specifications),
              images = COALESCE($12, images),
              featured = COALESCE($13, featured),
              bestseller = COALESCE($14, bestseller)
          WHERE id = $15
          RETURNING *;
        `, [
          slug || null,
          updatedData.name || null,
          updatedData.category || null,
          updatedData.brand || null,
          updatedData.price !== undefined ? updatedData.price : null,
          updatedData.discount !== undefined ? updatedData.discount : null,
          updatedData.stock !== undefined ? updatedData.stock : null,
          updatedData.colors ? JSON.stringify(updatedData.colors) : null,
          updatedData.sizes ? JSON.stringify(updatedData.sizes) : null,
          updatedData.description || null,
          updatedData.specifications ? JSON.stringify(updatedData.specifications) : null,
          updatedData.images ? JSON.stringify(updatedData.images) : null,
          updatedData.featured !== undefined ? !!updatedData.featured : null,
          updatedData.bestseller !== undefined ? !!updatedData.bestseller : null,
          id
        ]);

        if (result.rowCount === 0 && !fs.existsSync(path.join(process.cwd(), "data", "products.json"))) {
          return res.status(404).json({ error: "Product not found." });
        }
      }

      // Sync to local products.json file
      const productsPath = path.join(process.cwd(), "data", "products.json");
      if (fs.existsSync(productsPath)) {
        let fileProducts = JSON.parse(fs.readFileSync(productsPath, "utf-8"));
        const index = fileProducts.findIndex((p: any) => p.id === id);
        if (index !== -1) {
          fileProducts[index] = { ...fileProducts[index], ...updatedData, id };
          fs.writeFileSync(productsPath, JSON.stringify(fileProducts, null, 2), "utf-8");
        } else if (!hasDb) {
          return res.status(404).json({ error: "Product not found." });
        }
      }

      return res.json({ id, ...updatedData });
    } catch (error: any) {
      console.error("Error updating product:", error);
      return res.status(500).json({ error: "Failed to update product" });
    }
  });

  // API Route: Delete a product (Admin Privilege)
  app.delete("/api/products/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);

      if (hasDb && dbPool) {
        const result = await dbPool.query("DELETE FROM products WHERE id = $1;", [id]);
        if (result.rowCount === 0 && !fs.existsSync(path.join(process.cwd(), "data", "products.json"))) {
          return res.status(404).json({ error: "Product not found." });
        }
      }

      const productsPath = path.join(process.cwd(), "data", "products.json");
      if (fs.existsSync(productsPath)) {
        let fileProducts = JSON.parse(fs.readFileSync(productsPath, "utf-8"));
        const filtered = fileProducts.filter((p: any) => p.id !== id);
        fs.writeFileSync(productsPath, JSON.stringify(filtered, null, 2), "utf-8");
      }

      return res.json({ success: true, message: `Product ${id} deleted.` });
    } catch (error: any) {
      console.error("Error deleting product:", error);
      return res.status(500).json({ error: "Failed to delete product" });
    }
  });

  // API Route: Place an order (simulating Telegram Bot integration)
  app.post("/api/order", async (req, res) => {
    try {
      const { customerInfo, orderedProducts, totalQuantity, totalPrice, timestamp } = req.body;

      if (!customerInfo || !orderedProducts || !totalPrice) {
        return res.status(400).json({ error: "Invalid order data. Missing required fields." });
      }

      // Read store settings for dynamic prefix and Telegram config
      let storeName = "AURA";
      let botToken = process.env.TELEGRAM_BOT_TOKEN || "";
      let chatId = process.env.TELEGRAM_CHAT_ID || "";

      if (hasDb && dbPool) {
        const result = await dbPool.query("SELECT * FROM store_settings ORDER BY id ASC LIMIT 1;");
        if (result.rows.length > 0) {
          const row = result.rows[0];
          if (row.store_name) storeName = row.store_name;
          if (row.telegram_bot_token) botToken = row.telegram_bot_token;
          if (row.telegram_chat_id) chatId = row.telegram_chat_id;
        }
      } else {
        try {
          const settingsPath = path.join(process.cwd(), "data", "settings.json");
          if (fs.existsSync(settingsPath)) {
            const settings = JSON.parse(fs.readFileSync(settingsPath, "utf-8"));
            if (settings.storeName) storeName = settings.storeName;
            if (settings.telegramBotToken) botToken = settings.telegramBotToken;
            if (settings.telegramChatId) chatId = settings.telegramChatId;
          }
        } catch (err) {
          console.error("Error reading settings for order route fallback:", err);
        }
      }

      // Generate a professional unique order ID using the dynamic storeName
      const prefix = storeName.toUpperCase().replace(/[^A-Z0-9]+/g, "");
      const orderId = `${prefix || "ORDER"}-${Math.floor(100000 + Math.random() * 900000)}`;

      // Save order to SQL database if active
      if (hasDb && dbPool) {
        try {
          await dbPool.query(`
            INSERT INTO orders (order_id, customer_info, ordered_products, total_quantity, total_price, timestamp)
            VALUES ($1, $2, $3, $4, $5, $6);
          `, [
            orderId,
            JSON.stringify(customerInfo),
            JSON.stringify(orderedProducts),
            totalQuantity,
            totalPrice,
            new Date(timestamp).toISOString()
          ]);
          console.log(`[DB] Order ${orderId} saved to orders table.`);
        } catch (dbErr) {
          console.error("[DB] Failed to save order to PostgreSQL:", dbErr);
        }
      }

      console.log("=========================================");
      console.log(`[ORDER RECEIVED] ID: ${orderId}`);
      console.log(`Customer: ${customerInfo.fullName} (${customerInfo.phoneNumber})`);
      console.log(`Email: ${customerInfo.email || "N/A"}`);
      console.log(`Address: ${customerInfo.fullAddress}, ${customerInfo.district}, ${customerInfo.division} - ${customerInfo.postalCode}`);
      console.log(`Delivery Notes: ${customerInfo.deliveryNotes || "None"}`);
      console.log(`Items count: ${totalQuantity}`);
      console.log("Ordered Items:");
      orderedProducts.forEach((item: any, index: number) => {
        console.log(`  ${index + 1}. ${item.name} (${item.brand}) | Color: ${item.color} | Size: ${item.size} | Qty: ${item.quantity} | Price: ৳${item.price}`);
      });
      console.log(`Total Paid (COD): ৳${totalPrice.toFixed(2)}`);
      console.log(`Timestamp: ${timestamp}`);
      console.log("=========================================");

      if (botToken && chatId) {
        const message = `🌟 *NEW ORDER RECEIVED: ${orderId}* 🌟\n\n` +
          `👤 *CUSTOMER DETAILS:*\n` +
          `• *Name:* ${customerInfo.fullName}\n` +
          `• *Phone:* \`${customerInfo.phoneNumber}\`\n` +
          `• *Email:* ${customerInfo.email || "N/A"}\n` +
          `• *Address:* ${customerInfo.fullAddress}, ${customerInfo.district}, ${customerInfo.division} (${customerInfo.postalCode})\n` +
          `• *Notes:* ${customerInfo.deliveryNotes || "None"}\n\n` +
          `👕 *ORDERED ITEMS:*\n` +
          orderedProducts.map((p: any) => `• ${p.name} (${p.size}/${p.color}) x${p.quantity} - ৳${(p.price * p.quantity).toFixed(2)}`).join("\n") + "\n\n" +
          `💰 *TOTAL AMOUNT:* ৳${totalPrice.toFixed(2)} (COD)\n` +
          `⏰ *ORDER TIME:* ${new Date(timestamp).toLocaleString()}`;

        fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: chatId,
            text: message,
            parse_mode: "Markdown"
          })
        })
        .then(async (tgRes) => {
          if (tgRes.ok) {
            console.log(`[TELEGRAM] Order notification dispatched successfully to Chat ID: ${chatId}`);
          } else {
            const errText = await tgRes.text();
            console.error(`[TELEGRAM] Failed to send telegram notification: Status ${tgRes.status}, Error: ${errText}`);
          }
        })
        .catch((err) => {
          console.error("[TELEGRAM] Error sending telegram notification:", err);
        });
      } else {
        console.log("[TELEGRAM] Telegram Bot credentials missing. Set Bot Token and Chat ID in Admin Panel or as environment variables to receive instant alerts.");
      }

      return res.status(200).json({
        success: true,
        orderId,
        message: "Your premium order has been successfully processed! We will notify you shortly via call to confirm dispatch."
      });
    } catch (error: any) {
      console.error("Error processing order:", error);
      return res.status(500).json({ error: "Failed to process order" });
    }
  });

  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
