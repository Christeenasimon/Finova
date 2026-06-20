const User = require('./User');
const Transaction = require('./Transaction');
const Budget = require('./Budget');
const SavingsGoal = require('./SavingsGoal');
const Investment = require('./Investment');
const Subscription = require('./Subscription');
const EMI = require('./EMI');
const AdminLog = require('./AdminLog');
const jsonDb = require('./jsonDb');

function createWrapper(modelName, mongooseModel) {
  return {
    find: (query) => {
      if (global.dbFallbackMode) {
        return jsonDb.find(modelName, query);
      }
      return mongooseModel.find(query);
    },
    findOne: (query) => {
      if (global.dbFallbackMode) {
        return jsonDb.findOne(modelName, query);
      }
      return mongooseModel.findOne(query);
    },
    findById: (id) => {
      if (global.dbFallbackMode) {
        return jsonDb.findById(modelName, id);
      }
      return mongooseModel.findById(id);
    },
    create: (data) => {
      if (global.dbFallbackMode) {
        return jsonDb.create(modelName, data);
      }
      return mongooseModel.create(data);
    },
    findByIdAndUpdate: (id, update, options) => {
      if (global.dbFallbackMode) {
        return jsonDb.findByIdAndUpdate(modelName, id, update, options);
      }
      return mongooseModel.findByIdAndUpdate(id, update, options);
    },
    findByIdAndDelete: (id) => {
      if (global.dbFallbackMode) {
        return jsonDb.findByIdAndDelete(modelName, id);
      }
      return mongooseModel.findByIdAndDelete(id);
    },
    countDocuments: (query) => {
      if (global.dbFallbackMode) {
        return jsonDb.countDocuments(modelName, query);
      }
      return mongooseModel.countDocuments(query);
    },
    // Supporting custom helpers that our controllers might need
    deleteOne: async (query) => {
      if (global.dbFallbackMode) {
        const found = await jsonDb.findOne(modelName, query);
        if (found) {
          return jsonDb.findByIdAndDelete(modelName, found._id);
        }
        return null;
      }
      return mongooseModel.deleteOne(query);
    },
    deleteMany: async (query) => {
      if (global.dbFallbackMode) {
        const found = await jsonDb.find(modelName, query);
        for (let doc of found) {
          await jsonDb.findByIdAndDelete(modelName, doc._id);
        }
        return { deletedCount: found.length };
      }
      return mongooseModel.deleteMany(query);
    }
  };
}

module.exports = {
  User: createWrapper('User', User),
  Transaction: createWrapper('Transaction', Transaction),
  Budget: createWrapper('Budget', Budget),
  SavingsGoal: createWrapper('SavingsGoal', SavingsGoal),
  Investment: createWrapper('Investment', Investment),
  Subscription: createWrapper('Subscription', Subscription),
  EMI: createWrapper('EMI', EMI),
  AdminLog: createWrapper('AdminLog', AdminLog)
};
