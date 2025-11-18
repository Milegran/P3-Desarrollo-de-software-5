// Precios de los boletos
const TICKET_PRICES = {
    vip: 50.00,
    butacas: 30.00,
    general: 15.00
};

// Acumuladores para almacenar las ventas temporalmente
let salesHistory = []; // Array para almacenar todas las ventas
let currentPurchase = null; // Objeto para la compra actual en proceso

// Acumuladores para estadísticas
let totalVipSold = 0;
let totalButacasSold = 0;
let totalGeneralSold = 0;
let totalRevenue = 0;

// Variables para gráficos
let ticketsPieChart = null;
let revenueBarChart = null;

// Elementos DOM
const screens = document.querySelectorAll('.screen');
const navButtons = document.querySelectorAll('.nav-btn');

// Pantalla 1: Página Principal
document.getElementById('start-purchase').addEventListener('click', () => {
    showScreen('purchase-screen');
});

// Pantalla 2: Formulario de Compra
document.getElementById('back-to-home').addEventListener('click', () => {
    showScreen('home-screen');
});

// Selectores de cantidad
document.querySelectorAll('.qty-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const type = e.target.dataset.type;
        const input = document.getElementById(`${type}-tickets`);
        let value = parseInt(input.value) || 0;
        
        if (e.target.classList.contains('plus')) {
            value++;
        } else if (e.target.classList.contains('minus') && value > 0) {
            value--;
        }
        
        input.value = value;
        updateTotal();
    });
});

// Actualizar total en tiempo real
document.getElementById('vip-tickets').addEventListener('input', updateTotal);
document.getElementById('butacas-tickets').addEventListener('input', updateTotal);
document.getElementById('general-tickets').addEventListener('input', updateTotal);

// Envío del formulario - CORREGIDO
document.getElementById('purchase-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const customerName = document.getElementById('customer-name').value;
    const customerEmail = document.getElementById('customer-email').value;
    const vipTickets = parseInt(document.getElementById('vip-tickets').value) || 0;
    const butacasTickets = parseInt(document.getElementById('butacas-tickets').value) || 0;
    const generalTickets = parseInt(document.getElementById('general-tickets').value) || 0;
    
    // Validar que al menos se compre un boleto
    if (vipTickets === 0 && butacasTickets === 0 && generalTickets === 0) {
        showNotification('Por favor, seleccione al menos un boleto.', 'error');
        return;
    }
    
    // Validar que se ingrese nombre y email
    if (!customerName.trim() || !customerEmail.trim()) {
        showNotification('Por favor, complete todos los campos requeridos.', 'error');
        return;
    }
    
    // Crear objeto de compra actual
    currentPurchase = {
        id: Date.now(), // ID único basado en timestamp
        customerName,
        customerEmail,
        vipTickets,
        butacasTickets,
        generalTickets,
        total: calculateTotal(vipTickets, butacasTickets, generalTickets),
        timestamp: new Date().toLocaleString('es-PA') // Fecha local de Panamá
    };
    
    // Mostrar resumen
    showSummary(currentPurchase);
    showScreen('summary-screen');
});

// Pantalla 3: Resumen de Compra
document.getElementById('back-to-purchase').addEventListener('click', () => {
    showScreen('purchase-screen');
});

document.getElementById('confirm-purchase').addEventListener('click', () => {
    if (currentPurchase) {
        // Agregar a historial de ventas
        salesHistory.push(currentPurchase);
        
        // Actualizar acumuladores de estadísticas
        totalVipSold += currentPurchase.vipTickets;
        totalButacasSold += currentPurchase.butacasTickets;
        totalGeneralSold += currentPurchase.generalTickets;
        totalRevenue += currentPurchase.total;
        
        // Limpiar formulario
        document.getElementById('purchase-form').reset();
        document.getElementById('total-amount').textContent = '$0.00';
        
        // Limpiar compra actual
        currentPurchase = null;
        
        // Mostrar mensaje de confirmación
        showNotification('¡Compra realizada con éxito!', 'success');
        
        // Volver al inicio
        showScreen('home-screen');
    }
});

// Pantalla 4: Historial de Ventas
document.getElementById('back-to-home-from-history').addEventListener('click', () => {
    showScreen('home-screen');
});

// Pantalla 5: Estadísticas
document.getElementById('back-to-home-from-stats').addEventListener('click', () => {
    showScreen('home-screen');
});

// Navegación global
document.getElementById('nav-home').addEventListener('click', () => {
    showScreen('home-screen');
    setActiveNavButton('nav-home');
});

document.getElementById('nav-history').addEventListener('click', () => {
    showHistory();
    showScreen('history-screen');
    setActiveNavButton('nav-history');
});

document.getElementById('nav-stats').addEventListener('click', () => {
    showStatistics();
    showScreen('stats-screen');
    setActiveNavButton('nav-stats');
});

// Funciones auxiliares
function showScreen(screenId) {
    screens.forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

function setActiveNavButton(buttonId) {
    navButtons.forEach(button => {
        button.classList.remove('active');
    });
    document.getElementById(buttonId).classList.add('active');
}

function updateTotal() {
    const vipTickets = parseInt(document.getElementById('vip-tickets').value) || 0;
    const butacasTickets = parseInt(document.getElementById('butacas-tickets').value) || 0;
    const generalTickets = parseInt(document.getElementById('general-tickets').value) || 0;
    
    const total = calculateTotal(vipTickets, butacasTickets, generalTickets);
    document.getElementById('total-amount').textContent = `$${total.toFixed(2)}`;
}

function calculateTotal(vip, butacas, general) {
    return (vip * TICKET_PRICES.vip) + 
           (butacas * TICKET_PRICES.butacas) + 
           (general * TICKET_PRICES.general);
}

// FUNCIÓN CORREGIDA - showSummary
function showSummary(purchase) {
    const summaryElement = document.getElementById('order-summary');
    
    const vipAmount = purchase.vipTickets * TICKET_PRICES.vip;
    const butacasAmount = purchase.butacasTickets * TICKET_PRICES.butacas;
    const generalAmount = purchase.generalTickets * TICKET_PRICES.general;
    
    summaryElement.innerHTML = `
        <div class="summary-header">
            <h2> ¡Resumen de tu Compra!</h2>
            <p class="summary-subtitle">Revisa los detalles antes de confirmar</p>
        </div>
        
        <div class="summary-details">
            <div class="detail-section">
                <h3>👤 Información del Cliente</h3>
                <div class="detail-item">
                    <span>Nombre:</span>
                    <span>${purchase.customerName}</span>
                </div>
                <div class="detail-item">
                    <span>Email:</span>
                    <span>${purchase.customerEmail}</span>
                </div>
            </div>
            
            <div class="detail-section">
                <h3>🎫 Boletos Seleccionados</h3>
                <div class="detail-item">
                    <span>VIP (${purchase.vipTickets} x $${TICKET_PRICES.vip}):</span>
                    <span>$${vipAmount.toFixed(2)}</span>
                </div>
                <div class="detail-item">
                    <span>Butacas (${purchase.butacasTickets} x $${TICKET_PRICES.butacas}):</span>
                    <span>$${butacasAmount.toFixed(2)}</span>
                </div>
                <div class="detail-item">
                    <span>Generales (${purchase.generalTickets} x $${TICKET_PRICES.general}):</span>
                    <span>$${generalAmount.toFixed(2)}</span>
                </div>
            </div>
            
            <div class="total-section">
                <div class="detail-item total">
                    <span> Total a Pagar:</span>
                    <span>$${purchase.total.toFixed(2)}</span>
                </div>
            </div>
        </div>
    `;
}

function showHistory() {
    const historyElement = document.getElementById('sales-history');
    
    if (salesHistory.length === 0) {
        historyElement.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📋</div>
                <h3>No hay ventas registradas</h3>
                <p>Las ventas realizadas aparecerán aquí</p>
            </div>
        `;
        return;
    }
    
    let historyHTML = `
        <div class="history-header">
            <h2>📊 Historial de Ventas</h2>
            <p class="history-count">${salesHistory.length} ventas realizadas</p>
        </div>
        <div class="sales-list">
    `;
    
    // Mostrar las ventas en orden inverso (más recientes primero)
    salesHistory.slice().reverse().forEach(sale => {
        historyHTML += `
            <div class="sale-card">
                <div class="sale-header">
                    <h4>${sale.customerName}</h4>
                    <span class="sale-date">${sale.timestamp}</span>
                </div>
                <div class="sale-details">
                    <div class="ticket-breakdown">
                        <span class="ticket-count vip">VIP: ${sale.vipTickets}</span>
                        <span class="ticket-count butacas">Butacas: ${sale.butacasTickets}</span>
                        <span class="ticket-count general">General: ${sale.generalTickets}</span>
                    </div>
                    <div class="sale-total">
                        <span>Total: $${sale.total.toFixed(2)}</span>
                    </div>
                </div>
            </div>
        `;
    });
    
    historyHTML += '</div>';
    historyElement.innerHTML = historyHTML;
}

function showStatistics() {
    updateStatsCards();
    createCharts();
    showCategoryBreakdown();
}

function updateStatsCards() {
    const totalSales = salesHistory.length;
    const totalTickets = totalVipSold + totalButacasSold + totalGeneralSold;
    const avgTicket = totalSales > 0 ? totalRevenue / totalSales : 0;
    
    document.getElementById('total-revenue').textContent = `$${totalRevenue.toFixed(2)}`;
    document.getElementById('total-tickets').textContent = totalTickets;
    document.getElementById('total-sales').textContent = totalSales;
    document.getElementById('avg-ticket').textContent = `$${avgTicket.toFixed(2)}`;
}

function createCharts() {
    const ctxPie = document.getElementById('ticketsPieChart').getContext('2d');
    const ctxBar = document.getElementById('revenueBarChart').getContext('2d');
    
    // Destruir gráficos existentes si los hay
    if (ticketsPieChart) ticketsPieChart.destroy();
    if (revenueBarChart) revenueBarChart.destroy();
    
    // Datos para los gráficos
    const ticketData = [totalVipSold, totalButacasSold, totalGeneralSold];
    const revenueData = [
        totalVipSold * TICKET_PRICES.vip,
        totalButacasSold * TICKET_PRICES.butacas,
        totalGeneralSold * TICKET_PRICES.general
    ];
    
    // Gráfico de pastel - Distribución de boletos
    ticketsPieChart = new Chart(ctxPie, {
        type: 'pie',
        data: {
            labels: ['VIP', 'Butacas', 'General'],
            datasets: [{
                data: ticketData,
                backgroundColor: [
                    '#1a2a6c',
                    '#b21f1f',
                    '#fdbb2d'
                ],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        usePointStyle: true
                    }
                }
            }
        }
    });
    
    // Gráfico de barras - Ingresos por categoría
    revenueBarChart = new Chart(ctxBar, {
        type: 'bar',
        data: {
            labels: ['VIP', 'Butacas', 'General'],
            datasets: [{
                label: 'Ingresos ($)',
                data: revenueData,
                backgroundColor: [
                    'rgba(26, 42, 108, 0.8)',
                    'rgba(178, 31, 31, 0.8)',
                    'rgba(253, 187, 45, 0.8)'
                ],
                borderColor: [
                    '#1a2a6c',
                    '#b21f1f',
                    '#fdbb2d'
                ],
                borderWidth: 2,
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.1)'
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

function showCategoryBreakdown() {
    const categoryStats = document.getElementById('category-stats');
    
    const vipRevenue = totalVipSold * TICKET_PRICES.vip;
    const butacasRevenue = totalButacasSold * TICKET_PRICES.butacas;
    const generalRevenue = totalGeneralSold * TICKET_PRICES.general;
    const totalTickets = totalVipSold + totalButacasSold + totalGeneralSold;
    
    const vipPercentage = totalTickets > 0 ? (totalVipSold / totalTickets * 100).toFixed(1) : 0;
    const butacasPercentage = totalTickets > 0 ? (totalButacasSold / totalTickets * 100).toFixed(1) : 0;
    const generalPercentage = totalTickets > 0 ? (totalGeneralSold / totalTickets * 100).toFixed(1) : 0;
    
    categoryStats.innerHTML = `
        <div class="category-grid">
            <div class="category-stat vip">
                <div class="category-header">
                    <h4>VIP</h4>
                    <span class="percentage">${vipPercentage}%</span>
                </div>
                <div class="category-details">
                    <p>Boletos: ${totalVipSold}</p>
                    <p>Ingresos: $${vipRevenue.toFixed(2)}</p>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${vipPercentage}%"></div>
                </div>
            </div>
            
            <div class="category-stat butacas">
                <div class="category-header">
                    <h4>Butacas</h4>
                    <span class="percentage">${butacasPercentage}%</span>
                </div>
                <div class="category-details">
                    <p>Boletos: ${totalButacasSold}</p>
                    <p>Ingresos: $${butacasRevenue.toFixed(2)}</p>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${butacasPercentage}%"></div>
                </div>
            </div>
            
            <div class="category-stat general">
                <div class="category-header">
                    <h4>General</h4>
                    <span class="percentage">${generalPercentage}%</span>
                </div>
                <div class="category-details">
                    <p>Boletos: ${totalGeneralSold}</p>
                    <p>Ingresos: $${generalRevenue.toFixed(2)}</p>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${generalPercentage}%"></div>
                </div>
            </div>
        </div>
    `;
}

function showNotification(message, type = 'info') {
    // Crear elemento de notificación
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">${type === 'success' ? '✅' : '⚠️'}</span>
            <span>${message}</span>
        </div>
    `;
    
    // Agregar estilos
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : '#ef4444'};
        color: white;
        padding: 16px 20px;
        border-radius: 12px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
        z-index: 10000;
        animation: slideInRight 0.3s ease-out;
        max-width: 300px;
    `;
    
    document.body.appendChild(notification);
    
    // Remover después de 3 segundos
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-in';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
    // Mostrar pantalla de inicio por defecto
    showScreen('home-screen');
    
    // Agregar estilos adicionales para elementos dinámicos
    const dynamicStyles = document.createElement('style');
    dynamicStyles.textContent = `
        .summary-header {
            text-align: center;
            margin-bottom: 30px;
        }
        
        .summary-header h2 {
            color: var(--primary-blue);
            margin-bottom: 8px;
        }
        
        .summary-subtitle {
            color: var(--text-light);
        }
        
        .detail-section {
            margin-bottom: 25px;
            padding: 20px;
            background: #f8fafc;
            border-radius: 12px;
        }
        
        .detail-section h3 {
            color: var(--text-dark);
            margin-bottom: 15px;
            font-size: 1.1rem;
        }
        
        .detail-item {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
            border-bottom: 1px solid #e2e8f0;
        }
        
        .detail-item:last-child {
            border-bottom: none;
        }
        
        .detail-item.total {
            font-weight: 700;
            font-size: 1.2rem;
            color: var(--primary-blue);
        }
        
        .total-section {
            background: var(--gradient-primary);
            color: white;
            padding: 25px;
            border-radius: 16px;
            margin-top: 20px;
        }
        
        .total-section .detail-item {
            border-bottom-color: rgba(255, 255, 255, 0.3);
        }
        
        .history-header {
            text-align: center;
            margin-bottom: 30px;
        }
        
        .history-count {
            color: var(--text-light);
            margin-top: 8px;
        }
        
        .sales-list {
            display: flex;
            flex-direction: column;
            gap: 15px;
        }
        
        .sale-card {
            background: white;
            padding: 20px;
            border-radius: 12px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
            border-left: 4px solid var(--primary-blue);
        }
        
        .sale-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 15px;
        }
        
        .sale-header h4 {
            color: var(--text-dark);
            font-weight: 600;
        }
        
        .sale-date {
            color: var(--text-light);
            font-size: 0.9rem;
        }
        
        .sale-details {
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        
        .ticket-breakdown {
            display: flex;
            gap: 15px;
        }
        
        .ticket-count {
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 0.8rem;
            font-weight: 600;
        }
        
        .ticket-count.vip {
            background: rgba(26, 42, 108, 0.1);
            color: var(--primary-blue);
        }
        
        .ticket-count.butacas {
            background: rgba(178, 31, 31, 0.1);
            color: var(--primary-red);
        }
        
        .ticket-count.general {
            background: rgba(253, 187, 45, 0.1);
            color: #d97706;
        }
        
        .sale-total {
            font-weight: 700;
            color: var(--primary-blue);
        }
        
        .empty-state {
            text-align: center;
            padding: 60px 20px;
            color: var(--text-light);
        }
        
        .empty-icon {
            font-size: 4rem;
            margin-bottom: 20px;
            opacity: 0.5;
        }
        
        .category-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
        }
        
        .category-stat {
            background: white;
            padding: 20px;
            border-radius: 12px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        }
        
        .category-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 15px;
        }
        
        .category-header h4 {
            color: var(--text-dark);
            font-weight: 600;
        }
        
        .percentage {
            background: var(--gradient-primary);
            color: white;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 0.8rem;
            font-weight: 600;
        }
        
        .category-details {
            margin-bottom: 15px;
        }
        
        .category-details p {
            margin-bottom: 4px;
            color: var(--text-light);
        }
        
        .progress-bar {
            width: 100%;
            height: 8px;
            background: #e2e8f0;
            border-radius: 4px;
            overflow: hidden;
        }
        
        .progress-fill {
            height: 100%;
            background: var(--gradient-primary);
            transition: width 0.5s ease;
        }
        
        .category-stat.vip .progress-fill {
            background: var(--primary-blue);
        }
        
        .category-stat.butacas .progress-fill {
            background: var(--primary-red);
        }
        
        .category-stat.general .progress-fill {
            background: var(--primary-yellow);
        }
        
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOutRight {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
        
        .notification-content {
            display: flex;
            align-items: center;
            gap: 10px;
        }
        
        .notification-icon {
            font-size: 1.2rem;
        }
    `;
    document.head.appendChild(dynamicStyles);
});