import dotenv from 'dotenv'
import { createClient } from '@supabase/supabase-js'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase env variables for check script. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.')
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function checkTable(name) {
  const { data, error } = await supabase
    .from(name)
    .select('*')
    .limit(5)

  if (error) {
    console.log(`Table ${name}:`, error.message)
    return
  }

  console.log(`Table ${name} rows:`, data.length)
  console.log(JSON.stringify(data, null, 2))
}

async function main() {
  console.log('Checking Supabase tables...')
  await checkTable('products')
  await checkTable('orders')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
