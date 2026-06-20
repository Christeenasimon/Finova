const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '../data');

// Create database directory if it does not exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function getFilePath(modelName) {
  return path.join(DATA_DIR, `${modelName.toLowerCase()}s.json`);
}

function readData(modelName) {
  const filePath = getFilePath(modelName);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify([]));
    return [];
  }
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(content || '[]');
  } catch (err) {
    console.error(`Error reading ${modelName} database, resetting:`, err);
    return [];
  }
}

function writeData(modelName, data) {
  const filePath = getFilePath(modelName);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

function generateId() {
  return Math.random().toString(36).substring(2, 9) + Date.now().toString(36);
}

// Mimics basic MongoDB query mechanics
const jsonDb = {
  find: async (modelName, query = {}) => {
    let list = readData(modelName);
    return list.filter(item => {
      for (let key in query) {
        // Simple comparison
        if (query[key] !== undefined && item[key] !== query[key]) {
          // Check for objectId/ref string matching
          if (typeof query[key] === 'object' && query[key] !== null && query[key].toString) {
            if (item[key] !== query[key].toString()) return false;
          } else {
            return false;
          }
        }
      }
      return true;
    });
  },

  findOne: async (modelName, query = {}) => {
    const list = await jsonDb.find(modelName, query);
    return list[0] || null;
  },

  findById: async (modelName, id) => {
    const list = readData(modelName);
    return list.find(item => item._id === id || item._id === id.toString()) || null;
  },

  create: async (modelName, data) => {
    const list = readData(modelName);
    const newDoc = {
      _id: generateId(),
      createdAt: new Date().toISOString(),
      ...data
    };
    list.push(newDoc);
    writeData(modelName, list);
    return newDoc;
  },

  findByIdAndUpdate: async (modelName, id, update, options = {}) => {
    const list = readData(modelName);
    const idx = list.findIndex(item => item._id === id || item._id === id.toString());
    if (idx === -1) return null;

    // Handle Mongoose-style $set or direct update
    let updatedFields = update.$set || update;
    list[idx] = { ...list[idx], ...updatedFields };
    writeData(modelName, list);
    return list[idx];
  },

  findByIdAndDelete: async (modelName, id) => {
    const list = readData(modelName);
    const idx = list.findIndex(item => item._id === id || item._id === id.toString());
    if (idx === -1) return null;
    const deleted = list.splice(idx, 1)[0];
    writeData(modelName, list);
    return deleted;
  },

  countDocuments: async (modelName, query = {}) => {
    const list = await jsonDb.find(modelName, query);
    return list.length;
  }
};

module.exports = jsonDb;
