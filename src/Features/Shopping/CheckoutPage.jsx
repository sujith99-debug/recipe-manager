import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useShoppingCart } from '../../hooks/useShoppingStore';
import Breadcrumb from '../../components/Breadcrumb/Breadcrumb';
import Footer from '../../components/Footer/Footer';
import '../../styles/CheckoutPage.css';

/**
 * CheckoutPage Component
 * 
 * Complete checkout flow with comprehensive order management
 * 
 * Layout:
 * - Left side: Shipping information and delivery/payment options
 * - Right side: Order summary with cart items and total
 * 
 * Key Features:
 * - Shipping address input with validation
 * - Delivery option selection (Standard $5 or Express $15)
 * - Payment method selection (currently Wallet only)
 * - Cart item management (adjust quantity, remove items)
 * - Order summary with pricing breakdown
 * - Form validation before order placement
 * - Order persistence to localStorage
 * - Auto-redirects to confirmation on successful order
 * 
 * State Management:
 * - Shipping address: User's delivery address
 * - Delivery option: "standard" or "express" with corresponding costs
 * - Payment method: "wallet" (extensible for other methods)
 * - Cart items: Retrieved from shopping store with add/remove/update functionality
 * 
 * Validation Rules:
 * - Shipping address must not be empty
 * - Wallet must have sufficient balance for order total
 * 
 * @component
 * @returns {JSX.Element} Checkout page with form and order summary
 */
export default function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, removeFromCart, updateQuantity, getCartTotal, clearCart } = useShoppingCart();

  // Form state for checkout process
  const [shippingAddress, setShippingAddress] = useState('');
  const [deliveryOption, setDeliveryOption] = useState('standard');
  const [paymentMethod, setPaymentMethod] = useState('wallet');
  const [walletAmount] = useState(4850.00);
  const [orderPlaced, setOrderPlaced] = useState(false);

  // Calculate total cost including shipping
  const subtotal = getCartTotal();
  const shippingCost = deliveryOption === 'express' ? 15.00 : 5.00;
  const total = subtotal + shippingCost;

  /**
   * Remove a product from the cart
   * @param {string} id - Product ID to remove
   */
  const handleRemoveItem = (id) => {
    removeFromCart(id);
  };

  /**
   * Update the quantity of a cart item
   * Automatically removes item if quantity becomes <= 0
   * 
   * @param {string} id - Product ID
   * @param {number} quantity - New quantity value
   */
  const handleQuantityChange = (id, quantity) => {
    if (quantity > 0) {
      updateQuantity(id, quantity);
    } else {
      removeFromCart(id);
    }
  };

  /**
   * Process order placement
   * 
   * Validation:
   * - Ensures shipping address is provided
   * - Validates wallet has sufficient funds
   * 
   * On success:
   * - Creates order object with all details
   * - Persists order to localStorage for order history
   * - Clears shopping cart
   * - Navigates to order confirmation page
   */
  const handlePlaceOrder = () => {
    // Validate shipping address is not empty or whitespace
    if (!shippingAddress.trim()) {
      alert('Please enter a shipping address');
      return;
    }

    // Validate payment method has sufficient funds
    if (paymentMethod === 'wallet' && walletAmount < total) {
      alert('Insufficient wallet balance');
      return;
    }

    // Construct complete order object
    const order = {
      id: `ORD-${Date.now()}`,
      items: cart,
      subtotal,
      shippingCost,
      total,
      shippingAddress,
      deliveryOption,
      paymentMethod,
      placedAt: new Date().toISOString(),
    };

    // Persist to order history in localStorage
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));

    // Store current order for confirmation page display
    localStorage.setItem('currentOrder', JSON.stringify(order));

    // Clear shopping cart
    clearCart();

    // Navigate to order confirmation
    navigate('/shopping/confirmation');
  };

  /**
   * Render empty cart state
   * Shown when user navigates to checkout with no items in cart
   */
  if (cart.length === 0 && !orderPlaced) {
    return (
      <main className="checkout-main">
        <div className="checkout-container">
          <Breadcrumb />
          <div className="empty-cart-container">
            <p className="empty-cart-emoji">🛒</p>
            <h2 className="empty-cart-message">
              Your cart is empty
            </h2>
            <button
              onClick={() => navigate('/shopping')}
              className="empty-cart-button"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </main>
    );
  }

  /**
   * Render main checkout form with order summary
   */
  return (
    <main className="checkout-main">
      <div className="checkout-container">
        <Breadcrumb />

        {/* Page Header */}
        <div className="checkout-header" style={{marginTop:16}}>
          <h1>🛒 Checkout</h1>
        </div>

        {/* Two-Column Layout: Form (Left) + Summary (Right) */}
        <div className="checkout-grid">
          {/* ===== LEFT COLUMN: CHECKOUT FORM ===== */}
          <div className="checkout-form-section">
            {/* ===== SHIPPING SECTION ===== */}
            <div className="checkout-card shipping-section">
              <h2>🚚 Shipping</h2>
              <p>
                Manage all the shipping addresses you want. This way you won't have to enter the shipping address manually with every order.
              </p>

              {/* Address Input Field */}
              <div className="address-input-group">
                <label htmlFor="shipping-address">
                  Shipping Address
                </label>
                <textarea
                  id="shipping-address"
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Enter your full shipping address..."
                  className="address-textarea"
                />
              </div>

              {/* Delivery Option Selection */}
              <h3>⏱️ Delivery Options</h3>
              <div className="delivery-options-container">
                {/* Standard Delivery Option */}
                <label
                  className={`delivery-option-label ${deliveryOption === 'standard' ? 'active' : ''}`}
                >
                  <input
                    type="radio"
                    name="delivery"
                    value="standard"
                    checked={deliveryOption === 'standard'}
                    onChange={(e) => setDeliveryOption(e.target.value)}
                  />
                  <div className="delivery-option-content">
                    <p>Standard Delivery</p>
                    <p>2-3 business days - $5.00</p>
                  </div>
                </label>

                {/* Express Delivery Option */}
                <label
                  className={`delivery-option-label ${deliveryOption === 'express' ? 'active' : ''}`}
                >
                  <input
                    type="radio"
                    name="delivery"
                    value="express"
                    checked={deliveryOption === 'express'}
                    onChange={(e) => setDeliveryOption(e.target.value)}
                  />
                  <div className="delivery-option-content">
                    <p>Express Delivery</p>
                    <p>1 business day - $15.00</p>
                  </div>
                </label>
              </div>
            </div>

            {/* ===== PAYMENT SECTION ===== */}
            <div className="checkout-card payment-section">
              <h2>💳 Payment</h2>

              {/* Wallet Payment Option */}
              <label
                className={`payment-method-label ${paymentMethod === 'wallet' ? 'active' : ''}`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="wallet"
                  checked={paymentMethod === 'wallet'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <div className="payment-method-content">
                  <p>Wallet</p>
                  <p>
                    Pay ${walletAmount.toFixed(2)} of available $4850.00
                  </p>
                </div>
              </label>

              {/* Insufficient Balance Warning */}
              {paymentMethod === 'wallet' && walletAmount < total && (
                <div className="checkout-alert-warning">
                  <p>
                    ⚠️ Insufficient balance. Your wallet has ${walletAmount.toFixed(2)} but order total is ${total.toFixed(2)}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* ===== RIGHT COLUMN: ORDER SUMMARY ===== */}
          <div className="order-summary-section">
            {/* ===== CART ITEMS DISPLAY ===== */}
            <div className="cart-items-card">
              <h3>📦 Items ({cart.length})</h3>

              <div className="cart-items-list">
                {cart.map(item => (
                  <div key={item.id} className="cart-item">
                    {/* Product Image */}
                    <img
                      src={item.image}
                      alt={item.name}
                      className="cart-item-image"
                      onError={(e) => e.target.src = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2260%22 height=%2260%22%3E%3Crect fill=%22%23e2e8f0%22 width=%2260%22 height=%2260%22/%3E%3Ctext x=%2230%22 y=%2230%22 font-size=%2230%22 text-anchor=%22middle%22 dy=%22.3em%22 fill=%22%23cbd5e1%22%3E🛒%3C/text%3E%3C/svg%3E'}
                    />

                    {/* Item Details */}
                    <div className="cart-item-content">
                      <p className="cart-item-name">{item.name}</p>
                      <p className="cart-item-price">
                        ${item.price.toFixed(2)} × {item.quantity}
                      </p>

                      {/* Quantity Controls */}
                      <div className="quantity-controls">
                        {/* Decrease Quantity Button */}
                        <button
                          onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                          className="quantity-button"
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>

                        {/* Quantity Input */}
                        <input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => handleQuantityChange(item.id, parseInt(e.target.value) || 1)}
                          className="quantity-input"
                          min="1"
                          aria-label="Item quantity"
                        />

                        {/* Increase Quantity Button */}
                        <button
                          onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                          className="quantity-button"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>

                        {/* Remove Item Button */}
                        <button
                          onClick={() => handleRemoveItem(item.id)}
                          className="remove-item-button"
                          aria-label="Remove item from cart"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ===== ORDER SUMMARY & CHECKOUT ===== */}
            <div className="order-details-card">
              <h3>Order Details</h3>

              {/* Price Breakdown */}
              <div className="order-summary-items">
                {/* Subtotal */}
                <div className="order-summary-row">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>

                {/* Shipping Cost */}
                <div className="order-summary-row">
                  <span>Shipping</span>
                  <span>${shippingCost.toFixed(2)}</span>
                </div>

                {/* Total Amount */}
                <div className="order-summary-total">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>

              {/* Place Order Button */}
              <button
                onClick={handlePlaceOrder}
                disabled={!shippingAddress.trim() || (paymentMethod === 'wallet' && walletAmount < total)}
                className="place-order-button"
                aria-label="Place order and proceed to confirmation"
              >
                🛒 Place Order
              </button>

              {/* Continue Shopping Button */}
              <button
                onClick={() => navigate('/shopping')}
                className="continue-shopping-button"
                aria-label="Return to shopping page"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Page Footer */}
      <Footer />
    </main>
  );
}
