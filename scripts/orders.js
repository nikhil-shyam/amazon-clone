import { orders } from "../data/orders.js"
import dayjs from 'https://unpkg.com/supersimpledev@8.5.0/dayjs/esm/index.js';
import formatCurrency from '../scripts/utils/money.js';
import { getProduct, loadProductsFetch } from "../data/products.js";
import { addToCart, calculateCartQuantity } from "../data/cart.js";

loadPage();

async function loadPage() {
  try {
    await loadProductsFetch();

    renderOrdersPage();
  } catch(error) {
    console.log('Unexpected error. Please try again later.');
  }

  document.querySelector('.js-cart-quantity')
    .innerHTML = calculateCartQuantity();
}

function buyAgainMessage(button) {
  clearTimeout(button.buyAgainTimeoutId);

  button.classList.add('added-to-cart');

  button.buyAgainTimeoutId = setTimeout(() => {
    button.classList.remove('added-to-cart');
  }, 2000);
}

function renderOrdersPage() {
  document.querySelector('.js-orders-grid')
    .innerHTML = generateOrdersHTML();

  document.querySelectorAll('.js-buy-again')
    .forEach((button) => {
      button.addEventListener('click', () => {
        const { productId } = button.dataset;

        buyAgainMessage(button);

        addToCart(productId);

        document.querySelector('.js-cart-quantity')
          .innerHTML = calculateCartQuantity();
      });
    });


  function generateOrdersHTML() {
    let html = '';

    orders.forEach((order) => {
      const orderDate = dayjs(order.orderTime).format('MMMM D');

      html += `
        <div class="order-container">
          <div class="order-header">
            <div class="order-header-left-section">
              <div class="order-date">
                <div class="order-header-label">Order Placed:</div>
                <div>${orderDate}</div>
              </div>
              <div class="order-total">
                <div class="order-header-label">Total:</div>
                <div>$${formatCurrency(order.totalCostCents)}</div>
              </div>
            </div>
    
            <div class="order-header-right-section">
              <div class="order-header-label">Order ID:</div>
              <div>${order.id}</div>
            </div>
          </div>
    
          <div class="order-details-grid">
            ${generateOrderDetailsHTML(order, order.products)}
          </div>
        </div>
      `;
    });

    return html;
  }

  function generateOrderDetailsHTML(order, products) {
    let html = '';

    products.forEach((product) => {
      const matchingProduct = getProduct(product.productId);
      const deliveryDate = dayjs(product.estimatedDeliveryTime).format('MMMM D');

      html += `
        <div class="product-image-container">
          <img src="${matchingProduct.image}">
        </div>

        <div class="product-details">
          <div class="product-name">
            ${matchingProduct.name}
          </div>
          <div class="product-delivery-date">
            Arriving on: ${deliveryDate}
          </div>
          <div class="product-quantity">
            Quantity: ${product.quantity}
          </div>
          <button class="js-buy-again buy-again-button button-primary" data-product-id="${product.productId}">
            <img class="buy-again-icon" src="images/icons/buy-again.png">
            <span class="buy-again-message">Buy it again</span>
            <span class="buy-again-success">✓ Added</span>
          </button>
        </div>

        <div class="product-actions">
          <a href="tracking.html?orderId=${order.id}&productId=${product.productId}">
            <button class="track-package-button button-secondary">
              Track package
            </button>
          </a>
        </div>
      `;
    });

    return html;
  }
}
