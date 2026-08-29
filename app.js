// ==========================================================================
// ESTADO E PERSISTÊNCIA (LOCALSTORAGE)
// ==========================================================================

const DEFAULT_EVENTS = [
    { id: 'ev-1', title: 'Conferência Tech 2026', date: '2026-08-30' },
    { id: 'ev-2', title: 'Workshop de Design System', date: '2026-09-05' }
];

const DEFAULT_GUESTS = [
    { id: 'g-1', eventId: 'ev-1', name: 'Ana Souza', email: 'ana.souza@email.com', whatsapp: '(11) 98888-1111', dob: '1995-04-12', cpf: '12345678901', present: true, checkInTime: '2026-08-30T09:15:00' },
    { id: 'g-2', eventId: 'ev-1', name: 'Carlos Lima', email: 'carlos@email.com', whatsapp: '(11) 98888-2222', dob: '1988-11-23', cpf: '98765432100', present: false, checkInTime: null },
    { id: 'g-3', eventId: 'ev-1', name: 'Juliana Reis', email: 'juliana@email.com', whatsapp: '(11) 98888-3333', dob: '2001-07-05', cpf: '45678912300', present: true, checkInTime: '2026-08-30T10:30:00' },
    { id: 'g-4', eventId: 'ev-1', name: 'Bruno Alves', email: 'bruno@email.com', whatsapp: '(11) 98888-4444', dob: '1993-01-30', cpf: '32165498711', present: true, checkInTime: '2026-08-30T09:45:00' },
    { id: 'g-5', eventId: 'ev-1', name: 'Patricia Costa', email: 'patricia@email.com', whatsapp: '(11) 98888-5555', dob: '1990-09-15', cpf: '78912345688', present: false, checkInTime: null }
];

function getStorage(key, defaultValue) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
}

function setStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

// Inicializa dados se vazios
let events = getStorage('ef_events', DEFAULT_EVENTS);
let guests = getStorage('ef_guests', DEFAULT_GUESTS);
let activeProfile = 'portal';

// ==========================================================================
// UTILITÁRIOS E FORMATAÇÃO
// ==========================================================================

function formatCPF(val) {
    const clean = val.replace(/\D/g, '');
    return clean.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
}

function maskCPF(cpf) {
    const formatted = formatCPF(cpf);
    return formatted.replace(/(\d{3})\.(\d{3})\.(\d{3})\-(\d{2})/, "$1.***.***-$4");
}

function calculateAge(dobString) {
    const birth = new Date(dobString);
    const diff = Date.now() - birth.getTime();
    return Math.abs(new Date(diff).getUTCFullYear() - 1970);
}

function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<span>${type === 'success' ? '✓' : 'ℹ'}</span><p>${message}</p>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
}

// ==========================================================================
// RENDERIZADORES DE TABELAS
// ==========================================================================

function renderReceptionistTable(filtered) {
    const body = document.getElementById('reception-list-body');
    body.innerHTML = filtered.map(g => `
        <tr>
            <td><strong>${g.name}</strong></td>
            <td>${maskCPF(g.cpf)}</td>
            <td>${g.email}</td>
            <td class="text-center">
                <span class="badge ${g.present ? 'badge-present' : 'badge-absent'}">
                    ${g.present ? 'Presente' : 'Ausente'}
                </span>
            </td>
            <td class="text-right">
                <button onclick="handleCheckIn('${g.id}')" class="glass-btn btn-sm ${g.present ? 'btn-secondary' : 'btn-primary'}">
                    ${g.present ? 'Remover' : 'Check-In'}
                </button>
            </td>
        </tr>
    `).join('');
}

function renderAdminTable(filtered) {
    const body = document.getElementById('admin-list-body');
    body.innerHTML = filtered.map(g => `
        <tr>
            <td><strong>${g.name}</strong></td>
            <td>${formatCPF(g.cpf)}</td>
            <td>${g.email}</td>
            <td>${g.whatsapp}</td>
            <td>${calculateAge(g.dob)} anos</td>
            <td>
                <span class="badge ${g.present ? 'badge-present' : 'badge-absent'}">
                    ${g.present ? 'Presente' : 'Ausente'}
                </span>
            </td>
        </tr>
    `).join('');
}

// ==========================================================================
// GERENCIAMENTO DE MÉTRIAS E GRÁFICOS (SVG)
// ==========================================================================

function drawPieChart(present, absent) {
    const total = present + absent;
    const pctPresent = total > 0 ? (present / total) * 100 : 0;
    const svg = document.getElementById('pie-chart');
    document.getElementById('pie-pct-present').textContent = `${Math.round(pctPresent)}%`;
    document.getElementById('pie-pct-absent').textContent = `${Math.round(100 - pctPresent)}%`;
    
    // Desenha setores circulares baseados em stroke-dasharray (circunferência = 2 * PI * r = 2 * 3.1415 * 50 = 314)
    const dashOffset = 314 - (314 * pctPresent) / 100;
    svg.innerHTML = `
        <circle cx="100" cy="100" r="50" fill="transparent" stroke="var(--danger)" stroke-width="40" />
        <circle cx="100" cy="100" r="50" fill="transparent" stroke="var(--success)" stroke-width="40" 
                stroke-dasharray="314" stroke-dashoffset="${dashOffset}" transform="rotate(-90 100 100)" />
    `;
}

function drawTimelineChart(eventGuests) {
    const hours = ['09:00', '10:00', '11:00', '12:00', '13:00'];
    const counts = hours.map(h => eventGuests.filter(g => g.present && g.checkInTime && g.checkInTime.includes(`T${h.split(':')[0]}`)).length);
    const maxVal = Math.max(...counts, 1);
    const points = counts.map((c, i) => `${80 + i * 85},${150 - (c / maxVal) * 100}`).join(' ');
    
    const svg = document.getElementById('timeline-chart');
    svg.innerHTML = `
        <line x1="50" y1="150" x2="450" y2="150" class="chart-axis" />
        <path d="M ${points}" class="chart-line-glow" />
        <path d="M ${points}" class="chart-line" />
        ${counts.map((c, i) => `
            <circle cx="${80 + i * 85}" cy="${150 - (c / maxVal) * 100}" r="5" class="chart-dot" />
            <text x="${80 + i * 85}" y="175" text-anchor="middle" class="chart-text">${hours[i]}</text>
            <text x="${80 + i * 85}" y="${135 - (c / maxVal) * 100}" text-anchor="middle" class="chart-text">${c}</text>
        `).join('')}
    `;
}

function updateMetrics() {
    const eventId = document.getElementById('global-event-select').value;
    const eventGuests = guests.filter(g => g.eventId === eventId);
    const present = eventGuests.filter(g => g.present).length;
    const registered = eventGuests.length;
    const absent = registered - present;
    
    document.getElementById('metric-registered').textContent = registered;
    document.getElementById('metric-present').textContent = present;
    document.getElementById('reception-present-count').textContent = present;
    document.getElementById('metric-absent').textContent = absent;
    document.getElementById('metric-rate').textContent = registered > 0 ? `${Math.round((present / registered) * 100)}%` : '0%';
    
    drawPieChart(present, absent);
    drawTimelineChart(eventGuests);
}

// ==========================================================================
// CONTROLES DE INTERFACE E EXECUTORES
// ==========================================================================

function switchView(viewName) {
    document.querySelectorAll('.view-section').forEach(s => s.classList.remove('active'));
    document.getElementById(`view-${viewName}`).classList.add('active');
    
    const changeProfileBtn = document.getElementById('btn-change-profile');
    changeProfileBtn.style.display = viewName === 'portal' ? 'none' : 'block';
    
    activeProfile = viewName;
    if (viewName === 'receptionist') filterReceptionist();
    if (viewName === 'admin') filterAdmin();
}

function filterReceptionist() {
    const eventId = document.getElementById('global-event-select').value;
    const search = document.getElementById('reception-search').value.toLowerCase();
    const filtered = guests.filter(g => g.eventId === eventId && (
        g.name.toLowerCase().includes(search) ||
        g.cpf.includes(search) ||
        g.email.toLowerCase().includes(search)
    ));
    renderReceptionistTable(filtered);
}

function filterAdmin() {
    const eventId = document.getElementById('global-event-select').value;
    const status = document.getElementById('admin-filter-status').value;
    const filtered = guests.filter(g => g.eventId === eventId && (
        status === 'all' || 
        (status === 'present' && g.present) || 
        (status === 'absent' && !g.present)
    ));
    renderAdminTable(filtered);
}

function handleCheckIn(guestId) {
    const guest = guests.find(g => g.id === guestId);
    if (!guest) return;
    
    guest.present = !guest.present;
    guest.checkInTime = guest.present ? new Date().toISOString() : null;
    
    setStorage('ef_guests', guests);
    showToast(`${guest.name} marcado como ${guest.present ? 'PRESENTE' : 'AUSENTE'}`);
    updateMetrics();
    filterReceptionist();
}

// ==========================================================================
// PROCESSADORES DE FORMULÁRIO E EVENTOS DE ENTRADA
// ==========================================================================

function registerGuest(e) {
    e.preventDefault();
    const eventId = document.getElementById('global-event-select').value;
    const cpf = document.getElementById('reg-cpf').value.replace(/\D/g, '');
    
    if (guests.some(g => g.eventId === eventId && g.cpf === cpf)) {
        return showToast('CPF já cadastrado para este evento!', 'error');
    }
    
    const newGuest = {
        id: `g-${Date.now()}`,
        eventId,
        name: document.getElementById('reg-name').value,
        email: document.getElementById('reg-email').value,
        whatsapp: document.getElementById('reg-whatsapp').value,
        dob: document.getElementById('reg-dob').value,
        cpf,
        present: false,
        checkInTime: null
    };
    
    guests.push(newGuest);
    setStorage('ef_guests', guests);
    showTicket(newGuest);
}

function showTicket(guest) {
    const event = events.find(e => e.id === guest.eventId);
    document.getElementById('ticket-event-title').textContent = event.title;
    document.getElementById('ticket-guest-name').textContent = guest.name;
    document.getElementById('ticket-guest-whatsapp').textContent = guest.whatsapp;
    document.getElementById('ticket-guest-cpf').textContent = maskCPF(guest.cpf);
    
    document.getElementById('modal-ticket').classList.add('active');
    document.getElementById('form-registration').reset();
    showToast('Inscrição concluída com sucesso!');
}

function initEventSelector() {
    const sel = document.getElementById('global-event-select');
    sel.innerHTML = events.map(e => `<option value="${e.id}">${e.title}</option>`).join('');
    sel.addEventListener('change', () => {
        updateMetrics();
        if (activeProfile === 'receptionist') filterReceptionist();
        if (activeProfile === 'admin') filterAdmin();
    });
}

function createNewEvent(e) {
    e.preventDefault();
    const newEvent = {
        id: `ev-${Date.now()}`,
        title: document.getElementById('event-title').value,
        date: document.getElementById('event-date').value
    };
    
    events.push(newEvent);
    setStorage('ef_events', events);
    
    initEventSelector();
    document.getElementById('global-event-select').value = newEvent.id;
    updateMetrics();
    
    document.getElementById('modal-event').classList.remove('active');
    document.getElementById('form-new-event').reset();
    showToast('Novo evento criado e ativado!');
}

// ==========================================================================
// INICIALIZAÇÃO E EVENT LISTENERS
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
    initEventSelector();
    updateMetrics();
    
    // Seleção de Perfil no Portal
    document.querySelectorAll('.profile-card').forEach(card => {
        card.addEventListener('click', () => switchView(card.dataset.profile));
    });
    
    document.getElementById('btn-change-profile').addEventListener('click', () => switchView('portal'));
    document.getElementById('reception-search').addEventListener('input', filterReceptionist);
    document.getElementById('admin-filter-status').addEventListener('change', filterAdmin);
    document.getElementById('form-registration').addEventListener('submit', registerGuest);
    
    // Modais
    document.getElementById('btn-close-ticket').addEventListener('click', () => {
        document.getElementById('modal-ticket').classList.remove('active');
        switchView('portal');
    });
    
    document.getElementById('btn-new-event').addEventListener('click', () => {
        document.getElementById('modal-event').classList.add('active');
    });
    
    document.getElementById('btn-close-event-modal').addEventListener('click', () => {
        document.getElementById('modal-event').classList.remove('active');
    });
    
    document.getElementById('form-new-event').addEventListener('submit', createNewEvent);
    document.getElementById('btn-export-pdf').addEventListener('click', () => window.print());
});
