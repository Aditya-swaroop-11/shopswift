import { supabaseAdmin } from "../../lib/supabase";

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed",
    });
  }

  // Check if Supabase admin client exists
  if (!supabaseAdmin) {
    console.error("[API] supabaseAdmin is null");

    return res.status(500).json({
      error:
        "Supabase admin client not configured. Check SUPABASE_SERVICE_ROLE_KEY in .env.local",
    });
  }

  try {
    const order = req.body;

    if (!order) {
      return res.status(400).json({
        error: "Order data is missing",
      });
    }

    console.log("[API] Received order:", order);

    const { data, error } = await supabaseAdmin
      .from("orders")
      .insert([
        {
          order_id: order.id,
          user_id: "guest",
          items: order.items,
          total: order.total,
          address: order.address,
          payment_method: order.paymentMethod,
          status: order.status,
          placed_at: order.placedAt,
          tracking: order.tracking,
        },
      ])
      .select();

    if (error) {
      console.error("[API] Supabase Error:", error);

      return res.status(500).json({
        error: error.message,
      });
    }

    console.log("[API] Order inserted successfully:", data);

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.error("[API] Server Error:", err);

    return res.status(500).json({
      error: err.message,
    });
  }
}