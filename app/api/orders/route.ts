import { NextResponse } from 'next/server'
import { generateOrderNumber } from '@/lib/utils'
import { createClient, createAdminClient } from '@/lib/supabase/server'
import { Resend } from 'resend'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    const adminSupabase = createAdminClient()

    const body = await request.json()
    const { items, delivery, subtotal, delivery_fee, total, notes } = body

    if (!items || items.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Your cart is empty.' },
        { status: 400 }
      )
    }

    if (!delivery || !delivery.full_name || !delivery.phone) {
      return NextResponse.json(
        { success: false, error: 'Full name and phone number are required.' },
        { status: 400 }
      )
    }

    // Generate unique order number
    const order_number = generateOrderNumber()

    // 1. Insert order into orders table
    const { data: order, error: orderError } = await adminSupabase
      .from('orders')
      .insert({
        order_number,
        user_id: user ? user.id : null,
        full_name: delivery.full_name,
        phone: delivery.phone,
        province: delivery.province,
        city: delivery.city,
        building: delivery.building,
        area: delivery.area || null,
        colony: delivery.colony || null,
        full_address: delivery.full_address || null,
        delivery_label: delivery.delivery_label || 'HOME',
        subtotal,
        delivery_fee,
        total,
        payment_method: 'COD',
        order_status: 'pending',
        payment_status: 'pending',
        notes: notes || null,
      })
      .select('id')
      .single()

    if (orderError) {
      console.error('Database order insert error:', orderError)
      return NextResponse.json(
        { success: false, error: `Failed to create order: ${orderError.message}` },
        { status: 500 }
      )
    }

    // 2. Insert items into order_items table
    const orderItems = items.map((item: any) => ({
      order_id: order.id,
      product_id: item.product.id,
      product_name: item.product.name,
      product_image: item.product.images?.[0] || null,
      quantity: item.quantity,
      unit_price: item.product.price,
      total_price: item.product.price * item.quantity,
    }))

    const { error: itemsError } = await adminSupabase
      .from('order_items')
      .insert(orderItems)

    if (itemsError) {
      console.error('Database order items insert error:', itemsError)
      // Since order is created, we don't necessarily abort, but we report it
    }

    // 2.5 Deduct stock quantities
    try {
      for (const item of items) {
        const qty = item.quantity;
        const productId = item.product.id;
        const variationId = item.product.variationId;

        if (variationId) {
          // Deduct from variation
          const { data: v } = await adminSupabase
            .from('product_variations')
            .select('stock_quantity')
            .eq('id', variationId)
            .single()
            
          if (v) {
            await adminSupabase
              .from('product_variations')
              .update({ stock_quantity: Math.max(0, v.stock_quantity - qty) })
              .eq('id', variationId)

            // Also deduct from main product stock to keep totals in sync
            const { data: p } = await adminSupabase
              .from('products')
              .select('stock_quantity')
              .eq('id', productId)
              .single()
              
            if (p) {
              await adminSupabase
                .from('products')
                .update({ stock_quantity: Math.max(0, p.stock_quantity - qty) })
                .eq('id', productId)
            }
          }
        } else {
          // Deduct from main product
          const { data: p } = await adminSupabase
            .from('products')
            .select('stock_quantity')
            .eq('id', productId)
            .single()
            
          if (p) {
            await adminSupabase
              .from('products')
              .update({ stock_quantity: Math.max(0, p.stock_quantity - qty) })
              .eq('id', productId)
          }
        }
      }
    } catch (stockErr) {
      console.error('Stock deduction error:', stockErr);
    }

    // 3. Send confirmation email via Resend if key is available
    if (process.env.RESEND_API_KEY) {
      try {
        const resend = new Resend(process.env.RESEND_API_KEY)
        const recipientEmail = user?.email || 'customer@garrisonstore.pk'

        await resend.emails.send({
          from: 'Garrison Store <orders@garrisonstore.pk>',
          to: recipientEmail,
          subject: `Order Confirmed — ${order_number}`,
          html: `
            <div style="font-family: sans-serif; padding: 20px; max-width: 600px;">
              <h1 style="color: #2D5016;">Thank you for your order!</h1>
              <p>Your order <strong>${order_number}</strong> has been placed successfully.</p>
              <p>Our team will call you shortly on <strong>${delivery.phone}</strong> to confirm your delivery details.</p>
              <p><strong>Subtotal:</strong> Rs. ${subtotal.toLocaleString()}</p>
              <p><strong>Delivery Fee:</strong> Rs. ${delivery_fee.toLocaleString()}</p>
              <h3 style="color: #E8772E;">Total: Rs. ${total.toLocaleString()}</h3>
              <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
              <p style="font-size: 12px; color: #888;">Garrison Store Pakistan · Nationwide Cash on Delivery</p>
            </div>
          `
        })
      } catch (emailErr) {
        console.error('Email notification failed:', emailErr)
      }
    }

    return NextResponse.json({
      success: true,
      order_number,
      message: 'Order placed successfully',
    })
  } catch (error: any) {
    console.error('Order creation handler error:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create order' },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({ message: 'Orders API Endpoint' })
}
