/**
 * ENSAO LaTeX Generator - Frontend JavaScript v4.0 CORRIGÉ
 * Gestion complète de l'interface et des APIs
 * TOUTES LES FONCTIONS SONT GLOBALES POUR ONCLICK
 */

// Configuration
let LAST_LATEX = "";
const API_URL = 'http://localhost:5000/api';
let currentUser = null;
let chatHistory = [];
let apiProvider = 'groq';
let apiKey = '';

// ==================== INITIALISATION ====================

document.addEventListener('DOMContentLoaded', function() {
    // Charger les données depuis localStorage
    loadUserData();
    loadApiSettings();
    
    // Initialiser les event listeners
    initEventListeners();
    
    // Vérifier l'état de connexion
    checkAuthState();
});

function initEventListeners() {
    // Formulaires d'authentification
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('registerForm').addEventListener('submit', handleRegister);
    
    // Formulaire de chat
    document.getElementById('chatForm').addEventListener('submit', handleChatSubmit);
    
    // Changement de provider
    document.getElementById('apiProvider').addEventListener('change', handleProviderChange);
    
    // Enter pour envoyer
    document.getElementById('userMessage').addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            document.getElementById('chatForm').dispatchEvent(new Event('submit'));
        }
    });
}

// ==================== NAVIGATION (FONCTIONS GLOBALES) ====================

window.showWelcome = function() {
    document.getElementById('welcomePage').style.display = 'flex';
    document.getElementById('authPage').style.display = 'none';
    document.getElementById('mainApp').style.display = 'none';
}

window.showAuth = function(mode) {
    document.getElementById('welcomePage').style.display = 'none';
    document.getElementById('authPage').style.display = 'flex';
    document.getElementById('mainApp').style.display = 'none';
    
    if (mode === 'login') {
        document.getElementById('authTitle').textContent = 'Connexion';
        document.getElementById('loginForm').style.display = 'block';
        document.getElementById('registerForm').style.display = 'none';
        document.getElementById('switchText').innerHTML = 
            'Pas encore de compte ? <a href="#" onclick="toggleAuthMode()">S\'inscrire</a>';
    } else {
        document.getElementById('authTitle').textContent = 'Inscription';
        document.getElementById('loginForm').style.display = 'none';
        document.getElementById('registerForm').style.display = 'block';
        document.getElementById('switchText').innerHTML = 
            'Déjà un compte ? <a href="#" onclick="toggleAuthMode()">Se connecter</a>';
    }
}

window.toggleAuthMode = function() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const authTitle = document.getElementById('authTitle');
    const switchText = document.getElementById('switchText');
    
    if (loginForm.style.display === 'none') {
        authTitle.textContent = 'Connexion';
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
        switchText.innerHTML = 
            'Pas encore de compte ? <a href="#" onclick="toggleAuthMode()">S\'inscrire</a>';
    } else {
        authTitle.textContent = 'Inscription';
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
        switchText.innerHTML = 
            'Déjà un compte ? <a href="#" onclick="toggleAuthMode()">Se connecter</a>';
    }
}

window.showMainApp = function() {
    document.getElementById('welcomePage').style.display = 'none';
    document.getElementById('authPage').style.display = 'none';
    document.getElementById('mainApp').style.display = 'block';
    
    // Mettre à jour les infos utilisateur
    if (currentUser) {
        document.getElementById('userName').textContent = currentUser.name;
        document.getElementById('userEmail').textContent = currentUser.email;
        document.getElementById('accountName').textContent = currentUser.name;
        document.getElementById('accountEmail').textContent = currentUser.email;
        document.getElementById('accountDate').textContent = 
            new Date(currentUser.createdAt).toLocaleDateString('fr-FR');
    }
}

window.showSection = function(sectionName) {
    // Cacher toutes les sections
    document.querySelectorAll('.section').forEach(section => {
        section.style.display = 'none';
    });
    
    // Retirer la classe active de tous les liens
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Afficher la section demandée
    const sectionMap = {
        'generator': 'generatorSection',
        'history': 'historySection',
        'settings': 'settingsSection',
        'account': 'accountSection'
    };
    
    const titleMap = {
        'generator': 'Générateur LaTeX',
        'history': 'Historique',
        'settings': 'Paramètres API',
        'account': 'Mon compte'
    };
    
    document.getElementById(sectionMap[sectionName]).style.display = 'block';
    document.getElementById('sectionTitle').textContent = titleMap[sectionName];
    
    // Activer le lien correspondant (si event existe)
    const clickedLink = event ? event.target.closest('.nav-item') : null;
    if (clickedLink) {
        clickedLink.classList.add('active');
    }
}

window.toggleSidebar = function() {
    document.getElementById('sidebar').classList.toggle('active');
}

window.logout = function() {
    if (confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
        currentUser = null;
        localStorage.removeItem('ensao_current_user');
        chatHistory = [];
        window.showWelcome();
        showNotification('Déconnexion réussie', 'success');
    }
}

// ==================== AUTHENTIFICATION ====================

function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    // Simuler la connexion (localStorage pour dev)
    const users = JSON.parse(localStorage.getItem('ensao_users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        currentUser = user;
        localStorage.setItem('ensao_current_user', JSON.stringify(user));
        window.showMainApp();
        showNotification('Connexion réussie !', 'success');
    } else {
        showNotification('Email ou mot de passe incorrect', 'error');
    }
}

function handleRegister(e) {
    e.preventDefault();
    
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    
    // Validation
    if (!email.includes('@')) {
        showNotification('Email invalide', 'error');
        return;
    }
    
    if (password.length < 6) {
        showNotification('Le mot de passe doit contenir au moins 6 caractères', 'error');
        return;
    }
    
    // Vérifier si l'email existe déjà
    const users = JSON.parse(localStorage.getItem('ensao_users') || '[]');
    if (users.find(u => u.email === email)) {
        showNotification('Cet email est déjà utilisé', 'error');
        return;
    }
    
    // Créer le nouvel utilisateur
    const newUser = {
        id: Date.now().toString(),
        name,
        email,
        password,
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem('ensao_users', JSON.stringify(users));
    
    // Connexion automatique
    currentUser = newUser;
    localStorage.setItem('ensao_current_user', JSON.stringify(newUser));
    
    window.showMainApp();
    showNotification('Compte créé avec succès !', 'success');
}

function checkAuthState() {
    const user = localStorage.getItem('ensao_current_user');
    if (user) {
        currentUser = JSON.parse(user);
        window.showMainApp();
    } else {
        window.showWelcome();
    }
}

function loadUserData() {
    const user = localStorage.getItem('ensao_current_user');
    if (user) {
        currentUser = JSON.parse(user);
    }
    
    const history = localStorage.getItem('ensao_chat_history');
    if (history) {
        chatHistory = JSON.parse(history);
    }
}

// ==================== CHAT / GÉNÉRATION LATEX ====================

async function handleChatSubmit(e) {
    e.preventDefault();
    
    const messageInput = document.getElementById('userMessage');
    const message = messageInput.value.trim();
    
    if (!message) return;
    
    // Vérifier que l'API est configurée
    if (!apiKey) {
        showNotification('⚠️ Veuillez d\'abord configurer votre clé API dans les paramètres', 'error');
        window.showSection('settings');
        return;
    }
    
    // Ajouter le message utilisateur
    addMessageToChat('user', message);
    messageInput.value = '';
    
    // Désactiver le bouton d'envoi
    const sendButton = document.getElementById('sendButton');
    sendButton.disabled = true;
    sendButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Génération...';
    
    // Ajouter l'indicateur de chargement
    addLoadingIndicator();
    
    try {
        // Appeler l'API
        const response = await fetch(`${API_URL}/generate-latex`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message: message,
                apiKey: apiKey
            })
        });
        
        const data = await response.json();
        
        // Retirer l'indicateur de chargement
        removeLoadingIndicator();
        
        if (data.success) {
            // Ajouter la réponse LaTeX
            addMessageToChat('ai', data.latex, true);
            
            // Sauvegarder dans l'historique
            saveToHistory(message, data.latex);
            
            showNotification('✅ LaTeX généré avec succès !', 'success');
        } else {
            throw new Error(data.error || 'Erreur lors de la génération');
        }
        
    } catch (error) {
        console.error('Erreur:', error);
        removeLoadingIndicator();
        addMessageToChat('ai', `❌ Erreur : ${error.message}\n\nSuggestions :\n1. Vérifiez votre clé API dans les paramètres\n2. Vérifiez votre connexion internet\n3. Assurez-vous que le backend est démarré\n4. Essayez avec un autre provider IA`, false);
        showNotification('Erreur lors de la génération', 'error');
    } finally {
        // Réactiver le bouton
        sendButton.disabled = false;
        sendButton.innerHTML = '<i class="fas fa-paper-plane"></i> Générer';
    }
}

function addMessageToChat(type, content, isLatex = false) {
    const messagesContainer = document.getElementById('chatMessages');
    
    // Retirer le message de bienvenue si présent
    const welcomeMsg = messagesContainer.querySelector('.welcome-message');
    if (welcomeMsg) {
        welcomeMsg.remove();
    }
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `message message-${type}`;
    
    if (type === 'user') {
        messageDiv.innerHTML = `
            <div class="message-content">
                ${escapeHtml(content)}
            </div>
        `;
    } else {
        if (isLatex) {
            messageDiv.innerHTML = `
                <div class="message-avatar">
                    <i class="fas fa-robot"></i>
                </div>
                <div class="message-content">
                    <div class="latex-code">
                        <div class="code-header">
                            <span>📄 Code LaTeX généré</span>
                            <div class="code-actions">
                                <button onclick="copyLatexCode(this)">
                                    <i class="fas fa-copy"></i> Copier
                                </button>
                                <button onclick="downloadLatexAsTex(this)">
                                    <i class="fas fa-file-code"></i> Télécharger .tex
                                </button>
                                <button onclick="downloadLatexAsPdf(this)">
                                    <i class="fas fa-file-pdf"></i> Télécharger PDF
                                </button>
                            </div>
                        </div>
                        <pre><code>${escapeHtml(content)}</code></pre>
                    </div>
                    <p style="margin-top: 1rem; color: #7f8c8d;">
                        💡 <strong>Astuce :</strong> Vous pouvez télécharger directement en PDF ou copier le code LaTeX et le compiler sur 
                        <a href="https://www.overleaf.com" target="_blank">Overleaf</a>.
                    </p>
                </div>
            `;
        } else {
            messageDiv.innerHTML = `
                <div class="message-avatar">
                    <i class="fas fa-robot"></i>
                </div>
                <div class="message-content">
                    ${escapeHtml(content).replace(/\n/g, '<br>')}
                </div>
            `;
        }
    }
    
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function addLoadingIndicator() {
    const messagesContainer = document.getElementById('chatMessages');
    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'message loading-message';
    loadingDiv.id = 'loadingIndicator';
    loadingDiv.innerHTML = `
        <div class="message-avatar">
            <i class="fas fa-robot"></i>
        </div>
        <div class="message-content">
            <div class="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
            </div>
        </div>
    `;
    messagesContainer.appendChild(loadingDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function removeLoadingIndicator() {
    const loading = document.getElementById('loadingIndicator');
    if (loading) {
        loading.remove();
    }
}

// ==================== ACTIONS LATEX (FONCTIONS GLOBALES) ====================

window.copyLatexCode = function(button) {
    const codeBlock = button.closest('.latex-code').querySelector('code');
    const code = codeBlock.textContent;
    
    navigator.clipboard.writeText(code).then(() => {
        const originalText = button.innerHTML;
        button.innerHTML = '<i class="fas fa-check"></i> Copié !';
        setTimeout(() => {
            button.innerHTML = originalText;
        }, 2000);
        showNotification('Code LaTeX copié dans le presse-papiers', 'success');
    }).catch(err => {
        showNotification('Erreur lors de la copie', 'error');
    });
}

window.downloadLatexAsTex = function(button) {
    const codeBlock = button.closest('.latex-code').querySelector('code');
    const code = codeBlock.textContent;
    
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ensao-memoire-${Date.now()}.tex`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showNotification('Fichier LaTeX (.tex) téléchargé', 'success');
}


window.downloadLatexAsPdf = async function(button) {
    const codeBlock = button.closest('.latex-code').querySelector('code');
    const latexCode = codeBlock.textContent;

    const response = await fetch('http://localhost:5000/api/compile-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ latexCode })
    });

    if (!response.ok) {
        alert('Erreur compilation PDF');
        return;
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'rapport.pdf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    URL.revokeObjectURL(url);
};


function saveToHistory(userMessage, latexCode) {
    const historyItem = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        userMessage: userMessage,
        latexCode: latexCode,
        provider: apiProvider
    };
    
    chatHistory.unshift(historyItem);
    
    // Limiter à 50 entrées
    if (chatHistory.length > 50) {
        chatHistory = chatHistory.slice(0, 50);
    }
    
    localStorage.setItem('ensao_chat_history', JSON.stringify(chatHistory));
    updateHistoryDisplay();
}

// ==================== HISTORIQUE (FONCTIONS GLOBALES) ====================

function updateHistoryDisplay() {
    const historyList = document.getElementById('historyList');
    
    if (chatHistory.length === 0) {
        historyList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-folder-open"></i>
                <p>Aucun historique pour le moment</p>
            </div>
        `;
        return;
    }
    
    historyList.innerHTML = chatHistory.map(item => `
        <div class="history-item">
            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 0.5rem;">
                <strong>${escapeHtml(item.userMessage.substring(0, 100))}...</strong>
                <small>${new Date(item.timestamp).toLocaleString('fr-FR')}</small>
            </div>
            <small style="color: #7f8c8d;">Provider: ${item.provider}</small>
            <div style="margin-top: 0.5rem;">
                <button class="btn btn-sm btn-outline-primary" onclick="viewHistoryItem('${item.id}')">
                    <i class="fas fa-eye"></i> Voir
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteHistoryItem('${item.id}')">
                    <i class="fas fa-trash"></i> Supprimer
                </button>
            </div>
        </div>
    `).join('');
}

window.viewHistoryItem = function(id) {
    const item = chatHistory.find(h => h.id === id);
    if (item) {
        window.showSection('generator');
        document.getElementById('chatMessages').innerHTML = '';
        addMessageToChat('user', item.userMessage);
        addMessageToChat('ai', item.latexCode, true);
    }
}

window.deleteHistoryItem = function(id) {
    if (confirm('Supprimer cet élément de l\'historique ?')) {
        chatHistory = chatHistory.filter(h => h.id !== id);
        localStorage.setItem('ensao_chat_history', JSON.stringify(chatHistory));
        updateHistoryDisplay();
        showNotification('Élément supprimé', 'success');
    }
}

// ==================== PARAMÈTRES API (FONCTIONS GLOBALES) ====================

function loadApiSettings() {
    const savedProvider = localStorage.getItem('ensao_api_provider');
    const savedKey = localStorage.getItem('ensao_api_key');
    
    if (savedProvider) {
        apiProvider = savedProvider;
        document.getElementById('apiProvider').value = savedProvider;
    }
    
    if (savedKey) {
        apiKey = savedKey;
        document.getElementById('apiKeyInput').value = savedKey;
    }
    
    updateProviderInfo();
    updateApiStatus();
}

function handleProviderChange(e) {
    apiProvider = e.target.value;
    updateProviderInfo();
}

function updateProviderInfo() {
    const urls = {
        groq: 'https://console.groq.com',
        huggingface: 'https://huggingface.co/settings/tokens',
        cohere: 'https://dashboard.cohere.com/api-keys',
        together: 'https://api.together.xyz/settings/api-keys',
        mistral: 'https://console.mistral.ai/'
    };
    
    const names = {
        groq: 'Groq',
        huggingface: 'Hugging Face',
        cohere: 'Cohere',
        together: 'Together AI',
        mistral: 'Mistral AI'
    };
    
    document.getElementById('providerUrl').href = urls[apiProvider];
    document.getElementById('providerUrl').textContent = urls[apiProvider];
    document.getElementById('apiProviderName').textContent = names[apiProvider];
}

function updateApiStatus() {
    const statusIndicator = document.getElementById('apiStatus');
    if (apiKey) {
        statusIndicator.style.background = 'var(--success-color)';
    } else {
        statusIndicator.style.background = 'var(--warning-color)';
    }
}

window.toggleApiKeyVisibility = function() {
    const input = document.getElementById('apiKeyInput');
    const icon = document.getElementById('apiKeyToggleIcon');
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

window.saveApiSettings = function() {
    const provider = document.getElementById('apiProvider').value;
    const key = document.getElementById('apiKeyInput').value.trim();
    
    if (!key) {
        showNotification('Veuillez entrer une clé API', 'error');
        return;
    }
    
    apiProvider = provider;
    apiKey = key;
    
    localStorage.setItem('ensao_api_provider', provider);
    localStorage.setItem('ensao_api_key', key);
    
    updateApiStatus();
    showNotification('✅ Paramètres API enregistrés', 'success');
}

window.testApiConnection = async function() {
    const provider = document.getElementById('apiProvider').value;
    const key = document.getElementById('apiKeyInput').value.trim();
    
    if (!key) {
        showNotification('Veuillez entrer une clé API', 'error');
        return;
    }
    
    const testResult = document.getElementById('testResult');
    testResult.style.display = 'block';
    testResult.className = 'test-result';
    testResult.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Test en cours...';
    
    try {
        const response = await fetch(`${API_URL}/test-connection`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                provider: provider,
                apiKey: key
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            testResult.className = 'test-result success';
            testResult.innerHTML = `
                <i class="fas fa-check-circle"></i>
                <strong>Connexion réussie !</strong><br>
                Provider: ${provider}<br>
                ${data.preview ? 'Aperçu: ' + data.preview : ''}
            `;
            showNotification('✅ Connexion API réussie', 'success');
        } else {
            throw new Error(data.message);
        }
        
    } catch (error) {
        testResult.className = 'test-result error';
        testResult.innerHTML = `
            <i class="fas fa-times-circle"></i>
            <strong>Échec de la connexion</strong><br>
            ${error.message}
        `;
        showNotification('❌ Échec du test de connexion', 'error');
    }
}

// ==================== UTILITAIRES ====================

function showNotification(message, type = 'info') {
    // Créer la notification
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : '#3498db'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 10px;
        box-shadow: 0 5px 20px rgba(0,0,0,0.2);
        z-index: 9999;
        animation: slideIn 0.3s ease-out;
        max-width: 400px;
        white-space: pre-line;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Retirer après 4 secondes
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 4000);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Ajouter les animations CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
