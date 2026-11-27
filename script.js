//=====================================================================
//=====================================================================
//==                                                                 ==
//==               CROMA CUT  |  ARQUIVO DE COMPORTAMENTO            ==
//==                                                                 ==
//=====================================================================
//=====================================================================
//
// O QUE É ESTE ARQUIVO?
// O script.js faz o site "se mexer": abrir o menu no celular, tocar
// o vídeo de destaque, destacar o link da seção atual e girar o carrossel.
// O que aparece na tela (textos, vídeos, links) fica no index.html,
// e a aparência (cores, tamanhos) fica no style.css.
//
// COMO LER ESTE ARQUIVO
// - Linhas que começam com // são comentários: servem só para explicar.
// - Cada bloco com cabeçalho grande é uma função do site.
// - Você NÃO precisa mexer aqui para trocar vídeos, textos ou cores.
//   Só mexa se quiser mudar o comportamento de algo.
//
// ÍNDICE
// 1. VÍDEO EM DESTAQUE (vídeo de apresentação)
// 2. MENU DO CELULAR
// 3. MENU DO TOPO (fundo ao rolar e link da seção atual)
// 4. SETAS DO CARROSSEL (meus projetos)



//=====================================================================
//===================  1. VÍDEO EM DESTAQUE  ==========================
//=====================================================================
// Mostra a capa do vídeo de apresentação e, ao clicar, toca o vídeo
// ali mesmo. O código do vídeo vem do atributo data-id no index.html.
// Para trocar o vídeo, mude lá (seção "VÍDEO EM DESTAQUE"), não aqui.

// Pega no index.html o botão que tem id="destaque-player"
const destaque = document.querySelector("#destaque-player");

// --- CAPA ---
// O YouTube guarda a capa de todo vídeo em um endereço previsível.
// Tentamos primeiro a capa grande (maxresdefault) e, se ela não existir,
// usamos a média (mqdefault). Se nada carregar, aparece o fundo roxo do CSS.
(function colocarCapaDoDestaque() {
    const base = "https://img.youtube.com/vi/" + destaque.dataset.id + "/";
    const teste = new Image();

    // Deu certo: aplica a capa como imagem de fundo do botão
    teste.onload = function () {
        // Quando a capa grande não existe, o YouTube devolve uma imagem
        // minúscula (menos de 200px). Nesse caso usamos a capa média.
        const arquivo = teste.naturalWidth > 200 ? "maxresdefault.jpg" : "mqdefault.jpg";
        destaque.style.backgroundImage = "url('" + base + arquivo + "')";
    };

    // Deu erro: tenta a capa média
    teste.onerror = function () {
        destaque.style.backgroundImage = "url('" + base + "mqdefault.jpg')";
    };

    teste.src = base + "maxresdefault.jpg";   // começa o teste
})();

// --- CLIQUE ---
// Ao clicar, troca a capa pelo vídeo do YouTube, já tocando.
destaque.addEventListener("click", function () {
    const iframe = document.createElement("iframe");

    // autoplay=1 -> começa a tocar sozinho | rel=0 -> não sugere vídeos de outros canais no fim
    iframe.src = "https://www.youtube.com/embed/" + destaque.dataset.id + "?autoplay=1&rel=0";
    iframe.title = "Vídeo em destaque";
    iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    iframe.allowFullscreen = true;

    destaque.replaceChildren(iframe);   // tira a capa e coloca o vídeo no lugar
});



//=====================================================================
//=====================  2. MENU DO CELULAR  ==========================
//=====================================================================
// No celular o menu fica escondido e abre ao tocar no botão de 3 risquinhos.
// Abrir = colocar a classe "aberto" no menu (o style.css cuida do visual).

const topo = document.querySelector("#topo");              // a barra do topo inteira
const menu = document.querySelector("#menu");              // a lista de links
const menuBotao = document.querySelector("#menu-botao");   // o botão de 3 risquinhos

// Abre (abrir = true) ou fecha (abrir = false) o menu
function alternarMenu(abrir) {
    menu.classList.toggle("aberto", abrir);
    topo.classList.toggle("aberto", abrir);
    // Avisa leitores de tela se o menu está aberto ou fechado
    menuBotao.setAttribute("aria-expanded", abrir ? "true" : "false");
}

// Tocar no botão: se estava fechado abre, se estava aberto fecha
menuBotao.addEventListener("click", function () {
    alternarMenu(!menu.classList.contains("aberto"));
});

// Tocar em qualquer link do menu: fecha o menu (senão ele fica cobrindo a tela)
menu.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () { alternarMenu(false); });
});



//=====================================================================
//=============  3. MENU DO TOPO: FUNDO AO ROLAR E SEÇÃO ATUAL  =======
//=====================================================================

// --- FUNDO AO ROLAR ---
// No alto da página o menu é transparente. Depois de rolar 40px,
// ganha a classe "rolado" e o style.css coloca um fundo escuro nele.
// Para mudar a distância, troque o 40.
function atualizarTopo() {
    topo.classList.toggle("rolado", window.scrollY > 40);
}
window.addEventListener("scroll", atualizarTopo, { passive: true });
atualizarTopo();   // roda uma vez ao abrir a página

// --- LINK DA SEÇÃO ATUAL ---
// Deixa roxo (classe "ativo") o link do menu da seção que está na tela.
const linksDoMenu = menu.querySelectorAll("a[href^='#']");

// Para cada link do menu, acha a seção que ele aponta (#inicio, #trabalhos...)
const secoes = Array.from(linksDoMenu)
    .map(function (link) { return document.querySelector(link.getAttribute("href")); })
    .filter(Boolean);

// IntersectionObserver avisa quando uma seção entra na área central da tela.
// O "rootMargin" define essa área: ignora 40% do topo e 55% de baixo.
if ("IntersectionObserver" in window) {
    const observador = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (entrada) {
            if (!entrada.isIntersecting) return;
            linksDoMenu.forEach(function (link) {
                link.classList.toggle("ativo", link.getAttribute("href") === "#" + entrada.target.id);
            });
        });
    }, { rootMargin: "-40% 0px -55% 0px" });

    secoes.forEach(function (secao) { observador.observe(secao); });
}



//=====================================================================
//===============  4. SETAS DO CARROSSEL (MEUS PROJETOS)  =============
//=====================================================================
// As setas < e > andam quase uma "tela" de vídeos para cada lado.
// No celular as setas somem e o carrossel se arrasta com o dedo.

const trilho = document.querySelector("#trilho");   // a fileira de vídeos

// sentido: -1 anda para a esquerda | 1 anda para a direita
function rolarTrilho(sentido) {
    // 0.8 = anda 80% da largura visível. Aumente para andar mais por clique.
    trilho.scrollBy({ left: sentido * trilho.clientWidth * 0.8, behavior: "smooth" });
}

document.querySelector("#seta-esq").addEventListener("click", function () { rolarTrilho(-1); });
document.querySelector("#seta-dir").addEventListener("click", function () { rolarTrilho(1); });
