import dotenv from 'dotenv'
import { createClient } from '@supabase/supabase-js'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase env variables for seeding orders. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.')
}

const supabase = createClient(supabaseUrl, supabaseKey)

const sampleOrders = [
  {
    id: 'SS' + Date.now(),
    items: [
      { id: 1, name: 'Premium Wireless Headphones', qty: 1, price: 2999, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop' },
      { id: 2, name: 'Running Sneakers Pro', qty: 1, price: 1799, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop' }
    ],
    total: 4798,
    address: {
      name: 'Test User',
      phone: '9999999999',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400001'
    },
    paymentMethod: 'Card',
    status: 'Confirmed',
    placedAt: new Date().toISOString(),
    tracking: [
      { status: 'Order Placed', time: new Date().toISOString(), done: true },
      { status: 'Processing', time: null, done: false },
      { status: 'Shipped', time: null, done: false },
      { status: 'Out for Delivery', time: null, done: false },
      { status: 'Delivered', time: null, done: false }
    ]
  }
]

async function seedOrders() {
  const { data, error } = await supabase
    .from('orders')
    .insert(sampleOrders)

  if (error) {
    console.error('Failed seeding orders:', error)
    return
  }

  console.log('Seeded orders successfully')
  console.log(data)
}

seedOrders().catch((err) => {
  console.error(err)
  process.exit(1)
})
