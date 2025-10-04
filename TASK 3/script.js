let cart = [];
let total = 0;

function addToCart(product, price) {
  cart.push({ product, price });
  total += price;

  const cartItems = document.getElementById("cart-items");
  const item = document.createElement("li");
  item.textContent = `${product} - ₹${price}`;
  cartItems.appendChild(item);

  document.getElementById("total").textContent = `Total: ₹${total}`;
}

function proceedToCheckout() {
  document.querySelector(".cart").style.display = "none";
  document.getElementById("checkout").style.display = "block";

  const checkoutItems = document.getElementById("checkout-items");
  checkoutItems.innerHTML = "";
  cart.forEach(item => {
    const li = document.createElement("li");
    li.textContent = `${item.product} - ₹${item.price}`;
    checkoutItems.appendChild(li);
  });

  document.getElementById("checkout-total").textContent = `Final Amount: ₹${total}`;
}

function trackOrder() {
  document.getElementById("checkout").style.display = "none";
  document.getElementById("tracking").style.display = "block";

  let statusList = ["Processing...", "Packed ✅", "Shipped 🚚", "Out for Delivery 📦", "Delivered 🎉"];
  let i = 0;
  let interval = setInterval(() => {
    if (i < statusList.length) {
      document.getElementById("order-status").textContent = statusList[i];
      i++;
    } else {
      clearInterval(interval);
    }
  }, 2000);
}

function searchProducts() {
  let input = document.getElementById("search").value.toLowerCase();
  let products = document.querySelectorAll(".product-card");

  products.forEach(p => {
    let name = p.dataset.name.toLowerCase();
    p.style.display = name.includes(input) ? "block" : "none";
  });
}

function filterProducts() {
  let filter = document.getElementById("price-filter").value;
  let products = document.querySelectorAll(".product-card");

  products.forEach(p => {
    let price = parseInt(p.dataset.price);
    if (filter === "0-2000" && price >= 2000) p.style.display = "none";
    else if (filter === "2000-3000" && (price < 2000 || price > 3000)) p.style.display = "none";
    else if (filter === "3000+" && price <= 3000) p.style.display = "none";
    else p.style.display = "block";
  });
}
