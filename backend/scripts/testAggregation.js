require("dotenv").config();

const { connectDB, getClient } = require("../config/db");

async function testAggregation() {
  try {
    const db = await connectDB();

    const result = await db
      .collection("celestialObjects")
      .aggregate([
        {
          $match: { isSynthetic: true }
        },
        {
          $group: {
            _id: "$type",
            total: { $sum: 1 }
          }
        },
        {
          $sort: { total: -1 }
        }
      ])
      .toArray();

    console.table(result);

    const total = result.reduce(
      (sum, item) => sum + item.total,
      0
    );

    console.log("Total Objects:", total);

    if (total === 10000 && result.length === 6) {
      console.log("AGGREGATION TEST PASSED");
    } else {
      console.log("AGGREGATION TEST FAILED");
    }

  } catch (error) {
    console.log("Error:", error.message);
  } finally {
    await getClient()?.close();
  }
}

testAggregation();