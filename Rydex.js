

document.addEventListener("DOMContentLoaded", function () {

    // ========================
    //   ACCORDION (homepage)
    // ========================

    const accordionItems = document.querySelectorAll(".accordion-item");

    accordionItems.forEach(function (item) {
        const header = item.querySelector(".accordion-header");
        const icon = header.querySelector("span");

        header.addEventListener("click", function () {
            accordionItems.forEach(function (otherItem) {
                if (otherItem !== item) {
                    otherItem.classList.remove("active");
                    const otherIcon = otherItem.querySelector(".accordion-header span");
                    otherIcon.textContent = "+";
                }
            });

            item.classList.toggle("active");
            icon.textContent = item.classList.contains("active") ? "−" : "+";
        });
    });

    // ==========================
    //   NEWSLETTER (homepage)
    // ==========================

    const newsletterForm = document.getElementById("newsletter-form");
    const subscribeMessage = document.getElementById("subscribe-message");

    if (newsletterForm) {
        newsletterForm.addEventListener("submit", function (event) {
            event.preventDefault();
            subscribeMessage.textContent = "✓ You have successfully subscribed!";
            subscribeMessage.classList.add("show");
            newsletterForm.reset();

            setTimeout(function () {
                subscribeMessage.classList.remove("show");
            }, 3000);
        });
    }

    // ==========================================
    //   WISHLIST / FAVORITE — localStorage
    // ==========================================

  
    function getWishlist() {
        return JSON.parse(localStorage.getItem("wishlistRydex")) || [];
    }

 
    function saveWishlist(list) {
        localStorage.setItem("wishlistRydex", JSON.stringify(list));
        actualizeazaContoare();
    }

  
    function addToWishlist(produs) {
        const list = getWishlist();
        const exists = list.some(function (item) {
            return item.id === produs.id;
        });

        if (!exists) {
            list.push(produs);
            saveWishlist(list);
            arataNotificare("✓ Adăugat la favorite!");
            return true;
        } else {
            arataNotificare("Produsul este deja în favorite!");
            return false;
        }
    }

    
    function removeFromWishlist(id) {
        let list = getWishlist();
        list = list.filter(function (item) {
            return item.id !== id;
        });
        saveWishlist(list);
        arataNotificare("✕ Eliminat din favorite!");
    }

   
    function isInWishlist(id) {
        return getWishlist().some(function (item) {
            return item.id === id;
        });
    }


    function toggleWishlist(produs) {
        if (isInWishlist(produs.id)) {
            removeFromWishlist(produs.id);
            return false;
        } else {
            addToWishlist(produs);
            return true;
        }
    }

    // ==========================================
    //   CART — localStorage
    // ==========================================

 
    function getCart() {
        return JSON.parse(localStorage.getItem("cartRydex")) || [];
    }

  
    function saveCart(list) {
        localStorage.setItem("cartRydex", JSON.stringify(list));
        actualizeazaContoare();
    }

    
    function addToCart(produs) {
        let cart = getCart();
        const existent = cart.find(function (item) {
            return item.id === produs.id;
        });

        if (existent) {
            existent.cantitate = (existent.cantitate || 1) + 1;
            arataNotificare("✓ Cantitate actualizată în coș!");
        } else {
            cart.push({
                id: produs.id,
                name: produs.name,
                price: produs.price,
                image: produs.image,
                cantitate: 1
            });
            arataNotificare("✓ Adăugat în coș!");
        }

        saveCart(cart);
    }

   
    function removeFromCart(id) {
        let cart = getCart();
        cart = cart.filter(function (item) {
            return item.id !== id;
        });
        saveCart(cart);
        renderCart();
        arataNotificare("✕ Eliminat din coș!");
    }

    function updateQuantity(id, delta) {
        let cart = getCart();
        const item = cart.find(function (p) {
            return p.id === id;
        });

        if (item) {
            item.cantitate = (item.cantitate || 1) + delta;
            if (item.cantitate <= 0) {
                removeFromCart(id);
                return;
            }
            saveCart(cart);
            renderCart();
        }
    }

    function getCartTotal() {
        const cart = getCart();
        let total = 0;
        cart.forEach(function (item) {
            const pret = parseFloat(item.price.replace(/[$,]/g, ""));
            total += pret * (item.cantitate || 1);
        });
        return total;
    }

   
    function getCartCount() {
        const cart = getCart();
        let count = 0;
        cart.forEach(function (item) {
            count += item.cantitate || 1;
        });
        return count;
    }

    // ==========================================
    //   NOTIFICARE in-page
    // ==========================================

    function arataNotificare(mesaj) {
        // Scoate notificarea veche dacă există
        const veche = document.querySelector(".rydex-toast");
        if (veche) veche.remove();

        const toast = document.createElement("div");
        toast.className = "rydex-toast";
        toast.textContent = mesaj;
        toast.style.cssText =
            "position:fixed;bottom:30px;right:30px;background:#d60000;color:#fff;" +
            "padding:16px 28px;font-family:'Montserrat',sans-serif;font-size:14px;" +
            "font-weight:600;border-radius:6px;z-index:9999;box-shadow:0 8px 30px rgba(214,0,0,0.4);" +
            "transform:translateY(20px);opacity:0;transition:all .35s ease;";

        document.body.appendChild(toast);

        requestAnimationFrame(function () {
            toast.style.transform = "translateY(0)";
            toast.style.opacity = "1";
        });

        setTimeout(function () {
            toast.style.transform = "translateY(20px)";
            toast.style.opacity = "0";
            setTimeout(function () { toast.remove(); }, 400);
        }, 2200);
    }

    // ==========================================
    //   CONTOR (numere lângă iconițe)
    // ==========================================

    function actualizeazaContoare() {
        const wishlistCount = getWishlist().length;
        const cartCount = getCartCount();

        document.querySelectorAll(".wishlist-count").forEach(function (el) {
            el.textContent = wishlistCount;
            el.style.display = wishlistCount > 0 ? "flex" : "none";
        });

        document.querySelectorAll(".cart-count").forEach(function (el) {
            el.textContent = cartCount;
            el.style.display = cartCount > 0 ? "flex" : "none";
        });
    }

    // ==========================================
    //   INIȚIALIZARE BUTOANE WISHLIST
    // ==========================================

    document.querySelectorAll(".btn-wishlist").forEach(function (btn) {
        btn.addEventListener("click", function (e) {
            e.preventDefault();

            const card = btn.closest("[data-id]");
            if (!card) return;

            const produs = {
                id: card.dataset.id,
                name: card.dataset.name,
                price: card.dataset.price,
                image: card.dataset.image
            };

            const acumInWishlist = toggleWishlist(produs);
            btn.classList.toggle("active", acumInWishlist);
            btn.innerHTML = acumInWishlist ? "♥" : "♡";
        });
    });

    // ==========================================
    //   INIȚIALIZARE BUTOANE ADD TO CART
    // ==========================================

    document.querySelectorAll(".btn-add-cart").forEach(function (btn) {
        btn.addEventListener("click", function (e) {
            e.preventDefault();

            const card = btn.closest("[data-id]");
            if (!card) return;

            const produs = {
                id: card.dataset.id,
                name: card.dataset.name,
                price: card.dataset.price,
                image: card.dataset.image
            };

            addToCart(produs);
        });
    });

    // ==========================================
    //   INIȚIALIZARE STAREA BUTOANELOR WISHLIST
    // ==========================================

    document.querySelectorAll(".btn-wishlist").forEach(function (btn) {
        const card = btn.closest("[data-id]");
        if (!card) return;
        const id = card.dataset.id;
        if (isInWishlist(id)) {
            btn.classList.add("active");
            btn.innerHTML = "♥";
        } else {
            btn.innerHTML = "♡";
        }
    });

    // ==========================================
    //   RENDER FAVORITE PAGE (event delegation)
    // ==========================================

    const wishlistGrid = document.getElementById("wishlist-grid");
    if (wishlistGrid) {
        // Un singur listener pe container — funcționează chiar și după re-render
        wishlistGrid.addEventListener("click", function (e) {
            const btn = e.target.closest("[data-action]");
            if (!btn) return;

            const id = btn.dataset.id;
            const action = btn.dataset.action;

            if (action === "remove-fav") {
                removeFromWishlist(id);
                renderWishlist();
            }

            if (action === "add-cart-fav") {
                e.preventDefault();
                const produs = {
                    id: id,
                    name: btn.dataset.name,
                    price: btn.dataset.price,
                    image: btn.dataset.image
                };
                addToCart(produs);
            }
        });

        renderWishlist();
    }

    function renderWishlist() {
        const list = getWishlist();

        if (list.length === 0) {
            wishlistGrid.innerHTML = `
                <div style="grid-column:1/-1;text-align:center;padding:80px 20px;color:#8b8b8b;">
                    <p style="font-size:48px;margin-bottom:20px;">♡</p>
                    <h3 style="color:#fff;font-size:24px;margin-bottom:10px;">Garajul tău este gol</h3>
                    <p style="font-size:14px;">Adaugă produse favorite din magazin!</p>
                    <a href="Shop-page.html"
                       style="display:inline-block;margin-top:24px;padding:14px 36px;
                              border:1px solid #d60000;color:#fff;text-decoration:none;
                              font-weight:700;font-size:12px;letter-spacing:1px;
                              transition:.3s;"
                       onmouseover="this.style.background='#d60000'"
                       onmouseout="this.style.background='transparent'">
                       MERGI LA SHOP
                    </a>
                </div>
            `;
            return;
        }

        wishlistGrid.innerHTML = "";

        list.forEach(function (produs) {
            const card = document.createElement("article");
            card.className = "wishlist-card";

            card.innerHTML = `
                <div class="wishlist-image">
                    <button class="favorite-btn"
                        data-action="remove-fav"
                        data-id="${produs.id}">♥</button>
                    <img src="${produs.image}" alt="${produs.name}">
                </div>
                <div class="wishlist-content">
                    <div class="wishlist-top">
                        <h3>${produs.name}</h3>
                        <span>${produs.price}</span>
                    </div>
                    <a href="#" class="wishlist-btn"
                       data-action="add-cart-fav"
                       data-id="${produs.id}"
                       data-name="${produs.name}"
                       data-price="${produs.price}"
                       data-image="${produs.image}">
                       ADĂUGĂ ÎN COȘ
                    </a>
                </div>
            `;

            wishlistGrid.appendChild(card);
        });
    }

    // ==========================================
    //   RENDER CART PAGE
    // ==========================================

    const cartProducts = document.getElementById("cart-products");
    const cartSubtotal = document.getElementById("cart-subtotal");
    const cartTax = document.getElementById("cart-tax");
    const cartTotal = document.getElementById("cart-total");
    const cartEmpty = document.getElementById("cart-empty");

    if (cartProducts) {
        renderCart();
    }

    function renderCart() {
        const cart = getCart();

        // Arată mesajul de empty dacă e gol
        if (cartEmpty) {
            cartEmpty.style.display = cart.length === 0 ? "block" : "none";
        }

        if (cart.length === 0) {
            cartProducts.innerHTML = "";
            if (cartSubtotal) cartSubtotal.textContent = "$0.00";
            if (cartTax) cartTax.textContent = "$0.00";
            if (cartTotal) cartTotal.textContent = "$0.00";
            return;
        }

        cartProducts.innerHTML = "";

        cart.forEach(function (item) {
            const pret = parseFloat(item.price.replace(/[$,]/g, ""));
            const subtotal = pret * (item.cantitate || 1);
            const subtotalFormatted = "$" + subtotal.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

            const card = document.createElement("article");
            card.className = "cart-card";

            card.innerHTML = `
                <img src="${item.image}" alt="${item.name}">
                <div class="cart-info">
                    <h3>${item.name}</h3>
                    <span class="stock">ÎN STOC</span>
                    <span class="config">PREȚ UNITAR: ${item.price}</span>
                </div>
                <div class="cart-actions">
                    <div class="quantity">
                        <button class="qty-minus" data-id="${item.id}">−</button>
                        <span>${item.cantitate || 1}</span>
                        <button class="qty-plus" data-id="${item.id}">+</button>
                    </div>
                    <h4>${subtotalFormatted}</h4>
                    <a href="#" class="remove-cart" data-id="${item.id}">ELIMINĂ</a>
                </div>
            `;

            cartProducts.appendChild(card);
        });

        // Butoane cantitate
        document.querySelectorAll(".qty-minus").forEach(function (btn) {
            btn.addEventListener("click", function () {
                updateQuantity(btn.dataset.id, -1);
            });
        });

        document.querySelectorAll(".qty-plus").forEach(function (btn) {
            btn.addEventListener("click", function () {
                updateQuantity(btn.dataset.id, 1);
            });
        });

        // Eliminare din coș
        document.querySelectorAll(".remove-cart").forEach(function (btn) {
            btn.addEventListener("click", function (e) {
                e.preventDefault();
                removeFromCart(btn.dataset.id);
            });
        });

        // Actualizare sumar
        actualizeazaSumarCart();
    }

    function actualizeazaSumarCart() {
        const total = getCartTotal();

        if (cartSubtotal) {
            cartSubtotal.textContent = "$" + total.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        }
        if (cartTax) {
            const tax = total * 0.08;
            cartTax.textContent = "$" + tax.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        }
        if (cartTotal) {
            const finalTotal = total * 1.08;
            cartTotal.textContent = "$" + finalTotal.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        }
    }

    // ==========================================
    //   CONTOR INITIAL
    // ==========================================

    actualizeazaContoare();

});
