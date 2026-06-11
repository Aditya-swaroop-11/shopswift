import dotenv from "dotenv";
import { createClient } from '@supabase/supabase-js';
import products from "../data/products.js";

dotenv.config({ path: ".env.local" });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    'Missing Supabase env variables for seeding. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.'
  );
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function uploadProducts() {
  const mappedProducts = products.map(({ originalPrice, ...product }) => ({
    ...product,
    original_price: originalPrice,
  }));

  const { data, error } = await supabase
    .from("products")
    .insert(mappedProducts);

  if (error) {
    console.log(error);
  } else {
    console.log("Uploaded successfully");
    console.log(data);
  }
}

uploadProducts();