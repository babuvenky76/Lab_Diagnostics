require('dotenv').config({ path: require('path').resolve(__dirname, '..', '.env') });
const { MongoClient, ObjectId } = require('mongodb');
const fs = require('fs').promises;
const path = require('path');
const bcrypt = require('bcryptjs');

// Collection mapping
const COLLECTION_MAPPING = {
  'users': 'patients'  // map users.json content to patients collection
};

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('\x1b[31mError: MONGODB_URI environment variable is not set\x1b[0m');
  console.log('Make sure you have:');
  console.log('1. Created a .env file in the root directory');
  console.log('2. Added your MongoDB connection string as MONGODB_URI');
  process.exit(1);
}

const COLLECTIONS = [
  'users',  // will be mapped to patients collection
  'packages',
  'bookings',
  'reports',
  'feedback',
  'payments',
  'reportComparisons'
];

async function loadSampleData() {
  const client = new MongoClient(uri);
  
  try {
    console.log('🔄 Connecting to MongoDB...');
    await client.connect();
    console.log('✅ Connected to MongoDB Atlas');

    const db = client.db();
    console.log(`📦 Using database: ${db.databaseName}`);

    for (const collection of COLLECTIONS) {
      try {
        // Get source and target collection names
        const sourceCollection = collection;
        const targetCollection = COLLECTION_MAPPING[collection] || collection;
        
        // Read the JSON file
        const filePath = path.join(__dirname, '..', 'Sample Data', 'mongodb', `${sourceCollection}.json`);
        console.log(`\n📝 Processing ${sourceCollection} -> ${targetCollection}...`);
        
        let fileContent;
        try {
          fileContent = await fs.readFile(filePath, 'utf8');
        } catch (err) {
          console.log(`⚠️  Skipping ${collection}: File not found`);
          continue;
        }

        let data;
        try {
          data = JSON.parse(fileContent);
          // Handle both array format and wrapped format
          const documents = Array.isArray(data) ? data : data[collection];
          if (!documents) {
            throw new Error('Invalid data format');
          }

          // Transform documents
          const transformedDocs = await Promise.all(documents.map(async doc => {
            const transformed = { ...doc };
            
            // Transform root _id
            if (transformed._id && transformed._id.$oid) {
              transformed._id = new ObjectId(transformed._id.$oid);
            }
            
            // Transform any nested ObjectIds
            Object.keys(transformed).forEach(key => {
              if (transformed[key] && transformed[key].$oid) {
                transformed[key] = new ObjectId(transformed[key].$oid);
              }
            });
            
            // Hash password if this is a user/patient document
            if ((collection === 'users' || collection === 'patients') && transformed.password) {
              transformed.password = await bcrypt.hash(transformed.password, 10);
            }
            
            return transformed;
          }));

          // Clear existing data
          await db.collection(targetCollection).deleteMany({});
          console.log(`🗑️  Cleared existing ${targetCollection} data`);
          
          // Insert new data
          const result = await db.collection(targetCollection).insertMany(transformedDocs);
          console.log(`✅ Inserted ${result.insertedCount} documents into ${targetCollection}`);
          
        } catch (err) {
          console.error(`❌ Error processing ${collection}:`, err.message);
          continue;
        }
      } catch (err) {
        console.error(`❌ Failed to process ${collection}:`, err.message);
        continue;
      }
    }

    console.log('\n✨ Sample data load completed successfully!');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  } finally {
    await client.close();
    console.log('📡 Database connection closed');
  }
}

// Run the script
loadSampleData().catch(err => {
  console.error(err);
  process.exit(1);
});
