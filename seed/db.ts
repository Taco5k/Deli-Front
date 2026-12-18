// The API sets every timestamp to "now" and only activates accounts through an emailed
// OTP, so two things can't be done through it: verifying demo customers and spreading
// the order history over past months. This file does just those two things in SQL.
import pg from 'pg'

const DATABASE_URL = process.env.DATABASE_URL ?? 'postgres://postgres:postgres@localhost:5432/deli'

export async function withDb<T>(fn: (db: pg.Client) => Promise<T>): Promise<T> {
  const db = new pg.Client({ connectionString: DATABASE_URL })
  await db.connect()
  try {
    return await fn(db)
  } finally {
    await db.end()
  }
}

export async function verifyEmails(emails: string[]) {
  await withDb((db) =>
    db.query('UPDATE "WalletOwner" SET "OTPrequired" = false WHERE "Email" = ANY($1)', [emails]),
  )
}

export type OrderTimeline = {
  id: string
  number: string
  placed: Date
  accepted?: Date
  pickedUp?: Date
  delivering?: Date
  delivered?: Date
  canceled?: Date
  rejected?: Date
}

// Also used for reviews: any row id with the date it should have been created.
export type UserDate = { id: string; created: Date }

// Timestamps are stored as UTC wall-clock time, like the API's DateTime.Now on a UTC server.
const ts = (d?: Date) => (d ? d.toISOString().replace('T', ' ').replace('Z', '') : null)

export async function backdate(orders: OrderTimeline[], users: UserDate[], reviews: UserDate[]) {
  await withDb(async (db) => {
    await db.query('BEGIN')
    for (const o of orders) {
      await db.query(
        `UPDATE "Orders" SET "CreationDate" = $2, "OrderDate" = $2, "DateOfAccepted" = $3,
           "DateOfPickedUp" = $4, "DateOfDelivering" = $5, "DateOfDelivered" = $6,
           "DateOfCanceled" = $7, "DateOfRejected" = $8
         WHERE "Id" = $1`,
        [o.id, ts(o.placed), ts(o.accepted), ts(o.pickedUp), ts(o.delivering), ts(o.delivered), ts(o.canceled), ts(o.rejected)],
      )
      await db.query('UPDATE "OrderItems" SET "CreationDate" = $2 WHERE "OrderId" = $1', [o.id, ts(o.placed)])
      // The API puts today's date in the order number (yyyyMMdd + sequence), so move it to the placed date too.
      const number = o.placed.toISOString().slice(0, 10).replaceAll('-', '') + o.number.slice(8)
      await db.query('UPDATE "Orders" SET "OrderNumber" = $2 WHERE "Id" = $1', [o.id, number])
      if (o.delivered)
        await db.query('UPDATE "Transactions" SET "CreationDate" = $2, "Description" = $3 WHERE "Description" = $1', [
          `Order ${o.number} Delivered`, ts(o.delivered), `Order ${number} Delivered`,
        ])
    }
    for (const u of users) {
      await db.query('UPDATE "WalletOwner" SET "CreationDate" = $2 WHERE "Id" = $1', [u.id, ts(u.created)])
      await db.query('UPDATE "Addresss" SET "CreationDate" = $2 WHERE "UserId" = $1', [u.id, ts(u.created)])
      await db.query('UPDATE "Wallets" SET "CreationDate" = $2 WHERE "WalletOwnerId" = $1', [u.id, ts(u.created)])
      await db.query('UPDATE "Vehicles" SET "CreationDate" = $2 WHERE "UserId" = $1', [u.id, ts(u.created)])
    }
    for (const r of reviews) {
      await db.query('UPDATE "Reviews" SET "CreationDate" = $2 WHERE "Id" = $1', [r.id, ts(r.created)])
    }
    await db.query('COMMIT')
  })
}
