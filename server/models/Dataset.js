const mongoose = require('mongoose');

const datasetSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    originalName: {
      type: String,
      required: true,
    },
    fileType: {
      type: String,
      default: 'csv',
    },
    fileSize: {
      type: Number,
      default: 0,
    },
    rowCount: {
      type: Number,
      default: 0,
    },
    columnCount: {
      type: Number,
      default: 0,
    },
    columns: [
      {
        name: String,
        type: { type: String },
        nullCount: Number,
        uniqueCount: Number,
        min: mongoose.Schema.Types.Mixed,
        max: mongoose.Schema.Types.Mixed,
        mean: Number,
        median: Number,
        sum: Number,
        topValues: [
          {
            label: String,
            count: Number,
          },
        ],
      },
    ],
    summary: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    insights: {
      type: [String],
      default: [],
    },
    sampleRows: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
    analysis: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Dataset', datasetSchema);
