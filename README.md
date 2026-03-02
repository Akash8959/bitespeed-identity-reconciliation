# Bitespeed Backend Task – Identity Reconciliation

## 🚀 Overview

This project implements the Identity Reconciliation Service as described in the Bitespeed Backend Assignment.

The service consolidates customer contact information across multiple purchases by linking contacts based on shared email or phone number.

If multiple primary contacts are found, the oldest contact is retained as the primary and others are converted into secondary contacts.

---

## 🛠 Tech Stack

- Node.js
- TypeScript
- Express.js
- PostgreSQL

---

## 📌 API Endpoint

POST /identify

---

## 📥 Request Body (JSON)

At least one of the fields must be provided.

```json
{
  "email": "string (optional)",
  "phoneNumber": "string (optional)"
}
```

---

## 📤 Response Format

```json
{
  "contact": {
    "primaryContatctId": number,
    "emails": string[],
    "phoneNumbers": string[],
    "secondaryContactIds": number[]
  }
}
```

---

## 🧠 Reconciliation Logic

- If no matching contact exists → create a new primary contact.
- If a matching contact exists → return consolidated contact details.
- If new information is provided → create a secondary contact linked to the primary.
- If multiple primary contacts match → the oldest becomes primary and others become secondary.
- All related contacts are returned in a single consolidated response.

---

## 🗄 Database Schema

```sql
CREATE TABLE contact (
    id SERIAL PRIMARY KEY,
    phoneNumber VARCHAR(255),
    email VARCHAR(255),
    linkedId INT,
    linkPrecedence VARCHAR(20) NOT NULL,
    createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deletedAt TIMESTAMP
);
```

---

## 🧪 Running Locally

Clone the repository:

```bash
git clone https://github.com/Akash8959/bitespeed-identity-reconciliation
cd bitespeed-identity-reconciliation
```

Install dependencies:

```bash
npm install
```

Create PostgreSQL database:

```sql
CREATE DATABASE bitespeed;
```

Create the contact table using the schema above.

Update database credentials inside `db.ts`.

Start the server:

```bash
npm start
```

Server runs on:

```
http://localhost:3000
```

---

## 🌍 Hosted Endpoint

```
https://bitespeed-identity-reconciliation-1-xd81.onrender.com/identify
```

---

## 👨‍💻 Author

Akash H G