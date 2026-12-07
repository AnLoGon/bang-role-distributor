/* ============================================================
   BANG! Role Distributor — Lógica
   ============================================================ */
(function () {
  "use strict";

  /* ---------- Datos ---------- */

  const EXPANSIONS = {
    base: { name: "Juego Base", short: "Base" },
    dodge: { name: "Dodge City", short: "Dodge City" },
    wws: { name: "Wild West Show", short: "Wild West Show" },
    bala: { name: "La Bala", short: "La Bala" }
  };

  const CHARACTERS = [
    /* Juego Base */
    { name: "Bart Cassidy", expansion: "base" },
    { name: "Black Jack", expansion: "base" },
    { name: "Calamity Janet", expansion: "base" },
    { name: "El Gringo", expansion: "base" },
    { name: "Jesse Jones", expansion: "base" },
    { name: "Jourdonnais", expansion: "base" },
    { name: "Kit Carlson", expansion: "base" },
    { name: "Lucky Duke", expansion: "base" },
    { name: "Paul Regret", expansion: "base" },
    { name: "Pedro Ramirez", expansion: "base" },
    { name: "Rose Doolan", expansion: "base" },
    { name: "Sid Ketchum", expansion: "base" },
    { name: "Slab the Killer", expansion: "base" },
    { name: "Suzy Lafayette", expansion: "base" },
    { name: "Vulture Sam", expansion: "base" },
    { name: "Willy el Niño", expansion: "base" },

    /* Dodge City */
    { name: "Apache Kid", expansion: "dodge" },
    { name: "Belle Star", expansion: "dodge" },
    { name: "Bill Noface", expansion: "dodge" },
    { name: "Chuck Wengam", expansion: "dodge" },
    { name: "Doc Holyday", expansion: "dodge" },
    { name: "Elena Fuente", expansion: "dodge" },
    { name: "Greg Digger", expansion: "dodge" },
    { name: "Herb Hunter", expansion: "dodge" },
    { name: "Jose Delgado", expansion: "dodge" },
    { name: "Molly Stark", expansion: "dodge" },
    { name: "Pat Brennan", expansion: "dodge" },
    { name: "Pixie Pete", expansion: "dodge" },
    { name: "Sean Mallory", expansion: "dodge" },
    { name: "Tequila Joe", expansion: "dodge" },
    { name: "Vera Custer", expansion: "dodge" },

    /* Wild West Show */
    { name: "Greygory Deck", expansion: "wws" },
    { name: "Flint Westwood", expansion: "wws" },
    { name: "Lee van Kliff", expansion: "wws" },
    { name: "Youl Grinner", expansion: "wws" },
    { name: "Gary Looter", expansion: "wws" },
    { name: "Big Spencer", expansion: "wws" },
    { name: "Teren Kill", expansion: "wws" },
    { name: "John Pain", expansion: "wws" },

    /* La Bala */
    { name: "Claus el Santo", expansion: "bala" },
    { name: "Uncle Will", expansion: "bala" },
    { name: "Johnny Kisch", expansion: "bala" }
  ];

  /* Personajes que requieren decisiones de un jugador humano. */
  const NPC_RESTRICTED = new Set([
    "Kit Carlson",
    "Pedro Ramirez",
    "Jesse Jones",
    "Pat Brennan",
    "Chuck Wengam",
    "Jose Delgado",
    "Vera Custer",
    "Doc Holyday",
    "Molly Stark",
    "Greygory Deck",
    "Flint Westwood",
    "Lee van Kliff",
    "Claus el Santo",
    "Uncle Will"
  ]);

  const ROLES = {
    sheriff: {
      name: "Sheriff",
      plural: "Sheriffs",
      icon: "star",
      objective: "Debe eliminar a todos los forajidos y al renegado."
    },
    deputy: {
      name: "Alguacil",
      plural: "Alguaciles",
      icon: "shield",
      objective: "Ayuda al sheriff a limpiar la mesa."
    },
    outlaw: {
      name: "Forajido",
      plural: "Forajidos",
      icon: "skull",
      objective: "Debe eliminar al sheriff, cueste lo que cueste."
    },
    renegade: {
      name: "Renegado",
      plural: "Renegados",
      icon: "mask",
      objective: "Debe ser el último jugador en pie."
    }
  };

  const ROLE_DISTRIBUTION = {
    3: { sheriff: 1, deputy: 0, outlaw: 1, renegade: 1 },
    4: { sheriff: 1, deputy: 0, outlaw: 2, renegade: 1 },
    5: { sheriff: 1, deputy: 1, outlaw: 2, renegade: 1 },
    6: { sheriff: 1, deputy: 1, outlaw: 3, renegade: 1 },
    7: { sheriff: 1, deputy: 2, outlaw: 3, renegade: 1 },
    8: { sheriff: 1, deputy: 2, outlaw: 3, renegade: 2 }
  };

  const STORAGE_KEY = "bang-role-distributor.settings.v1";
  const DEFAULT_STATE = {
    totalPlayers: 4,
    humans: 3,
    expansions: ["base", "dodge", "wws", "bala"],
    humanNames: [],
    sheriffMode: "random",
    sheriffHuman: 0
  };

  /* ---------- Estado ---------- */

  const state = {
    totalPlayers: DEFAULT_STATE.totalPlayers,
    humans: DEFAULT_STATE.humans,
    expansions: new Set(DEFAULT_STATE.expansions),
    humanNames: DEFAULT_STATE.humanNames.slice(),
    sheriffMode: DEFAULT_STATE.sheriffMode,
    sheriffHuman: DEFAULT_STATE.sheriffHuman
  };

  let isDealing = false;
  let renderedHumanCount = 0;

  /* ---------- Utilidades ---------- */

  const $ = (selector, root) => (root || document).querySelector(selector);
  const $$ = (selector, root) => Array.from((root || document).querySelectorAll(selector));

  function shuffle(items) {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = copy[i];
      copy[i] = copy[j];
      copy[j] = temp;
    }
    return copy;
  }

  function plural(count, singular, pluralForm) {
    return count === 1 ? singular : pluralForm;
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[character]));
  }

  function getHumanName(index) {
    const raw = String(state.humanNames[index] || "").trim();
    return raw || "Humano " + (index + 1);
  }

  function getSheriffHumanIndex() {
    if (state.humans <= 0) return -1;
    if (state.sheriffMode !== "human") return -1;
    return clamp(Number(state.sheriffHuman) || 0, 0, state.humans - 1);
  }

  function normalizeSheriff() {
    if (state.humans <= 0) {
      state.sheriffMode = "random";
      state.sheriffHuman = 0;
      return;
    }
    if (state.sheriffMode !== "human") state.sheriffMode = "random";
    state.sheriffHuman = clamp(Number(state.sheriffHuman) || 0, 0, state.humans - 1);
  }

  function loadSettings() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== "object") return;

      const total = Number(saved.totalPlayers);
      if (Number.isInteger(total) && total >= 3 && total <= 8) {
        state.totalPlayers = total;
      }

      const humans = Number(saved.humans);
      if (Number.isInteger(humans) && humans >= 0 && humans <= 8) {
        state.humans = clamp(humans, 0, state.totalPlayers);
      }

      if (Array.isArray(saved.expansions)) {
        const valid = saved.expansions.filter((key) => Object.prototype.hasOwnProperty.call(EXPANSIONS, key));
        state.expansions = new Set(valid);
      }

      if (Array.isArray(saved.humanNames)) {
        state.humanNames = saved.humanNames.slice(0, 8).map((name) =>
          typeof name === "string" ? name.slice(0, 24) : ""
        );
      }

      if (saved.sheriffMode === "human" || saved.sheriffMode === "random") {
        state.sheriffMode = saved.sheriffMode;
      }

      const sheriffHuman = Number(saved.sheriffHuman);
      if (Number.isInteger(sheriffHuman)) {
        state.sheriffHuman = clamp(sheriffHuman, 0, 7);
      }

      normalizeSheriff();
    } catch (error) {
      /* Si el almacenamiento no está disponible, se usan los valores por defecto. */
    }
  }

  function saveSettings() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        totalPlayers: state.totalPlayers,
        humans: state.humans,
        expansions: Array.from(state.expansions),
        humanNames: state.humanNames.slice(0, 8),
        sheriffMode: state.sheriffMode,
        sheriffHuman: state.sheriffHuman
      }));
    } catch (error) {
      /* Sin persistencia: la app sigue funcionando. */
    }
  }

  function getPool() {
    return CHARACTERS.filter((character) => state.expansions.has(character.expansion));
  }

  function isNpcFriendly(character) {
    return !NPC_RESTRICTED.has(character.name);
  }

  function npcFriendlyPool(pool) {
    return pool.filter(isNpcFriendly);
  }

  /* ---------- Referencias del DOM ---------- */

  const setupPanel = $("#setupPanel");
  const resultsPanel = $("#resultsPanel");
  const setupForm = $("#setupForm");
  const playerOptions = $("#playerOptions");
  const humansMinus = $("#humansMinus");
  const humansPlus = $("#humansPlus");
  const humansValue = $("#humansValue");
  const humansMax = $("#humansMax");
  const npcCount = $("#npcCount");
  const npcLabel = $("#npcLabel");
  const humansNote = $("#humansNote");
  const partyPreview = $("#partyPreview");
  const humanNamesBlock = $("#humanNamesBlock");
  const humanNamesGrid = $("#humanNamesGrid");
  const roleSummary = $("#roleSummary");
  const roleNote = $("#roleNote");
  const sheriffControl = $("#sheriffControl");
  const sheriffHumanMode = $("#sheriffHumanMode");
  const sheriffSelectWrap = $("#sheriffSelectWrap");
  const sheriffHuman = $("#sheriffHuman");
  const sheriffNote = $("#sheriffNote");
  const expansionGrid = $("#expansionGrid");
  const deckCount = $("#deckCount");
  const npcDeckCount = $("#npcDeckCount");
  const restrictedNames = $("#restrictedNames");
  const validation = $("#validation");
  const validationIcon = $("#validationIcon");
  const validationTitle = $("#validationTitle");
  const validationText = $("#validationText");
  const dealHint = $("#dealHint");
  const dealBtn = $("#dealBtn");
  const dealingOverlay = $("#dealingOverlay");
  const resultsMeta = $("#resultsMeta");
  const resultsChips = $("#resultsChips");
  const pokerTable = $("#pokerTable");
  const roleLegend = $("#roleLegend");
  const cardsGrid = $("#cardsGrid");
  const redealBtn = $("#redealBtn");
  const backBtn = $("#backBtn");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Render: configuración ---------- */

  function renderPlayerChoices() {
    $$('input[name="totalPlayers"]', playerOptions).forEach((input) => {
      input.checked = Number(input.value) === state.totalPlayers;
    });
  }

  function renderHumanNameFields() {
    if (state.humans <= 0) {
      humanNamesBlock.hidden = true;
      humanNamesGrid.replaceChildren();
      renderedHumanCount = 0;
      return;
    }

    humanNamesBlock.hidden = false;
    if (renderedHumanCount === state.humans) return;
    renderedHumanCount = state.humans;

    const fragment = document.createDocumentFragment();
    for (let i = 0; i < state.humans; i += 1) {
      const label = document.createElement("label");
      label.className = "name-field";
      label.htmlFor = "human-name-" + i;

      const caption = document.createElement("span");
      caption.textContent = "Humano " + (i + 1);

      const input = document.createElement("input");
      input.type = "text";
      input.id = "human-name-" + i;
      input.name = "humanName" + i;
      input.dataset.humanIndex = String(i);
      input.maxLength = 24;
      input.autocomplete = "off";
      input.placeholder = "Humano " + (i + 1);
      input.value = state.humanNames[i] || "";

      label.append(caption, input);
      fragment.append(label);
    }

    humanNamesGrid.replaceChildren(fragment);
  }

  function renderSheriffSelect() {
    const selected = state.humans > 0
      ? clamp(Number(state.sheriffHuman) || 0, 0, state.humans - 1)
      : 0;

    const fragment = document.createDocumentFragment();
    for (let i = 0; i < state.humans; i += 1) {
      const option = document.createElement("option");
      option.value = String(i);
      option.textContent = getHumanName(i);
      fragment.append(option);
    }
    sheriffHuman.replaceChildren(fragment);
    if (state.humans > 0) sheriffHuman.value = String(selected);
  }

  function updateSheriffNote() {
    if (state.humans <= 0) {
      sheriffNote.textContent = "No hay humanos en la mesa: el sheriff saldrá del sorteo entre todos los VNJ.";
      return;
    }

    if (state.sheriffMode === "human") {
      const humanIndex = getSheriffHumanIndex();
      sheriffNote.innerHTML = "<strong>" + escapeHtml(getHumanName(humanIndex)) +
        "</strong> será el sheriff de inicio. El resto de roles se reparte al azar.";
      return;
    }

    sheriffNote.textContent = "El sheriff se sorteará entre todos los jugadores, humanos y VNJ.";
  }

  function renderSheriffChoice() {
    normalizeSheriff();
    const noHumans = state.humans <= 0;

    sheriffHumanMode.hidden = noHumans;
    $$('input[name="sheriffMode"]', sheriffControl).forEach((input) => {
      input.checked = input.value === state.sheriffMode;
    });

    sheriffSelectWrap.hidden = noHumans || state.sheriffMode !== "human";
    renderSheriffSelect();
    updateSheriffNote();
  }

  function renderHumans() {
    const npcs = state.totalPlayers - state.humans;

    humansValue.textContent = String(state.humans);
    humansMax.textContent = String(state.totalPlayers);
    npcCount.textContent = String(npcs);
    npcLabel.textContent = plural(npcs, "VNJ", "VNJ");
    humansMinus.disabled = state.humans <= 0;
    humansPlus.disabled = state.humans >= state.totalPlayers;

    if (npcs === 0) {
      humansNote.textContent = "Todos los jugadores son humanos; no hay VNJ en la mesa.";
    } else if (state.humans === 0) {
      humansNote.textContent = "No hay humanos: todos los asientos serán para VNJ.";
    } else {
      humansNote.textContent = "El resto serán Vaqueros No Jugadores.";
    }

    renderPartyPreview(npcs);
    renderHumanNameFields();
    renderSheriffChoice();
  }

  function renderPartyPreview(npcs) {
    const tokens = [];
    for (let i = 0; i < state.humans; i += 1) {
      tokens.push('<span class="party-token human" title="' + escapeHtml(getHumanName(i)) + '"><svg class="icon" aria-hidden="true"><use href="#icon-user"/></svg></span>');
    }
    for (let i = 0; i < npcs; i += 1) {
      tokens.push('<span class="party-token npc" title="VNJ"><svg class="icon" aria-hidden="true"><use href="#icon-hat"/></svg></span>');
    }
    partyPreview.innerHTML = tokens.join("");
  }

  function renderRoleSummary() {
    const distribution = ROLE_DISTRIBUTION[state.totalPlayers];
    const order = ["sheriff", "deputy", "outlaw", "renegade"];
    const tiles = [];

    order.forEach((key) => {
      const count = distribution[key];
      if (!count) return;
      const role = ROLES[key];
      tiles.push(
        '<div class="role-tile role-' + key + '">' +
          '<span class="role-tile-icon" aria-hidden="true"><svg class="icon"><use href="#icon-' + role.icon + '"/></svg></span>' +
          '<span class="role-tile-copy"><strong>' + role.name + '</strong><small>' +
            (count === 1 ? "1 en la mesa" : count + " en la mesa") +
          '</small></span>' +
          '<span class="role-tile-count" aria-label="' + count + '">×' + count + '</span>' +
        '</div>'
      );
    });

    roleSummary.innerHTML = tiles.join("");

    roleNote.textContent = state.totalPlayers === 3
      ? "Partida rápida: 3 roles para 3 asientos. Los roles y los asientos se sortean."
      : state.totalPlayers + " roles para " + state.totalPlayers + " asientos. Los roles y los asientos se sortean.";

    const fixedSheriff = getSheriffHumanIndex();
    if (fixedSheriff >= 0) {
      roleNote.textContent = getHumanName(fixedSheriff) +
        " empieza como Sheriff; el resto de roles y todos los asientos se sortean.";
    }
  }

  function renderExpansionInputs() {
    $$('input[name="expansion"]', expansionGrid).forEach((input) => {
      input.checked = state.expansions.has(input.value);
    });
  }

  function renderDeckStatus() {
    const pool = getPool();
    const eligible = npcFriendlyPool(pool);

    deckCount.textContent = String(pool.length);
    npcDeckCount.textContent = String(eligible.length);

    const names = pool.filter((character) => !isNpcFriendly(character)).map((character) => character.name);
    if (pool.length === 0) {
      restrictedNames.textContent = "Selecciona alguna expansión para ver los personajes disponibles.";
    } else if (names.length === 0) {
      restrictedNames.textContent = "Con las expansiones elegidas, todos los personajes pueden ser VNJ.";
    } else {
      restrictedNames.textContent = names.join(" · ");
    }
  }

  function renderSetup() {
    renderPlayerChoices();
    renderHumans();
    renderRoleSummary();
    renderExpansionInputs();
    renderDeckStatus();
    updateValidation();
    saveSettings();
  }

  /* ---------- Validación ---------- */

  function getProblems() {
    const pool = getPool();
    const eligible = npcFriendlyPool(pool);
    const npcs = state.totalPlayers - state.humans;
    const problems = [];

    if (state.expansions.size === 0) {
      problems.push({
        title: "Sin cartas, forastero",
        text: "Selecciona al menos una expansión para formar el mazo de personajes."
      });
      return problems;
    }

    if (pool.length < state.totalPlayers) {
      const missing = state.totalPlayers - pool.length;
      problems.push({
        title: "Faltan personajes",
        text: "El mazo tiene " + pool.length + " " + plural(pool.length, "personaje", "personajes") +
          " y necesitas " + state.totalPlayers + ". " +
          (missing === 1 ? "Falta 1." : "Faltan " + missing + ".") +
          " Marca otra expansión."
      });
      return problems;
    }

    if (eligible.length < npcs) {
      const missing = npcs - eligible.length;
      problems.push({
        title: "Demasiados VNJ",
        text: "Solo hay " + eligible.length + " " + plural(eligible.length, "personaje apto", "personajes aptos") +
          " para VNJ y necesitas " + npcs + ". " +
          (missing === 1 ? "Falta 1." : "Faltan " + missing + ".") +
          " Añade expansiones o reduce los VNJ."
      });
    }

    return problems;
  }

  function updateValidation() {
    const problems = getProblems();
    const isValid = problems.length === 0;
    const npcs = state.totalPlayers - state.humans;

    validation.classList.toggle("is-ok", isValid);
    validation.classList.toggle("is-error", !isValid);
    validationIcon.setAttribute("href", isValid ? "#icon-check" : "#icon-warning");

    if (isValid) {
      validationTitle.textContent = "Todo listo, sheriff.";
      validationText.textContent = "Se repartirán " + state.totalPlayers + " personajes únicos entre " +
        state.totalPlayers + " asientos" + (npcs > 0 ? ", con " + npcs + " " + plural(npcs, "VNJ", "VNJ") + "." : ".");
    } else {
      validationTitle.textContent = problems[0].title;
      validationText.textContent = problems[0].text;
    }

    dealBtn.disabled = !isValid || isDealing;
    dealHint.innerHTML = "Se repartirán <strong>" + state.totalPlayers + " personajes únicos</strong> entre " +
      state.totalPlayers + " asientos.";
  }

  /* ---------- Reparto ---------- */

  function buildRoleDeck() {
    const distribution = ROLE_DISTRIBUTION[state.totalPlayers];
    const deck = [];
    Object.keys(distribution).forEach((key) => {
      for (let i = 0; i < distribution[key]; i += 1) deck.push(key);
    });
    return shuffle(deck);
  }

  function buildDeal() {
    const npcs = state.totalPlayers - state.humans;
    const pool = getPool();
    const eligible = npcFriendlyPool(pool);

    if (state.expansions.size === 0 || pool.length < state.totalPlayers || eligible.length < npcs) {
      return null;
    }

    const players = [];
    for (let i = 0; i < state.humans; i += 1) {
      players.push({ isHuman: true, humanIndex: i, label: getHumanName(i) });
    }
    for (let i = 0; i < npcs; i += 1) {
      players.push({ isHuman: false, humanIndex: -1, label: "VNJ " + (i + 1) });
    }

    const roles = buildRoleDeck();
    const fixedSheriff = getSheriffHumanIndex();

    if (fixedSheriff >= 0) {
      const sheriffPosition = roles.indexOf("sheriff");
      if (sheriffPosition !== -1) roles.splice(sheriffPosition, 1);
      players[fixedSheriff].role = "sheriff";
    }

    let roleCursor = 0;
    players.forEach((player) => {
      if (player.role) return;
      player.role = roles[roleCursor];
      roleCursor += 1;
    });

    const seats = shuffle(Array.from({ length: state.totalPlayers }, (_, index) => index + 1));

    players.forEach((player, index) => {
      player.seat = seats[index];
    });

    const npcCharacters = shuffle(eligible).slice(0, npcs);
    const usedNames = new Set(npcCharacters.map((character) => character.name));
    const humanCharacters = shuffle(pool.filter((character) => !usedNames.has(character.name))).slice(0, state.humans);

    let humanIndex = 0;
    let npcIndex = 0;
    players.forEach((player) => {
      if (player.isHuman) {
        player.character = humanCharacters[humanIndex];
        humanIndex += 1;
      } else {
        player.character = npcCharacters[npcIndex];
        npcIndex += 1;
      }
    });

    return players.sort((a, b) => a.seat - b.seat);
  }

  /* ---------- Render: resultados ---------- */

  function roleIcon(roleKey) {
    return '<svg class="icon" aria-hidden="true"><use href="#icon-' + ROLES[roleKey].icon + '"/></svg>';
  }

  function renderTable(players) {
    $$(".seat-dot, .seat-tag", pokerTable).forEach((dot) => dot.remove());

    const total = players.length;
    players.forEach((player, index) => {
      const angle = (-Math.PI / 2) + (index * (Math.PI * 2) / total);
      const x = 50 + Math.cos(angle) * 43;
      const y = 50 + Math.sin(angle) * 39;
      const isHuman = player.isHuman;
      const description = "Asiento " + player.seat + ": " + ROLES[player.role].name + ", " +
        player.character.name + ", " + player.label + " (" + (isHuman ? "humano" : "VNJ") + ")";

      const button = document.createElement("button");
      button.type = "button";
      button.className = "seat-tag role-" + player.role + (isHuman ? " human" : " npc");
      button.style.left = x + "%";
      button.style.top = y + "%";
      button.style.setProperty("--i", String(index));
      button.dataset.seat = String(player.seat);
      button.setAttribute("aria-label", description);
      button.title = description;
      button.innerHTML = '<span class="seat-tag-number">' + player.seat + '</span>' +
        '<span class="seat-tag-name">' + escapeHtml(player.label) + "</span>";

      pokerTable.appendChild(button);
    });
  }

  function renderCards(players) {
    const cards = players.map((player, index) => {
      const role = ROLES[player.role];
      const expansion = EXPANSIONS[player.character.expansion];
      const typeIcon = player.isHuman ? "#icon-user" : "#icon-hat";

      return (
        '<article class="result-card role-' + player.role + '" id="seat-card-' + player.seat + '" style="--i:' + index + '">' +
          '<div class="card-top">' +
            '<span class="seat-badge">Asiento <strong>' + player.seat + '</strong></span>' +
            '<span class="type-badge ' + (player.isHuman ? "human" : "npc") + '">' +
              '<svg class="icon" aria-hidden="true"><use href="' + typeIcon + '"/></svg>' +
              (player.isHuman ? "Humano" : "VNJ") +
            '</span>' +
          '</div>' +
          '<p class="card-player">' +
            '<svg class="icon" aria-hidden="true"><use href="' + typeIcon + '"/></svg>' +
            escapeHtml(player.label) +
          '</p>' +
          '<div class="card-portrait">' +
            '<svg class="cowboy" aria-hidden="true"><use href="#icon-cowboy"/></svg>' +
            '<span class="role-seal" aria-hidden="true">' + roleIcon(player.role) + '</span>' +
          '</div>' +
          '<div class="card-body">' +
            '<p class="card-eyebrow">Personaje</p>' +
            '<h3 class="character-name">' + player.character.name + '</h3>' +
            '<span class="expansion-tag">' + expansion.name + '</span>' +
          '</div>' +
          '<div class="card-role" role="note" aria-label="Rol: ' + role.name + '">' +
            roleIcon(player.role) + role.name +
          '</div>' +
        '</article>'
      );
    });

    cardsGrid.innerHTML = cards.join("");
  }

  function renderLegend(players) {
    const present = ["sheriff", "deputy", "outlaw", "renegade"].filter((key) =>
      players.some((player) => player.role === key)
    );

    roleLegend.innerHTML = present.map((key) => {
      const role = ROLES[key];
      return (
        '<div class="legend-card role-' + key + '">' +
          '<span class="legend-icon" aria-hidden="true">' + roleIcon(key) + '</span>' +
          '<div><strong>' + role.name + '</strong><p>' + role.objective + '</p></div>' +
        '</div>'
      );
    }).join("");
  }

  function renderResults(players) {
    const npcs = state.totalPlayers - state.humans;
    const expansions = Array.from(state.expansions).map((key) => EXPANSIONS[key].name);

    resultsMeta.textContent = state.totalPlayers + " jugadores · " + state.humans + " " +
      plural(state.humans, "humano", "humanos") + " · " + npcs + " VNJ";

    const chips = expansions.map((name) =>
      '<span class="result-chip"><svg class="icon" aria-hidden="true"><use href="#icon-star"/></svg>' + name + '</span>'
    );
    chips.push('<span class="result-chip"><svg class="icon" aria-hidden="true"><use href="#icon-user"/></svg>' +
      state.humans + ' ' + plural(state.humans, "humano", "humanos") + '</span>');

    const sheriffPlayer = players.find((player) => player.role === "sheriff");
    if (sheriffPlayer) {
      chips.push('<span class="result-chip sheriff-chip"><svg class="icon" aria-hidden="true"><use href="#icon-star"/></svg>' +
        'Sheriff: <strong>' + escapeHtml(sheriffPlayer.label) + '</strong></span>');
    }

    resultsChips.innerHTML = chips.join("");

    renderTable(players);
    renderLegend(players);
    renderCards(players);

    setupPanel.hidden = true;
    resultsPanel.hidden = false;
    resultsPanel.focus({ preventScroll: true });

    const reduce = prefersReducedMotion.matches;
    resultsPanel.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }

  function highlightCard(seat) {
    const card = $("#seat-card-" + seat);
    if (!card) return;
    card.scrollIntoView({ behavior: prefersReducedMotion.matches ? "auto" : "smooth", block: "center" });
    card.classList.remove("is-highlighted");
    void card.offsetWidth;
    card.classList.add("is-highlighted");
    window.setTimeout(() => card.classList.remove("is-highlighted"), 1400);
  }

  /* ---------- Flujo de reparto ---------- */

  function performDeal() {
    if (isDealing) return;

    const problems = getProblems();
    if (problems.length > 0) {
      updateValidation();
      return;
    }

    const players = buildDeal();
    if (!players) {
      updateValidation();
      return;
    }

    isDealing = true;
    updateValidation();
    dealingOverlay.hidden = false;
    requestAnimationFrame(() => dealingOverlay.classList.add("is-active"));

    const wait = prefersReducedMotion.matches ? 220 : 1050;

    window.setTimeout(() => {
      dealingOverlay.classList.remove("is-active");
      window.setTimeout(() => {
        dealingOverlay.hidden = true;
      }, prefersReducedMotion.matches ? 0 : 220);
      renderResults(players);
      isDealing = false;
      updateValidation();
    }, wait);
  }

  function goBackToSetup() {
    resultsPanel.hidden = true;
    setupPanel.hidden = false;
    updateValidation();
    setupPanel.scrollIntoView({ behavior: prefersReducedMotion.matches ? "auto" : "smooth", block: "start" });
  }

  /* ---------- Eventos ---------- */

  playerOptions.addEventListener("change", (event) => {
    const input = event.target;
    if (!input || input.name !== "totalPlayers") return;
    const total = Number(input.value);
    if (!Number.isInteger(total) || total < 3 || total > 8) return;
    state.totalPlayers = total;
    state.humans = Math.min(state.humans, total);
    renderSetup();
  });

  humansMinus.addEventListener("click", () => {
    state.humans = clamp(state.humans - 1, 0, state.totalPlayers);
    renderHumans();
    updateValidation();
    saveSettings();
  });

  humansPlus.addEventListener("click", () => {
    state.humans = clamp(state.humans + 1, 0, state.totalPlayers);
    renderHumans();
    updateValidation();
    saveSettings();
  });

  humanNamesGrid.addEventListener("input", (event) => {
    const input = event.target;
    if (!input || input.dataset.humanIndex === undefined) return;
    const index = Number(input.dataset.humanIndex);
    if (!Number.isInteger(index) || index < 0 || index >= state.humans) return;
    while (state.humanNames.length < state.humans) state.humanNames.push("");
    state.humanNames[index] = input.value.slice(0, 24);
    renderSheriffSelect();
    updateSheriffNote();
    renderRoleSummary();
    saveSettings();
  });

  sheriffControl.addEventListener("change", (event) => {
    const input = event.target;
    if (!input || input.name !== "sheriffMode") return;
    state.sheriffMode = input.value === "human" ? "human" : "random";
    renderSheriffChoice();
    renderRoleSummary();
    updateValidation();
    saveSettings();
  });

  sheriffHuman.addEventListener("change", () => {
    state.sheriffHuman = clamp(Number(sheriffHuman.value) || 0, 0, Math.max(0, state.humans - 1));
    updateSheriffNote();
    renderRoleSummary();
    saveSettings();
  });

  expansionGrid.addEventListener("change", (event) => {
    const input = event.target;
    if (!input || input.name !== "expansion") return;
    if (input.checked) {
      state.expansions.add(input.value);
    } else {
      state.expansions.delete(input.value);
    }
    renderDeckStatus();
    updateValidation();
    saveSettings();
  });

  setupForm.addEventListener("submit", (event) => {
    event.preventDefault();
    performDeal();
  });

  pokerTable.addEventListener("click", (event) => {
    const dot = event.target.closest(".seat-tag");
    if (!dot) return;
    highlightCard(dot.dataset.seat);
  });

  redealBtn.addEventListener("click", performDeal);
  backBtn.addEventListener("click", goBackToSetup);

  /* ---------- Inicio ---------- */

  loadSettings();
  renderSetup();
})();
