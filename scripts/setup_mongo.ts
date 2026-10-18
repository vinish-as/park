import { MongoClient } from 'mongodb';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
const DB_NAME = 'smart_parking';

async function emptyDatabase() {
  console.log(`Connecting to MongoDB at: ${MONGODB_URI}...`);
  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    console.log(' Connected to MongoDB Server successfully!');

    const db = client.db(DB_NAME);
    console.log(` Active Database: "${DB_NAME}"`);

    const collections = ['entries', 'slot_status', 'booking', 'vehicles'];

    // Ensure collections exist in Compass
    const existingCols = (await db.listCollections().toArray()).map((c) => c.name);
    for (const name of collections) {
      if (!existingCols.includes(name)) {
        await db.createCollection(name);
        console.log(` Created empty collection: "${name}"`);
      }
    }

    // Empty every collection as requested: "give every database empty"
    for (const name of collections) {
      const delRes = await db.collection(name).deleteMany({});
      console.log(` [Empty] Collection "${name}" cleared (deleted ${delRes.deletedCount} documents). Now 0 documents.`);
    }

    console.log('\nVerified collections in database "smart_parking":');
    for (const name of collections) {
      const count = await db.collection(name).countDocuments();
      console.log(`  - ${name}: ${count} documents (EMPTY)`);
    }

    console.log('\n All database collections in "smart_parking" are now completely EMPTY.');
    console.log('Real-time data added to "entries" will dynamically display in Slots 1-4.');
  } catch (error) {
    console.error(' Error clearing MongoDB database:', error);
    process.exit(1);
  } finally {
    await client.close();
  }
}

emptyDatabase();
