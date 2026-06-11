// AWS Lambda Function: seedProducts
// Run ONCE to populate DynamoDB with sample data
// After seeding, you can delete this Lambda

const { DynamoDBClient, PutItemCommand } = require("@aws-sdk/client-dynamodb");
const { marshall } = require("@aws-sdk/util-dynamodb");

const client = new DynamoDBClient({ region: "ap-south-1" });

const products = [
  { id: "1", name: "Premium Wireless Headphones", price: 2999, originalPrice: 4999, category: "Electronics", rating: 4.5, reviews: 128, badge: "Best Seller" },
  { id: "2", name: "Running Sneakers Pro", price: 1799, originalPrice: 2499, category: "Fashion", rating: 4.3, reviews: 95, badge: "New" },
  { id: "3", name: "Stainless Steel Water Bottle", price: 499, originalPrice: 799, category: "Home", rating: 4.7, reviews: 214, badge: "Top Rated" },
  { id: "4", name: "Mechanical Keyboard RGB", price: 3499, originalPrice: 4299, category: "Electronics", rating: 4.6, reviews: 73, badge: "Sale" },
  { id: "5", name: "Smartwatch Series X", price: 5999, originalPrice: 7999, category: "Electronics", rating: 4.5, reviews: 189, badge: "Best Seller" },
];

exports.handler = async () => {
  const results = [];

  for (const product of products) {
    const command = new PutItemCommand({
      TableName: "shopswift-products",
      Item: marshall(product),
    });
    await client.send(command);
    results.push(`Seeded: ${product.name}`);
  }

  return {
    statusCode: 200,
    body: JSON.stringify({ message: "Seeded successfully", results }),
  };
};
