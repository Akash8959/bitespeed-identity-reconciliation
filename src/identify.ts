import { Request, Response } from "express";
import { pool } from "./db";

type Contact = {
  id: number;
  email: string | null;
  phonenumber: string | null;
  linkedid: number | null;
  linkprecedence: string;
  createdat: Date;
};

export const identifyContact = async (req: Request, res: Response) => {
  const { email, phoneNumber } = req.body;

  if (!email && !phoneNumber) {
    return res.status(400).json({ error: "Email or phoneNumber required" });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const existing = await client.query(
      `SELECT * FROM contact 
       WHERE email = $1 OR phoneNumber = $2`,
      [email, phoneNumber]
    );

    if (existing.rows.length === 0) {
      const newContact = await client.query(
        `INSERT INTO contact (email, phoneNumber, linkPrecedence)
         VALUES ($1, $2, 'primary')
         RETURNING *`,
        [email, phoneNumber]
      );

      await client.query("COMMIT");

      return res.status(200).json({
        contact: {
          primaryContatctId: newContact.rows[0].id,
          emails: [newContact.rows[0].email],
          phoneNumbers: [newContact.rows[0].phonenumber],
          secondaryContactIds: []
        }
      });
    }

    const contacts: Contact[] = existing.rows;

    const primaryContacts = contacts.filter(
      c => c.linkprecedence === "primary"
    );

    let finalPrimary: Contact;

    if (primaryContacts.length > 1) {
      primaryContacts.sort(
        (a, b) => new Date(a.createdat).getTime() - new Date(b.createdat).getTime()
      );

      finalPrimary = primaryContacts[0];

      for (let i = 1; i < primaryContacts.length; i++) {
        await client.query(
          `UPDATE contact 
           SET linkPrecedence = 'secondary',
               linkedId = $1,
               updatedAt = CURRENT_TIMESTAMP
           WHERE id = $2`,
          [finalPrimary.id, primaryContacts[i].id]
        );
      }
    } else {
      finalPrimary = primaryContacts[0] || contacts[0];
    }

    const primaryId = finalPrimary.linkedid || finalPrimary.id;

    const allLinked = await client.query(
      `SELECT * FROM contact 
       WHERE id = $1 OR linkedId = $1`,
      [primaryId]
    );

    const emails = new Set<string>();
    const phones = new Set<string>();
    const secondaryIds: number[] = [];

    const linkedContacts: Contact[] = allLinked.rows;

    linkedContacts.forEach(c => {
      if (c.email) emails.add(c.email);
      if (c.phonenumber) phones.add(c.phonenumber);
      if (c.linkprecedence === "secondary") secondaryIds.push(c.id);
    });

    if (
      (email && !emails.has(email)) ||
      (phoneNumber && !phones.has(phoneNumber))
    ) {
      const inserted = await client.query(
        `INSERT INTO contact (email, phoneNumber, linkedId, linkPrecedence)
         VALUES ($1, $2, $3, 'secondary')
         RETURNING *`,
        [email, phoneNumber, primaryId]
      );

      if (inserted.rows[0].email)
        emails.add(inserted.rows[0].email);

      if (inserted.rows[0].phonenumber)
        phones.add(inserted.rows[0].phonenumber);

      secondaryIds.push(inserted.rows[0].id);
    }

    await client.query("COMMIT");

    return res.status(200).json({
      contact: {
        primaryContatctId: primaryId,
        emails: Array.from(emails),
        phoneNumbers: Array.from(phones),
        secondaryContactIds: secondaryIds
      }
    });

  } catch (err) {
    await client.query("ROLLBACK");
    return res.status(500).json({ error: "Internal Server Error" });
  } finally {
    client.release();
  }
};