const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, GetCommand, PutCommand, QueryCommand, UpdateCommand, ScanCommand } = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({ region: process.env.AWS_REGION || 'us-east-1' });
const docClient = DynamoDBDocumentClient.from(client);

const TABLES = {
  USERS: process.env.DYNAMODB_USERS_TABLE || 'heartguard-users',
  HEALTH: process.env.DYNAMODB_HEALTH_TABLE || 'heartguard-health-data',
  PREDICTIONS: process.env.DYNAMODB_PREDICTIONS_TABLE || 'heartguard-predictions',
};

// Helper functions to mimic SQL-like interface
const dynamodb = {
  // Get user by ID
  async getUserById(userId) {
    const command = new GetCommand({
      TableName: TABLES.USERS,
      Key: { id: userId },
    });
    const result = await docClient.send(command);
    return result.Item || null;
  },

  // Get user by email
  async getUserByEmail(email) {
    const command = new QueryCommand({
      TableName: TABLES.USERS,
      IndexName: 'email-index',
      KeyConditionExpression: 'email = :email',
      ExpressionAttributeValues: {
        ':email': email,
      },
    });
    const result = await docClient.send(command);
    return result.Items && result.Items.length > 0 ? result.Items[0] : null;
  },

  // Create user
  async createUser(userData) {
    const command = new PutCommand({
      TableName: TABLES.USERS,
      Item: {
        ...userData,
        created_at: new Date().toISOString(),
      },
    });
    await docClient.send(command);
    return userData;
  },

  // Update user
  async updateUser(userId, updates) {
    const updateExpressions = [];
    const expressionAttributeNames = {};
    const expressionAttributeValues = {};

    Object.keys(updates).forEach((key, index) => {
      updateExpressions.push(`#attr${index} = :val${index}`);
      expressionAttributeNames[`#attr${index}`] = key;
      expressionAttributeValues[`:val${index}`] = updates[key];
    });

    const command = new UpdateCommand({
      TableName: TABLES.USERS,
      Key: { id: userId },
      UpdateExpression: `SET ${updateExpressions.join(', ')}`,
      ExpressionAttributeNames: expressionAttributeNames,
      ExpressionAttributeValues: expressionAttributeValues,
      ReturnValues: 'ALL_NEW',
    });

    const result = await docClient.send(command);
    return result.Attributes;
  },

  // Create health reading
  async createHealthReading(readingData) {
    const command = new PutCommand({
      TableName: TABLES.HEALTH,
      Item: {
        ...readingData,
        recorded_at: readingData.recorded_at || new Date().toISOString(),
      },
    });
    await docClient.send(command);
    return readingData;
  },

  // Get latest health reading for user
  async getLatestHealthReading(userId) {
    const command = new QueryCommand({
      TableName: TABLES.HEALTH,
      IndexName: 'user_id-index',
      KeyConditionExpression: 'user_id = :userId',
      ExpressionAttributeValues: {
        ':userId': userId,
      },
      ScanIndexForward: false, // Descending order
      Limit: 1,
    });
    const result = await docClient.send(command);
    return result.Items && result.Items.length > 0 ? result.Items[0] : null;
  },

  // Get health readings for user (with limit)
  async getHealthReadings(userId, limit = 7) {
    const command = new QueryCommand({
      TableName: TABLES.HEALTH,
      IndexName: 'user_id-index',
      KeyConditionExpression: 'user_id = :userId',
      ExpressionAttributeValues: {
        ':userId': userId,
      },
      ScanIndexForward: false,
      Limit: limit,
    });
    const result = await docClient.send(command);
    return result.Items || [];
  },

  // Get health summary (last 7 days)
  async getHealthSummary(userId) {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const sevenDaysAgoISO = sevenDaysAgo.toISOString();

    const command = new QueryCommand({
      TableName: TABLES.HEALTH,
      IndexName: 'user_id-index',
      KeyConditionExpression: 'user_id = :userId AND recorded_at > :sevenDaysAgo',
      ExpressionAttributeValues: {
        ':userId': userId,
        ':sevenDaysAgo': sevenDaysAgoISO,
      },
    });

    const result = await docClient.send(command);
    const readings = result.Items || [];

    if (readings.length === 0) {
      return {
        avg_resting_hr: null,
        avg_max_hr: null,
        avg_hrv: null,
        avg_spo2: null,
        avg_sleep_hours: null,
        avg_sleep_quality: null,
        avg_daily_steps: null,
        total_readings: 0,
      };
    }

    const sum = readings.reduce((acc, r) => ({
      resting_heart_rate: acc.resting_heart_rate + (r.resting_heart_rate || 0),
      max_heart_rate: acc.max_heart_rate + (r.max_heart_rate || 0),
      hrv: acc.hrv + (r.hrv || 0),
      spo2: acc.spo2 + (r.spo2 || 0),
      sleep_hours: acc.sleep_hours + (r.sleep_hours || 0),
      sleep_quality: acc.sleep_quality + (r.sleep_quality || 0),
      daily_steps: acc.daily_steps + (r.daily_steps || 0),
    }), {
      resting_heart_rate: 0,
      max_heart_rate: 0,
      hrv: 0,
      spo2: 0,
      sleep_hours: 0,
      sleep_quality: 0,
      daily_steps: 0,
    });

    const count = readings.length;

    return {
      avg_resting_hr: sum.resting_heart_rate / count,
      avg_max_hr: sum.max_heart_rate / count,
      avg_hrv: sum.hrv / count,
      avg_spo2: sum.spo2 / count,
      avg_sleep_hours: sum.sleep_hours / count,
      avg_sleep_quality: sum.sleep_quality / count,
      avg_daily_steps: sum.daily_steps / count,
      total_readings: count,
    };
  },

  // Create prediction
  async createPrediction(predictionData) {
    const command = new PutCommand({
      TableName: TABLES.PREDICTIONS,
      Item: {
        ...predictionData,
        created_at: predictionData.created_at || new Date().toISOString(),
      },
    });
    await docClient.send(command);
    return predictionData;
  },

  // Get latest prediction for user
  async getLatestPrediction(userId) {
    const command = new QueryCommand({
      TableName: TABLES.PREDICTIONS,
      IndexName: 'user_id-index',
      KeyConditionExpression: 'user_id = :userId',
      ExpressionAttributeValues: {
        ':userId': userId,
      },
      ScanIndexForward: false,
      Limit: 1,
    });
    const result = await docClient.send(command);
    return result.Items && result.Items.length > 0 ? result.Items[0] : null;
  },

  // Get prediction history
  async getPredictionHistory(userId, limit = 30, offset = 0) {
    const command = new QueryCommand({
      TableName: TABLES.PREDICTIONS,
      IndexName: 'user_id-index',
      KeyConditionExpression: 'user_id = :userId',
      ExpressionAttributeValues: {
        ':userId': userId,
      },
      ScanIndexForward: false,
      Limit: limit + offset,
    });
    const result = await docClient.send(command);
    const items = result.Items || [];
    return items.slice(offset, offset + limit);
  },

  // Get prediction stats
  async getPredictionStats(userId) {
    const command = new QueryCommand({
      TableName: TABLES.PREDICTIONS,
      IndexName: 'user_id-index',
      KeyConditionExpression: 'user_id = :userId',
      ExpressionAttributeValues: {
        ':userId': userId,
      },
    });
    const result = await docClient.send(command);
    const predictions = result.Items || [];

    if (predictions.length === 0) {
      return {
        total_predictions: 0,
        low_count: 0,
        medium_count: 0,
        high_count: 0,
        avg_risk_score: null,
        last_checked: null,
      };
    }

    const stats = predictions.reduce((acc, p) => {
      acc.total_predictions++;
      if (p.risk_level === 'Low') acc.low_count++;
      if (p.risk_level === 'Medium') acc.medium_count++;
      if (p.risk_level === 'High') acc.high_count++;
      acc.total_risk_score += p.risk_score || 0;
      return acc;
    }, {
      total_predictions: 0,
      low_count: 0,
      medium_count: 0,
      high_count: 0,
      total_risk_score: 0,
    });

    const sortedByDate = predictions.sort((a, b) => 
      new Date(b.created_at) - new Date(a.created_at)
    );

    return {
      total_predictions: stats.total_predictions,
      low_count: stats.low_count,
      medium_count: stats.medium_count,
      high_count: stats.high_count,
      avg_risk_score: stats.total_risk_score / stats.total_predictions,
      last_checked: sortedByDate[0].created_at,
    };
  },

  // Get prediction count for user
  async getPredictionCount(userId) {
    const command = new QueryCommand({
      TableName: TABLES.PREDICTIONS,
      IndexName: 'user_id-index',
      KeyConditionExpression: 'user_id = :userId',
      ExpressionAttributeValues: {
        ':userId': userId,
      },
      Select: 'COUNT',
    });
    const result = await docClient.send(command);
    return result.Count || 0;
  },

  // Get health reading by ID
  async getHealthReadingById(readingId) {
    const command = new GetCommand({
      TableName: TABLES.HEALTH,
      Key: { id: readingId },
    });
    const result = await docClient.send(command);
    return result.Item || null;
  },
};

module.exports = dynamodb;
