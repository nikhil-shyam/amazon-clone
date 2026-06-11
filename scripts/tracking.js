import { getProduct, loadProductsAsync } from "../data/products.js";
import dayjs from 'https://unpkg.com/supersimpledev@8.5.0/dayjs/esm/index.js';
import { orders } from '../data/orders.js';
import { calculateCartQuantity } from "../data/cart.js";

loadPage();

async function loadPage() {
  try {
    await loadProductsAsync();

    renderTrackingPage();
  } catch(error) {
    console.log('Unexpected error. Please try again later.');
  }

  document.querySelector('.js-cart-quantity')
    .innerHTML = calculateCartQuantity();
}

function renderTrackingPage() {
  const urlSearchParams = new URL(window.location.href).searchParams;
  const orderId = urlSearchParams.get('orderId');
  const productId = urlSearchParams.get('productId');

  document.querySelector('.js-order-tracking')
    .innerHTML += generateTrackingHTML(orderId, productId);
}

function generateTrackingHTML(orderId, productId) {
  const order = getOrder(orderId);
  const product = getProduct(productId);
  const productDetails = getProductDetails(order, productId);
  const progress = calculateDeliveryProgress(orderId, productId);

  return `
    <div class="delivery-date">
      Arriving on ${dayjs(productDetails.estimatedDeliveryTime).format('dddd, MMMM DD')}
    </div>

    <div class="product-info">
      ${product.name}
    </div>

    <div class="product-info">
      Quantity: ${productDetails.quantity}
    </div>

    <img class="product-image" src="${product.image}">

    <div class="progress-labels-container">
      <div class="progress-label ${isPreparing(progress)}">
        Preparing
      </div>
      <div class="progress-label ${isShipped(progress)}">
        Shipped
      </div>
      <div class="progress-label ${isDelivered(progress)}">
        Delivered
      </div>
    </div>

    <div class="progress-bar-container">
      <div class="progress-bar" style="width: ${progress}%"></div>
    </div>
  `;
}

function isPreparing(progress) {
  return progress >= 0 && progress <= 49 ? 'current-status' : '';
}

function isShipped(progress) {
  return progress > 49 && progress <= 99 ? 'current-status' : '';
}

function isDelivered(progress) {
  return progress > 99 ? 'current-status' : '';
}

function calculateDeliveryProgress(orderId, productId) {
  const order = getOrder(orderId);
  const product = getProductDetails(order, productId);

  const currentTime = dayjs();
  const orderTime = dayjs(order.orderTime);
  const deliveryTime = dayjs(product.estimatedDeliveryTime);

  return (currentTime.diff(orderTime) / deliveryTime.diff(orderTime)) * 100;
}

function getOrder(orderId) {
  return orders.find(order => order.id === orderId);
}

function getProductDetails(order, productId) {
  return order.products.find(product => product.productId === productId);
}
