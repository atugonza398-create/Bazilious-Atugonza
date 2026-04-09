import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from 'dotenv';
import admin from 'firebase-admin';
import fs from 'fs';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Firebase Admin
const firebaseConfig = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'firebase-applet-config.json'), 'utf8'));

if (!admin.apps.length) {
  try {
    admin.initializeApp({
      projectId: firebaseConfig.projectId,
    });
    console.log("Firebase Admin initialized for project:", firebaseConfig.projectId);
  } catch (error) {
    console.error("Firebase Admin initialization error:", error);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Admin Login Route
  app.post('/api/auth/admin-login', async (req, res) => {
    const { adminName, password } = req.body;

    // The user specified: Admin is Atugonza Baziliyo with password #yvous@a.99
    if (adminName === 'Atugonza Baziliyo' && password === '#yvous@a.99') {
      try {
        // We use the admin email to identify the user
        const adminEmail = 'atugonza398@gmail.com';
        
        let userRecord;
        try {
          userRecord = await admin.auth().getUserByEmail(adminEmail);
        } catch (error: any) {
          if (error.code === 'auth/user-not-found') {
            // Create the admin user if it doesn't exist
            userRecord = await admin.auth().createUser({
              email: adminEmail,
              emailVerified: true,
              displayName: 'Atugonza Baziliyo',
            });
          } else {
            throw error;
          }
        }

        // Generate a custom token for the admin
        const customToken = await admin.auth().createCustomToken(userRecord.uid);

        // Ensure the admin profile exists in Firestore with the correct role
        const db = admin.firestore(firebaseConfig.firestoreDatabaseId);
        const userDoc = await db.collection('users').doc(userRecord.uid).get();
        
        if (!userDoc.exists) {
          await db.collection('users').doc(userRecord.uid).set({
            uid: userRecord.uid,
            displayName: 'Atugonza Baziliyo',
            email: adminEmail,
            role: 'Main Admin',
            status: 'online',
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
          });
        } else if (userDoc.data()?.role !== 'Main Admin') {
          await db.collection('users').doc(userRecord.uid).update({
            role: 'Main Admin'
          });
        }

        res.json({ customToken });
      } catch (error: any) {
        console.error("Error during admin login:", error);
        res.status(500).json({ 
          error: "Failed to generate admin session", 
          details: error.message,
          code: error.code
        });
      }
    } else {
      res.status(401).json({ error: "Invalid Admin credentials" });
    }
  });

  // Gemini API Route
  app.post('/api/ai/profile-suggestions', async (req, res) => {
    try {
      const { description } = req.body;
      const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      
      const prompt = `Based on this user description: "${description}", suggest 3 creative and diverse profile picture concepts. 
      Return the result as a JSON array of strings, where each string is a short descriptive prompt for an image generator.
      Example: ["A minimalist watercolor portrait of a woman with glasses", "A futuristic cyberpunk avatar with neon accents"]`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      const jsonMatch = text.match(/\[.*\]/s);
      if (jsonMatch) {
        res.json(JSON.parse(jsonMatch[0]));
      } else {
        res.json(["A friendly family-oriented avatar", "A professional portrait", "A creative artistic sketch"]);
      }
    } catch (error) {
      console.error("Error generating profile suggestions:", error);
      res.status(500).json({ error: "Failed to generate suggestions" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
