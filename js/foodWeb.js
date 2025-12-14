document.addEventListener("DOMContentLoaded", function () {

    /* ===========================
       LOAD CART FROM LOCAL STORAGE
    ============================ */
    let cart = [];

    function saveCart() {
        localStorage.setItem("cartData", JSON.stringify(cart));
    }

    function loadCart() {
        const saved = localStorage.getItem("cartData");
        if (saved) {
            cart = JSON.parse(saved);
        }
    }

    loadCart();


    /* ===========================
       HAMBURGER MENU
    ============================ */
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-center');

    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });


    /* ===========================
       POPUP PRODUK
    ============================ */
    const popup = document.getElementById("popup");
    const popupClose = document.getElementById("popupClose");

    const popupImage = document.getElementById("popupImage");
    const popupTitle = document.getElementById("popupTitle");
    const popupDesc = document.getElementById("popupDesc");
    const popupPrice = document.getElementById("popupPrice");

    const buttons = document.querySelectorAll(".card-btn-pesan");
    let currentProduct = {};

    buttons.forEach(btn => {
        btn.addEventListener("click", function () {
            const card = this.closest(".product-card");

            const titleText = card.querySelector(".card-title").innerText;
            const productId = titleText.toLowerCase().replace(/\s/g, '-');

            currentProduct = {
                id: productId,
                img: card.querySelector(".card-image").src,
                title: titleText,
                desc: card.querySelector(".card-description").innerText,
                price: parseInt(card.querySelector(".card-price").innerText.replace(/\D/g, "")),
            };

            popupImage.src = currentProduct.img;
            popupTitle.innerText = currentProduct.title;
            popupDesc.innerText = currentProduct.desc;
            popupPrice.innerText = `Rp ${currentProduct.price.toLocaleString('id-ID')}`;

            popup.style.display = "flex";
        });
    });

    popupClose.addEventListener("click", () => popup.style.display = "none");
    popup.addEventListener("click", (e) => { if (e.target === popup) popup.style.display = "none"; });


    /* ===========================
       SISTEM KERANJANG
    ============================ */
    const addCartBtn = document.querySelector(".popup-addcart-btn");
    const orderPopupBtn = document.querySelector(".popup-order-btn");

    const cartBtnNav = document.querySelectorAll(".cart-btn");
    const cartSidebar = document.getElementById("cartSidebar");
    const cartClose = document.getElementById("cartClose");

    const cartItems = document.getElementById("cartItems");
    const cartTotal = document.getElementById("cartTotal");
    const cartCount = document.getElementById("cartCount");
    const orderAllBtn = document.getElementById("orderNow");



    /* === Tambah ke keranjang === */
    if (addCartBtn) {
        addCartBtn.addEventListener("click", () => {
            const existingIndex = cart.findIndex(item => item.id === currentProduct.id);

            if (existingIndex > -1) {
                cart[existingIndex].quantity++;
            } else {
                cart.push({ ...currentProduct, quantity: 1 });
            }

            updateCart();
            popup.style.display = "none";
            openCart();
        });
    }

    /* ===========================
       OPEN & CLOSE CART
    ============================ */
    function openCart() {
        cartSidebar.classList.add("active");
        document.body.style.overflow = "hidden";
    }

    function closeCart() {
        cartSidebar.classList.remove("active");
        document.body.style.overflow = "";
    }

    if (cartBtnNav.length > 0) {
        cartBtnNav.forEach(btn => btn.addEventListener("click", openCart));
    }

    cartClose.addEventListener("click", closeCart);

   document.addEventListener("click", (e) => {
    // Jika sidebar tidak aktif → abaikan
    if (!cartSidebar.classList.contains("active")) return;

    // Jika klik di dalam sidebar → jangan tutup
    if (cartSidebar.contains(e.target)) return;

    // Jika klik tombol cart → jangan tutup
    if (Array.from(cartBtnNav).some(btn => btn.contains(e.target))) return;

    // Jika semua kondisi aman → baru tutup
    closeCart();
});
cartItems.addEventListener("click", (e) => {
    e.stopPropagation();
});




    /* ===========================
       ORDER BY WA (popup)
    ============================ */
    orderPopupBtn.addEventListener("click", () => {
        const message =
            `Saya ingin pesan:\n` +
            `- ${currentProduct.title} (1 pcs)\n` +
            `Harga: Rp ${currentProduct.price.toLocaleString('id-ID')}`;

        window.open(
            `https://wa.me/6282364520828?text=${encodeURIComponent(message)}`,
            "_blank"
        );

        popup.style.display = "none";
    });


    /* ===========================
       HANDLE KUANTITAS
    ============================ */
    function handleQuantityChange(productId, action) {
        const index = cart.findIndex(item => item.id === productId);

        if (index > -1) {
            if (action === "increase") cart[index].quantity++;
            if (action === "decrease") {
                cart[index].quantity--;
                if (cart[index].quantity <= 0) cart.splice(index, 1);
            }
        }

        updateCart();
    }

    cartItems.addEventListener("click", (e) => {
        if (e.target.classList.contains("quantity-btn")) {
            const id = e.target.getAttribute("data-id");
            const action = e.target.getAttribute("data-action");
            handleQuantityChange(id, action);
        } else if (e.target.classList.contains("remove-btn")) {
            const id = e.target.getAttribute("data-id");
            cart = cart.filter(item => item.id !== id);
            updateCart();
        }
    });


    /* ===========================
       UPDATE CART + SAVE LOCAL STORAGE
    ============================ */
    function updateCart() {
        const qrisBox = document.getElementById("qrisBox");
        cartItems.innerHTML = "";
        let total = 0;
        let totalCount = 0;
        const ONGKIR = 5000; // ← Add this

        if (cart.length === 0) {
            cartItems.innerHTML = `<p style="text-align:center;color:#555;">Keranjang kosong.</p>`;
            cartTotal.innerText = `Total: Rp 0`;
            cartCount.innerText = 0;
            orderAllBtn.disabled = true;
            if (qrisBox) qrisBox.style.display = "none";
            saveCart();
            return;
        }

        if (qrisBox) qrisBox.style.display = "block";

        cart.forEach(item => {
            const subtotal = item.price * item.quantity;
            total += subtotal;
            totalCount += item.quantity;

            const div = document.createElement("div");
            div.classList.add("cart-item");
            div.innerHTML = `
            <img src="${item.img}">
            <div class="item-details">
                <h4>${item.title}</h4>
                <p>Rp ${item.price.toLocaleString('id-ID')} / pcs</p>
                <div class="item-controls">
                    <button class="quantity-btn" data-id="${item.id}" data-action="decrease">-</button>
                    <span class="item-quantity">${item.quantity}</span>
                    <button class="quantity-btn" data-id="${item.id}" data-action="increase">+</button>
                    <button class="remove-btn" data-id="${item.id}">Hapus</button>
                </div>
                <strong>Subtotal: Rp ${subtotal.toLocaleString('id-ID')}</strong>
            </div>
        `;
            cartItems.appendChild(div);
        });

        // Update total with shipping
        const grandTotal = total + ONGKIR;
        cartTotal.innerHTML = `
        <div style="margin-top: 10px;">
            <p style="margin: 5px 0;">Subtotal: Rp ${total.toLocaleString('id-ID')}</p>
            <p style="margin: 5px 0;">Ongkir: Rp ${ONGKIR.toLocaleString('id-ID')}</p>
            <strong>Total: Rp ${grandTotal.toLocaleString('id-ID')}</strong>
        </div>
    `;

        cartCount.innerText = totalCount;
        orderAllBtn.disabled = false;
        saveCart();
    }


    /* ===========================
       ORDER ALL VIA WHATSAPP
    ============================ */
    orderAllBtn.addEventListener("click", () => {
        if (cart.length === 0) return;

        const ONGKIR = 5000;
        let msg = "Halo Terkukuskukus, saya memesan produk berikut dan telah melakukan pembayaran:\n\n";
        let totalHarga = 0;

        cart.forEach(item => {
            const subtotal = item.price * item.quantity;
            totalHarga += subtotal;
            msg += `- ${item.title} (${item.quantity} pcs) = Rp ${subtotal.toLocaleString('id-ID')}\n`;
        });

        msg += `\nSubtotal: Rp ${totalHarga.toLocaleString('id-ID')}`;
        msg += `\nOngkir: Rp ${ONGKIR.toLocaleString('id-ID')}`;
        msg += `\n*Total: Rp ${(totalHarga + ONGKIR).toLocaleString('id-ID')}*`;
        msg += "\n\nMohon diproses pesanan saya. Terima kasih.";

        window.open(
            `https://wa.me/628979775903?text=${encodeURIComponent(msg)}`,
            "_blank"
        );
    });


    /* ===========================
       FIRST LOAD
    ============================ */
    updateCart();

});
