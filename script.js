/**
 * CAFÉ ELEGANCE - JAVASCRIPT PRINCIPAL
 * Funcionalidades interativas para site de cafeteria premium
 */

// ===== ESTADO GLOBAL =====
const state = {
    cart: JSON.parse(localStorage.getItem('cafeEleganceCart')) || [],
    modalProduct: null,
    modalQty: 1,
    searchQuery: '',
    activeCategory: 'todos'
};

// ===== INICIALIZAÇÃO =====
document.addEventListener('DOMContentLoaded', () => {
    initLoader();
    initHeader();
    initSearch();
    initMenuFilters();
    initCategoryLinks();
    initCart();
    initModal();
    initForms();
    initScrollEffects();
    initAnimations();
    updateCartDisplay();
});

// ===== LOADER =====
function initLoader() {
    const loader = document.getElementById('loader');
    
    // Simular carregamento
    setTimeout(() => {
        loader.classList.add('hidden');
        
        // Animar estatísticas após loader
        setTimeout(animateStats, 300);
    }, 1500);
}

// ===== HEADER & NAV =====
function initHeader() {
    const header = document.getElementById('header');
    const menuToggle = document.getElementById('menuToggle');
    const navbarMenu = document.getElementById('navbarMenu');
    
    // Efeito de scroll no header
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        
        // Botão voltar ao topo
        const backToTop = document.getElementById('backToTop');
        if (window.scrollY > 400) {
            backToTop.classList.add('visible');
        } else {
            backToTop.classList.remove('visible');
        }
    });
    
    // Toggle menu mobile
    menuToggle.addEventListener('click', () => {
        menuToggle.classList.toggle('active');
        navbarMenu.classList.toggle('active');
    });
    
    // Fechar menu ao clicar em link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            menuToggle.classList.remove('active');
            navbarMenu.classList.remove('active');
        });
    });
    
    // Smooth scroll para âncoras
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
}

// ===== BUSCA =====
function initSearch() {
    const searchInput = document.getElementById('searchInput');
    
    searchInput.addEventListener('input', (e) => {
        state.searchQuery = e.target.value.toLowerCase().trim();
        filterMenuItems();
    });
}

// ===== FILTROS DO CARDÁPIO =====
function initMenuFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Atualizar botões ativos
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Atualizar estado
            state.activeCategory = btn.dataset.filter;
            
            // Filtrar itens
            filterMenuItems();
        });
    });
}

function filterMenuItems() {
    const cards = document.querySelectorAll('.menu-card');
    
    cards.forEach(card => {
        const category = card.dataset.category;
        const name = card.dataset.name.toLowerCase();
        
        const matchesCategory = state.activeCategory === 'todos' || category === state.activeCategory;
        const matchesSearch = !state.searchQuery || name.includes(state.searchQuery);
        
        if (matchesCategory && matchesSearch) {
            card.style.display = 'block';
            // Animação de entrada
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, 100);
        } else {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            setTimeout(() => {
                card.style.display = 'none';
            }, 300);
        }
    });
}

// ===== LINKS DAS CATEGORIAS =====
function initCategoryLinks() {
    // Função global para filtrar por categoria
    window.filterByCategory = function(category) {
        // Atualizar filtros
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === category);
        });
        
        state.activeCategory = category;
        filterMenuItems();
        
        // Scroll suave para o cardápio
        document.querySelector('#cardapio').scrollIntoView({ behavior: 'smooth' });
    };
}

// ===== CARRINHO =====
function initCart() {
    const cartBtn = document.getElementById('cartBtn');
    const cartSidebar = document.getElementById('cartSidebar');
    const cartOverlay = document.getElementById('cartOverlay');
    const cartClose = document.getElementById('cartClose');
    
    // Abrir carrinho
    cartBtn.addEventListener('click', () => {
        cartSidebar.classList.add('active');
        cartOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    });
    
    // Fechar carrinho
    function closeCart() {
        cartSidebar.classList.remove('active');
        cartOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }
    
    cartClose.addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart);
    
    // Fechar com ESC
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeCart();
            closeModal();
        }
    });
}

// Adicionar ao carrinho
window.addToCart = function(name, price, category, button) {
    const qty = parseInt(button.closest('.card-actions').querySelector('.qty-value').textContent);
    
    // Verificar se item já existe
    const existingItem = state.cart.find(item => item.name === name);
    
    if (existingItem) {
        existingItem.quantity += qty;
    } else {
        state.cart.push({
            id: Date.now(),
            name,
            price,
            category,
            quantity: qty,
            image: button.closest('.menu-card').querySelector('img')?.src || ''
        });
    }
    
    // Salvar e atualizar
    saveCart();
    updateCartDisplay();
    
    // Feedback visual
    showToast('Adicionado ao pedido!', `+${qty}x ${name}`, 'success');
    
    // Animação no botão
    button.style.transform = 'scale(0.9)';
    setTimeout(() => {
        button.style.transform = '';
    }, 150);
};

// Mudar quantidade no card
window.changeQty = function(button, change) {
    const qtyValue = button.closest('.quantity-control').querySelector('.qty-value');
    let qty = parseInt(qtyValue.textContent) + change;
    
    if (qty < 1) qty = 1;
    if (qty > 10) qty = 10;
    
    qtyValue.textContent = qty;
};

// Atualizar display do carrinho
function updateCartDisplay() {
    const cartItems = document.getElementById('cartItems');
    const cartEmpty = document.getElementById('cartEmpty');
    const cartFooter = document.getElementById('cartFooter');
    const cartCount = document.getElementById('cartCount');
    const cartSubtotal = document.getElementById('cartSubtotal');
    const cartTotal = document.getElementById('cartTotal');
    
    // Atualizar contador
    const totalQty = state.cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalQty;
    
    // Limpar itens
    cartItems.innerHTML = '';
    
    if (state.cart.length === 0) {
        cartEmpty.style.display = 'block';
        cartFooter.style.display = 'none';
        return;
    }
    
    cartEmpty.style.display = 'none';
    cartFooter.style.display = 'block';
    
    // Renderizar itens
    state.cart.forEach(item => {
        const itemEl = document.createElement('div');
        itemEl.className = 'cart-item';
        itemEl.innerHTML = `
            <div class="cart-item-image">
                <img src="${item.image || 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=100&h=100&fit=crop'}" alt="${item.name}">
            </div>
            <div class="cart-item-details">
                <div class="cart-item-title">${item.name}</div>
                <div class="cart-item-price">R$ ${item.price.toFixed(2).replace('.', ',')}</div>
                <div class="cart-item-qty">
                    <button class="qty-btn qty-minus" onclick="updateCartItem(${item.id}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button class="qty-btn qty-plus" onclick="updateCartItem(${item.id}, 1)">+</button>
                </div>
            </div>
            <button class="cart-item-remove" onclick="removeCartItem(${item.id})">
                <i class="fas fa-trash"></i>
            </button>
        `;
        cartItems.appendChild(itemEl);
    });
    
    // Calcular totais
    const subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const deliveryFee = subtotal >= 40 ? 0 : 4.90;
    const total = subtotal + deliveryFee;
    
    cartSubtotal.textContent = `R$ ${subtotal.toFixed(2).replace('.', ',')}`;
    document.getElementById('cartDeliveryFee').textContent = deliveryFee === 0 ? 'Grátis' : `R$ ${deliveryFee.toFixed(2).replace('.', ',')}`;
    cartTotal.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
    
    // Mostrar/ocultar desconto
    const cartDiscount = document.getElementById('cartDiscount');
    if (subtotal >= 40) {
        document.getElementById('discountValue').textContent = `- R$ ${deliveryFee.toFixed(2).replace('.', ',')}`;
        cartDiscount.style.display = 'flex';
    } else {
        cartDiscount.style.display = 'none';
    }
}

// Atualizar item do carrinho
window.updateCartItem = function(id, change) {
    const item = state.cart.find(i => i.id === id);
    if (!item) return;
    
    item.quantity += change;
    
    if (item.quantity < 1) {
        removeCartItem(id);
        return;
    }
    
    if (item.quantity > 10) {
        item.quantity = 10;
        showToast('Quantidade máxima', 'Limite de 10 unidades por item', 'warning');
        return;
    }
    
    saveCart();
    updateCartDisplay();
};

// Remover item do carrinho
window.removeCartItem = function(id) {
    state.cart = state.cart.filter(item => item.id !== id);
    saveCart();
    updateCartDisplay();
    showToast('Item removido', '', 'success');
};

// Limpar carrinho
window.clearCart = function() {
    if (state.cart.length === 0) return;
    
    if (confirm('Deseja realmente limpar todo o pedido?')) {
        state.cart = [];
        saveCart();
        updateCartDisplay();
        showToast('Pedido limpo', '', 'success');
    }
};

// Salvar carrinho no localStorage
function saveCart() {
    localStorage.setItem('cafeEleganceCart', JSON.stringify(state.cart));
}

// Finalizar pedido via WhatsApp
window.checkoutWhatsApp = function() {
    if (state.cart.length === 0) {
        showToast('Carrinho vazio', 'Adicione itens antes de finalizar', 'warning');
        return;
    }
    
    const subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const deliveryFee = subtotal >= 40 ? 0 : 4.90;
    const total = subtotal + deliveryFee;
    
    let message = `☕ *NOVO PEDIDO - CAFÉ ELEGANCE* ☕\n\n`;
    
    state.cart.forEach(item => {
        message += `• ${item.quantity}x ${item.name}\n`;
        message += `  R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}\n\n`;
    });
    
    message += `─────────────────\n`;
    message += `*Subtotal:* R$ ${subtotal.toFixed(2).replace('.', ',')}\n`;
    if (deliveryFee > 0) {
        message += `*Entrega:* R$ ${deliveryFee.toFixed(2).replace('.', ',')}\n`;
    } else {
        message += `*Entrega:* Grátis 🎉\n`;
    }
    message += `*TOTAL: R$ ${total.toFixed(2).replace('.', ',')}*\n\n`;
    message += `📍 Retirar na loja ou entregar?\n`;
    message += `💳 Forma de pagamento?`;
    
    const phone = '55 61 994479651';
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    
    window.open(url, '_blank');
    
    showToast('Redirecionando...', 'Para o WhatsApp', 'success');
};

// ===== MODAL DE PRODUTO =====
function initModal() {
    const modalOverlay = document.getElementById('productModalOverlay');
    const modalClose = document.getElementById('modalClose');
    
    // Fechar modal
    function closeModal() {
        modalOverlay.classList.remove('active');
        state.modalProduct = null;
        state.modalQty = 1;
    }
    
    modalClose.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeModal();
    });
    
    // Função global para abrir modal
    window.openProductModal = function(name, price, category, description) {
        state.modalProduct = { name, price, category, description };
        state.modalQty = 1;
        
        // Preencher modal
        document.getElementById('modalTitle').textContent = name;
        document.getElementById('modalPrice').textContent = `R$ ${price.toFixed(2).replace('.', ',')}`;
        document.getElementById('modalDescription').textContent = description || '';
        document.getElementById('modalCategory').textContent = category.charAt(0).toUpperCase() + category.slice(1);
        document.getElementById('modalQty').textContent = '1';
        
        // Imagem (buscar do primeiro card correspondente)
        const card = document.querySelector(`.menu-card[data-name="${name}"]`);
        const imgSrc = card?.querySelector('img')?.src || 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&h=300&fit=crop';
        document.getElementById('modalImage').src = imgSrc;
        
        // Mostrar personalização apenas para bebidas
        const customization = document.getElementById('modalCustomization');
        if (['espresso', 'cappuccino', 'latte', 'coldbrew', 'chas'].includes(category)) {
            customization.style.display = 'block';
        } else {
            customization.style.display = 'none';
        }
        
        modalOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    };
    
    // Função global para fechar modal
    window.closeModal = closeModal;
}

// Mudar quantidade no modal
window.changeModalQty = function(change) {
    const qtyEl = document.getElementById('modalQty');
    let qty = state.modalQty + change;
    
    if (qty < 1) qty = 1;
    if (qty > 10) qty = 10;
    
    state.modalQty = qty;
    qtyEl.textContent = qty;
};

// Adicionar do modal ao carrinho
window.addModalToCart = function() {
    if (!state.modalProduct) return;
    
    const { name, price, category } = state.modalProduct;
    const qty = state.modalQty;
    
    // Obter personalizações
    const customizations = [];
    document.querySelectorAll('#modalCustomization input:checked').forEach(cb => {
        customizations.push(cb.parentElement.textContent.trim());
    });
    
    const fullName = customizations.length > 0 
        ? `${name} (${customizations.join(', ')})`
        : name;
    
    // Verificar se item já existe (considerando personalizações)
    const existingItem = state.cart.find(item => item.name === fullName);
    
    if (existingItem) {
        existingItem.quantity += qty;
    } else {
        state.cart.push({
            id: Date.now(),
            name: fullName,
            price: price + (customizations.length * 1.5), // +R$1,50 por extra
            category,
            quantity: qty,
            image: document.getElementById('modalImage').src
        });
    }
    
    saveCart();
    updateCartDisplay();
    closeModal();
    
    showToast('Adicionado ao pedido!', `${qty}x ${fullName}`, 'success');
};

// ===== FORMULÁRIOS =====
function initForms() {
    // Formulário de contato
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Simular envio
            const btn = contactForm.querySelector('button[type="submit"]');
            const originalText = btn.innerHTML;
            
            btn.disabled = true;
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Enviando...';
            
            setTimeout(() => {
                showToast('Mensagem enviada!', 'Entraremos em contato em breve', 'success');
                contactForm.reset();
                btn.disabled = false;
                btn.innerHTML = originalText;
            }, 1500);
        });
    }
    
    // Newsletter
    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            showToast('Inscrição realizada!', 'Você receberá nossas novidades', 'success');
            newsletterForm.reset();
        });
    }
    
    // CEP (simulação)
    const deliveryForm = document.getElementById('deliveryForm');
    if (deliveryForm) {
        deliveryForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const cep = document.getElementById('cepInput').value;
            
            if (cep.length < 9) {
                showToast('CEP inválido', 'Digite um CEP completo', 'error');
                return;
            }
            
            // Simular consulta
            showToast('CEP consultado!', 'Entrega disponível para sua região', 'success');
        });
    }
}

// ===== EFEITOS DE SCROLL =====
function initScrollEffects() {
    // Botão voltar ao topo
    document.getElementById('backToTop')?.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    
    // Animação de entrada ao scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    // Observar cards e seções
    document.querySelectorAll('.category-card, .menu-card, .testimonial-card, .event-card, .experience-card').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
}

// ===== ANIMAÇÕES =====
function initAnimations() {
    // Animação das estatísticas
    window.animateStats = function() {
        document.querySelectorAll('.stat-number').forEach(el => {
            const target = parseFloat(el.dataset.count);
            const isDecimal = target % 1 !== 0;
            let current = 0;
            const increment = target / 50;
            const duration = 2000;
            const stepTime = duration / 50;
            
            const timer = setInterval(() => {
                current += increment;
                if (current >= target) {
                    current = target;
                    clearInterval(timer);
                }
                el.textContent = isDecimal ? current.toFixed(1) : Math.floor(current);
            }, stepTime);
        });
    };
}

// ===== TOAST NOTIFICATIONS =====
function showToast(title, message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
        success: 'fas fa-check-circle',
        error: 'fas fa-exclamation-circle',
        warning: 'fas fa-exclamation-triangle'
    };
    
    toast.innerHTML = `
        <i class="${icons[type]}"></i>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            ${message ? `<div class="toast-message">${message}</div>` : ''}
        </div>
    `;
    
    container.appendChild(toast);
    
    // Remover após animação
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// ===== EVENTOS =====
window.registerEvent = function(eventName) {
    showToast('Inscrição registrada!', `Você será notificado sobre: ${eventName}`, 'success');
};

// ===== UTILITÁRIOS =====
// Formatar moeda
function formatCurrency(value) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(value);
}

// Debounce para busca
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Expor funções globais necessárias
window.changeQty = changeQty;
window.addToCart = addToCart;
window.openProductModal = openProductModal;
window.closeModal = closeModal;
window.changeModalQty = changeModalQty;
window.addModalToCart = addModalToCart;
window.checkoutWhatsApp = checkoutWhatsApp;
window.clearCart = clearCart;
window.removeCartItem = removeCartItem;
window.updateCartItem = updateCartItem;
window.filterByCategory = filterByCategory;
window.registerEvent = registerEvent;

console.log('☕ Café Elegance - Carregado com sucesso!');