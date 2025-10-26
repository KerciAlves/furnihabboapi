/* =========================================================
   HABBO FURNI EXPLORER – JS EXTERNO PARA BLOGGER
   Autor: Kerci / Truutyut
   ========================================================= */

(async function () {
  // ======= CONFIGURAÇÕES =======
  const TOKEN = "177|u42GxB2bneeAF91B0lvSkCSRX8Pvrk1MnefxkKAuf069da11";
  const BASE_URL = "https://habbofurni.com/api/v1";

  // ======= CRIAÇÃO DA ESTRUTURA =======
  document.body.innerHTML = `
  <style>
    body{margin:0;font-family:'Poppins',sans-serif;background:#2c2c2c url(https://images.habbo.com/c_images/backgrounds2/bg_pattern_carpants.gif) repeat;color:#fff;image-rendering:pixelated;overflow-x:hidden}
    #hf-exclusive{min-height:100vh;display:flex;flex-direction:column;align-items:center;padding:20px;box-sizing:border-box}
    h1{text-align:center;color:#3d5afe;text-shadow:1px 1px 2px #000;margin:10px 0 20px}
    .hf-toolbar{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-bottom:20px}
    select,input,button{padding:8px 12px;border-radius:8px;border:none;font-size:14px}
    input{width:220px}
    button{background:#364fc9;color:#fff;cursor:pointer;transition:.2s}
    button:hover{background:#4f66ff}
    #hf-results{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:14px;width:100%;max-width:1000px}
    .hf-card{background:#3a3a3a;border:2px solid #4a4a4a;border-radius:10px;padding:10px;text-align:center;transition:transform .2s,box-shadow .2s}
    .hf-card:hover{transform:scale(1.05);box-shadow:0 0 8px #364fc9}
    .hf-card img{width:64px;height:64px;object-fit:contain;image-rendering:pixelated}
    .hf-card p{margin:5px 0 0;font-size:12px}
    #hf-more{margin:25px auto;display:block;background:#222;border-radius:8px;color:#fff;border:1px solid #555;padding:8px 14px}
    #hf-more:hover{background:#333}
    #hf-loader{position:fixed;inset:0;background:rgba(0,0,0,.85);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;z-index:9999}
    .hf-spinner{width:50px;height:50px;border:5px solid #555;border-top:5px solid #3d5afe;border-radius:50%;animation:spin 1s linear infinite;margin-bottom:10px}
    @keyframes spin{to{transform:rotate(360deg)}}
    #hf-popup{position:fixed;inset:0;background:rgba(0,0,0,.8);display:none;justify-content:center;align-items:center;z-index:10000}
    #hf-popup-content{background:#2c2c2c;border:2px solid #3d5afe;border-radius:12px;padding:20px;max-width:480px;color:#fff;text-align:center}
    #hf-popup-content img{width:80px;height:80px;image-rendering:pixelated;margin-bottom:10px}
    #hf-close{background:#3d5afe;border:none;border-radius:6px;color:#fff;padding:6px 10px;margin-top:12px;cursor:pointer}
    #hf-close:hover{background:#4f66ff}
  </style>

  <div id="hf-exclusive">
    <div id="hf-loader">
      <div class="hf-spinner"></div>
      <p>Carregando Habbo Furni Explorer...</p>
    </div>
    <h1>🎮 Habbo Furni Explorer</h1>
    <div class="hf-toolbar">
      <input id="hf-search" type="text" placeholder="Buscar mobília...">
      <select id="hf-hotel">
        <option value="2" selected>Habbo BR (.com.br)</option>
        <option value="1">Habbo COM (.com)</option>
        <option value="3">Habbo ES (.es)</option>
        <option value="5">Habbo FR (.fr)</option>
        <option value="6">Habbo DE (.de)</option>
        <option value="7">Habbo IT (.it)</option>
      </select>
      <select id="hf-category"><option value="">Todas as categorias</option></select>
      <button id="hf-btn">Buscar</button>
    </div>
    <div id="hf-results"></div>
    <button id="hf-more" style="display:none;">Carregar mais</button>
  </div>
  <div id="hf-popup"><div id="hf-popup-content"></div></div>
  `;

  const loader = document.getElementById("hf-loader");
  const results = document.getElementById("hf-results");
  const popup = document.getElementById("hf-popup");
  const popupContent = document.getElementById("hf-popup-content");
  const moreBtn = document.getElementById("hf-more");

  let currentPage = 1;
  let currentSearch = "";
  let currentCategory = "";
  let currentHotel = 2;

  // ======= FUNÇÃO: TRADUZIR =======
  async function translate(text) {
    try {
      const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|pt-br`);
      const data = await res.json();
      return data.responseData.translatedText || text;
    } catch {
      return text;
    }
  }

  // ======= FUNÇÃO: BUSCAR CATEGORIAS =======
  async function fetchCategories() {
    try {
      const res = await fetch(`${BASE_URL}/furniture/categories`, {
        headers: {
          "Authorization": "Bearer " + TOKEN,
          "X-Hotel-ID": currentHotel,
          "Accept": "application/json"
        }
      });
      const data = await res.json();
      const select = document.getElementById("hf-category");
      data.forEach(cat => {
        const opt = document.createElement("option");
        opt.value = cat;
        opt.textContent = cat;
        select.appendChild(opt);
      });
    } catch (e) {
      console.error("Erro ao carregar categorias", e);
    } finally {
      loader.style.display = "none";
    }
  }

  // ======= FUNÇÃO: BUSCAR MOBÍLIAS =======
  async function fetchFurni(page = 1) {
    loader.style.display = "flex";
    try {
      const query = `?per_page=24&page=${page}&search=${currentSearch}&category=${currentCategory}`;
      const res = await fetch(`${BASE_URL}/furniture${query}`, {
        headers: {
          "Authorization": "Bearer " + TOKEN,
          "X-Hotel-ID": currentHotel,
          "Accept": "application/json"
        }
      });
      const json = await res.json();
      json.data.forEach(async (item) => {
        const f = item.hotelData;
        const namePT = await translate(f.name);
        const card = document.createElement("div");
        card.className = "hf-card";
        card.innerHTML = `
          <img src="${f.icon?.url || 'https://via.placeholder.com/64'}" alt="${f.name}">
          <p><strong>${namePT}</strong></p>
          <p>${f.category}</p>
        `;
        card.addEventListener("click", () => showPopup(f));
        results.appendChild(card);
      });
      const meta = json.meta;
      moreBtn.style.display = meta.current_page < meta.last_page ? "block" : "none";
    } catch (e) {
      console.error("Erro ao buscar mobílias", e);
      alert("Erro ao buscar mobílias.");
    } finally {
      loader.style.display = "none";
    }
  }

  // ======= FUNÇÃO: POPUP DE DETALHES =======
  function showPopup(f) {
    popup.style.display = "flex";
    popupContent.innerHTML = `
      <img src="${f.icon?.url}" alt="${f.name}">
      <h2>${f.name}</h2>
      <p>${f.description || "Sem descrição"}</p>
      <p><strong>Categoria:</strong> ${f.category} | <strong>Tipo:</strong> ${f.type}</p>
      <p><strong>Revisão:</strong> ${f.revision} | <strong>Dimensões:</strong> ${f.xdim}x${f.ydim}</p>
      ${f.swf?.url ? `<a href="${f.swf.url}" target="_blank" class="hf-btn" style="background:#364fc9;">Ver SWF</a>` : ""}
      <br><button id="hf-close">Fechar</button>
    `;
    document.getElementById("hf-close").addEventListener("click", () => {
      popup.style.display = "none";
    });
  }

  // ======= EVENTOS =======
  document.getElementById("hf-btn").addEventListener("click", () => {
    currentSearch = document.getElementById("hf-search").value.trim();
    currentCategory = document.getElementById("hf-category").value;
    currentHotel = document.getElementById("hf-hotel").value;
    results.innerHTML = "";
    currentPage = 1;
    fetchFurni(currentPage);
  });

  moreBtn.addEventListener("click", () => {
    currentPage++;
    fetchFurni(currentPage);
  });

  // ======= INICIALIZAÇÃO =======
  await fetchCategories();
  loader.style.display = "none";
})();
