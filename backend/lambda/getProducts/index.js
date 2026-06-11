// AWS Lambda Function: getProducts
// Deploy this at: AWS Lambda > Create Function > Node.js 18.x
// Add API Gateway trigger (HTTP API, GET /products)

const { DynamoDBClient, ScanCommand } = require("@aws-sdk/client-dynamodb");
const { unmarshall } = require("@aws-sdk/util-dynamodb");

const client = new DynamoDBClient({ region: "ap-south-1" });

exports.handler = async (event) => {
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
  };

  try {
    const { queryStringParameters } = event;
    const params = { TableName: "shopswift-products" };

    // Filter by category if provided
    if (queryStringParameters?.category) {
      params.FilterExpression = "category = :cat";
      params.ExpressionAttributeValues = {
        ":cat": { S: queryStringParameters.category },
      };
    }

    const command = new ScanCommand(params);
    const result = await client.send(command);
    const products = result.Items.map((item) => unmarshall(item));

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, products, count: products.length }),
    };
  } catch (error) {
    console.error("Error:", error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ success: false, error: error.message }),
    };
  }
};
