# E-commerce Backend

## Overview
A Node.js + Express backend for an e-commerce application using MySQL.

## Features
- RESTful APIs for products, orders, users
- Authentication (login/register)
- Order creation and user management
- Admin access control
- Email confirmation (Nodemailer)

## Setup


1. Install dependencies:
   ```bash
      cd ecommerce-backend
      npm install
   ```
   ---

2. Configure MySQL:
   - Update password in `.env` file:
   ```
     DB_HOST=localhost
     DB_USER=root
     DB_PASSWORD=yourpassword
     DB_NAME=ecommerce
     PORT=3001
   ```
     ---
3. Configure Server.js:
   - Open Server.js file and provide password for process.env.DB_PASS
   ```
     const db = mysql.createConnection({
     host: process.env.DB_HOST || "localhost",
     user: process.env.DB_USER || "root",
     password: process.env.DB_PASS || "yourpassword",
     database: process.env.DB_NAME || "ecommerce_demo"
     });
   ```

 ---

4. Create ecommerce_demo schema:
   ```
     - Open mySqlWorkbench
     - Import ecommerceSchema.sql
       - Server > Data Import
       - Select file from ecommerce-backend > db > ecommerceSchema.sql folder
       - Choose Import from Self-Contained File
       - Click Start Import
       - Refresh schema
   ```
 ---

5. Run the server:
   ```bash
   npm start
   ```


