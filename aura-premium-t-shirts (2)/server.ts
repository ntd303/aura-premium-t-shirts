import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parsing middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // API Route: Get store branding and contact settings
  app.get("/api/settings", (req, res) => {
    try {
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
  app.put("/api/settings", (req, res) => {
    try {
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
  app.get("/api/products", (req, res) => {
    try {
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
  app.post("/api/products", (req, res) => {
    try {
      const productsPath = path.join(process.cwd(), "data", "products.json");
      let products = [];
      if (fs.existsSync(productsPath)) {
        products = JSON.parse(fs.readFileSync(productsPath, "utf-8"));
      }

      const newProduct = req.body;

      // Auto-assign unique ID
      const maxId = products.reduce((max: number, p: any) => p.id > max ? p.id : max, 0);
      newProduct.id = maxId + 1;

      // Auto-generate slug if not provided or empty
      if (!newProduct.slug) {
        newProduct.slug = newProduct.name.toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)+/g, "");
      }

      // Add to array
      products.push(newProduct);
      fs.writeFileSync(productsPath, JSON.stringify(products, null, 2), "utf-8");

      return res.status(201).json(newProduct);
    } catch (error: any) {
      console.error("Error creating product:", error);
      return res.status(500).json({ error: "Failed to create product" });
    }
  });

  // API Route: Update an existing product (Admin Privilege)
  app.put("/api/products/:id", (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const productsPath = path.join(process.cwd(), "data", "products.json");
      if (!fs.existsSync(productsPath)) {
        return res.status(404).json({ error: "Product database not found." });
      }

      let products = JSON.parse(fs.readFileSync(productsPath, "utf-8"));
      const index = products.findIndex((p: any) => p.id === id);

      if (index === -1) {
        return res.status(404).json({ error: "Product not found." });
      }

      // Update fields while preserving ID
      const updatedProduct = { ...products[index], ...req.body, id };
      products[index] = updatedProduct;

      fs.writeFileSync(productsPath, JSON.stringify(products, null, 2), "utf-8");
      return res.json(updatedProduct);
    } catch (error: any) {
      console.error("Error updating product:", error);
      return res.status(500).json({ error: "Failed to update product" });
    }
  });

  // API Route: Delete a product (Admin Privilege)
  app.delete("/api/products/:id", (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const productsPath = path.join(process.cwd(), "data", "products.json");
      if (!fs.existsSync(productsPath)) {
        return res.status(404).json({ error: "Product database not found." });
      }

      let products = JSON.parse(fs.readFileSync(productsPath, "utf-8"));
      const filtered = products.filter((p: any) => p.id !== id);

      if (products.length === filtered.length) {
        return res.status(404).json({ error: "Product not found." });
      }

      fs.writeFileSync(productsPath, JSON.stringify(filtered, null, 2), "utf-8");
      return res.json({ success: true, message: `Product ${id} deleted.` });
    } catch (error: any) {
      console.error("Error deleting product:", error);
      return res.status(500).json({ error: "Failed to delete product" });
    }
  });

  // API Route: Place an order (simulating Telegram Bot integration)
  app.post("/api/order", (req, res) => {
    try {
      const { customerInfo, orderedProducts, totalQuantity, totalPrice, timestamp } = req.body;

      if (!customerInfo || !orderedProducts || !totalPrice) {
        return res.status(400).json({ error: "Invalid order data. Missing required fields." });
      }

      // Read store settings for dynamic prefix and Telegram config
      let storeName = "AURA";
      let botToken = process.env.TELEGRAM_BOT_TOKEN || "";
      let chatId = process.env.TELEGRAM_CHAT_ID || "";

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

      // Generate a professional unique order ID using the dynamic storeName
      const prefix = storeName.toUpperCase().replace(/[^A-Z0-9]+/g, "");
      const orderId = `${prefix || "ORDER"}-${Math.floor(100000 + Math.random() * 900000)}`;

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
