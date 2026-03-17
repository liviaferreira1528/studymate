const chatMessages = document.getElementById("mensagens");
const questionInput = document.getElementById("pergunta");
const sendButton = document.getElementById("sendButton");
const typingIndicator = document.getElementById("typingIndicator");
const chatOverlay = document.getElementById("chat-overlay");
const chatContainer = document.getElementById("chat-container");
const chatFloatButton = document.getElementById("chat-float-button");
const backToTopBtn = document.getElementById("backToTopBtn");
const quickQuestionsContainer = document.getElementById("quick-questions-chat");
const mainHeader = document.getElementById("mainHeader");

let conversationHistory = [];
const USAR_IA_SIMULADA_LOCAL = true;
let isChatModalActive = false;

const currentYearSpan = document.getElementById('currentYear');
if (currentYearSpan) {
    currentYearSpan.textContent = new Date().getFullYear();
}

window.onscroll = function() {
    if (document.body.scrollTop > 100 || document.documentElement.scrollTop > 100) {
        backToTopBtn.style.display = "flex";
    } else {
        backToTopBtn.style.display = "none";
    }
    if (window.scrollY > 30) {
        mainHeader.classList.add('scrolled');
    } else {
        mainHeader.classList.remove('scrolled');
    }
};

backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

function openChatLogic(asModal, initialMessage = "") {
    if (asModal) {
        isChatModalActive = true;
        chatOverlay.appendChild(chatContainer);
        chatContainer.classList.remove('corner-chat');
        chatOverlay.classList.add('visible');
        chatFloatButton.classList.add('hidden-by-modal');
    } else {
        isChatModalActive = false;
        if (chatContainer.parentNode === chatOverlay) {
            document.body.appendChild(chatContainer);
        }
        chatContainer.classList.add('corner-chat', 'visible');
        chatOverlay.classList.remove('visible');
    }

    if (conversationHistory.length === 0 && !initialMessage) {
        adicionarMensagem("Olá! Sou o Assistente de Estudos do StudyMate.br. Como posso te ajudar hoje?", 'bot');
    }
    if (initialMessage) {
        let ultimaMsgUsuario = "";
        for (let i = conversationHistory.length - 1; i >= 0; i--) {
            if (conversationHistory[i].role === 'user') {
                ultimaMsgUsuario = conversationHistory[i].content;
                break;
            }
        }
        if (ultimaMsgUsuario !== initialMessage) {
            conversationHistory.push({ role: "user", content: initialMessage });
        }
        adicionarMensagem(initialMessage, 'user', true);
        questionInput.value = initialMessage;
        enviarPergunta();
    }
    renderQuickQuestions();
    questionInput.focus();
}

function openChatAsModal(initialMessage = "") {
    openChatLogic(true, initialMessage);
}

function openChatAsCorner(initialMessage = "") {
    openChatLogic(false, initialMessage);
}

function openChat(initialMessage = "") {
    openChatAsModal(initialMessage);
}

function openChatWithMessage(message) {
    openChatAsModal(message);
}

function closeChat() {
    if (isChatModalActive) {
        chatOverlay.classList.remove('visible');
    } else {
        chatContainer.classList.remove('visible', 'corner-chat');
    }
    chatFloatButton.classList.remove('hidden-by-modal');
    isChatModalActive = false;
}

const quickQuestionsData = [
    { display: "Sobre os planos", question: "Quais são os planos do StudyMate.br?" },
    { display: "Como resumir?", question: "Como funcionam os resumos inteligentes?" },
    { display: "Dicas de Foco", question: "Me dê dicas de produtividade para estudar." },
    { display: "Criar Cronograma", question: "Como posso criar um cronograma de estudos?" }
];

function renderQuickQuestions() {
    quickQuestionsContainer.innerHTML = '';
    if (conversationHistory.length < 5 || (conversationHistory.length > 0 && conversationHistory[conversationHistory.length - 1].role === 'assistant')) {
        quickQuestionsData.forEach(q => {
            const btn = document.createElement('button');
            btn.classList.add('quick-question-btn-chat');
            btn.textContent = q.display;
            btn.onclick = () => {
                questionInput.value = q.question;
                enviarPergunta();
            };
            quickQuestionsContainer.appendChild(btn);
        });
        quickQuestionsContainer.style.display = 'flex';
    } else {
        quickQuestionsContainer.style.display = 'none';
    }
}

function hideQuickQuestionsTemporarily() {
    quickQuestionsContainer.style.display = 'none';
}

function getSimpleBotResponse(userInput) {
    const lowerInput = userInput.toLowerCase();
    let botResponse = "Desculpe, não entendi bem. Você pode perguntar sobre como usar o StudyMate, nossos recursos, ou tirar dúvidas de matérias como Química, Física, etc.";

    if (lowerInput.includes("olá") || lowerInput.includes("oi")) {
        botResponse = "Olá! Sou o assistente StudyMate.br. Como posso te ajudar a otimizar seus estudos hoje?";
    } else if (lowerInput.includes("como você está")) {
        botResponse = "Estou funcionando perfeitamente, pronto para te ajudar!";
    } else if (lowerInput.includes("obrigado") || lowerInput.includes("valeu")) {
        botResponse = "De nada! Se precisar de mais alguma coisa, é só chamar! 😊";
    } else if (lowerInput.includes("planos do studymate.br") || lowerInput.includes("quais são os planos") || lowerInput.includes("quais os planos") || lowerInput.includes("plano gratuito") || lowerInput.includes("plano pro")) {
        botResponse = "Temos o Plano Gratuito, ótimo para começar, com resumos limitados (5/dia) e cronograma básico. E o Plano Pro por R$19,99/mês, com resumos ILIMITADOS, cronogramas inteligentes e adaptativos, análise de progresso detalhada e suporte prioritário! Qual deles te interessa mais ou quer saber mais detalhes?";
    } else if (lowerInput.includes("como funcionam os resumos inteligentes") || lowerInput.includes("como resumir")) {
        botResponse = "É simples! Você fornece o texto ou material, e nossa IA analisa e cria um resumo conciso, destacando os pontos mais importantes. Ideal para revisões rápidas e eficientes!";
    } else if (lowerInput.includes("dicas de produtividade para estudar") || lowerInput.includes("dicas de foco")) {
        botResponse = "Claro! 1. Defina metas claras para cada sessão de estudo. 2. Use a técnica Pomodoro (25 min focado, 5 min pausa). 3. Elimine distrações (celular no silencioso!). O Plano Pro oferece dicas personalizadas pela IA!";
    } else if (lowerInput.includes("criar um cronograma de estudos") || lowerInput.includes("como criar cronograma")) {
        botResponse = "Para criar seu cronograma, você informa suas matérias, horários disponíveis e prazos. A IA do StudyMate organiza tudo para você, otimizando seu tempo. No Plano Pro, o cronograma é ainda mais adaptativo!";
    } else if (lowerInput.includes("como o studymate pode me ajudar") || lowerInput.includes("como o studymate funciona")) {
        botResponse = "O StudyMate usa Inteligência Artificial para te ajudar a estudar de forma mais inteligente! Oferecemos resumos automáticos, cronogramas personalizados que se adaptam à sua rotina, dicas de foco e, no futuro, acompanhamento de progresso. Nosso objetivo é tornar seu aprendizado mais eficiente e agradável. Experimente nossos recursos ou me pergunte algo específico!";
    } else if (lowerInput.includes("quero saber mais sobre o studymate")) {
        botResponse = "Que ótimo! O StudyMate.br é uma plataforma que usa IA para te ajudar a organizar seus estudos, criar resumos, planejar seu tempo com cronogramas e te dar dicas para manter o foco. Temos um plano gratuito para você começar e um plano Pro com ainda mais recursos por R$19,99/mês. Quer saber sobre alguma funcionalidade específica ou sobre os planos?";
    } else if (lowerInput.includes("quero assinar o plano pro de r$19,99") || lowerInput.includes("quero o plano pro")) {
        botResponse = "Excelente escolha o Plano Pro! Para assinar, clique no botão 'Assinar Plano Pro' na seção Planos da página. Ele te dará acesso ilimitado a todos os recursos avançados!";
    } else if (lowerInput.includes("quero o plano gratuito")) {
        botResponse = "Ótimo! O Plano Gratuito é perfeito para começar. Basta se cadastrar na plataforma e já terá acesso aos recursos básicos sem custo algum!";
    }

    return botResponse;
}

async function enviarPergunta() {
    const pergunta = questionInput.value.trim();
    if (!pergunta) return;

    let perguntaJaNoHistorico = false;
    if (conversationHistory.length > 0 &&
        conversationHistory[conversationHistory.length - 1].role === "user" &&
        conversationHistory[conversationHistory.length - 1].content === pergunta) {
        perguntaJaNoHistorico = true;
    }

    if (!perguntaJaNoHistorico) {
        conversationHistory.push({ role: "user", content: pergunta });
        adicionarMensagem(pergunta, 'user');
    }

    questionInput.value = "";
    sendButton.disabled = true;
    typingIndicator.classList.add('visible');
    chatMessages.scrollTop = chatMessages.scrollHeight;
    hideQuickQuestionsTemporarily();

    if (USAR_IA_SIMULADA_LOCAL) {
        setTimeout(() => {
            const respostaDoBot = getSimpleBotResponse(pergunta);
            conversationHistory.push({ role: "assistant", content: respostaDoBot });
            adicionarMensagem(respostaDoBot, 'bot');
            sendButton.disabled = false;
            typingIndicator.classList.remove('visible');
            chatMessages.scrollTop = chatMessages.scrollHeight;
            renderQuickQuestions();
            questionInput.focus();
        }, 700 + Math.random() * 600);
    }
}

function adicionarMensagem(texto, tipo, ehMsgInicialDeUi = false) {
    if (ehMsgInicialDeUi && tipo === 'user') {
        const ultimaMsgElement = chatMessages.lastElementChild;
        if (ultimaMsgElement && ultimaMsgElement.classList.contains('user-message') && ultimaMsgElement.querySelector('.text-content').textContent === texto) {
            return;
        }
    }

    const mensagemDiv = document.createElement('div');
    mensagemDiv.classList.add('mensagem', `${tipo}-message`);
    const avatarDiv = document.createElement('div');
    avatarDiv.classList.add('avatar', `${tipo}-avatar`);
    avatarDiv.textContent = tipo === 'user' ? '👤' : '🤖';
    const textContentDiv = document.createElement('div');
    textContentDiv.classList.add('text-content');
    textContentDiv.textContent = texto;
    if (tipo === 'user') {
        mensagemDiv.appendChild(textContentDiv);
        mensagemDiv.appendChild(avatarDiv);
    } else {
        mensagemDiv.appendChild(avatarDiv);
        mensagemDiv.appendChild(textContentDiv);
    }
    chatMessages.appendChild(mensagemDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

questionInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter' && !sendButton.disabled) {
        e.preventDefault();
        enviarPergunta();
    }
});

function scrollToSection(event, sectionId) {
    event.preventDefault();
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && (chatOverlay.classList.contains('visible') || chatContainer.classList.contains('visible'))) {
        closeChat();
    }
});