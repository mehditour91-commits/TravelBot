const chatMessages = document.getElementById("chatMessages");
const choicesContainer = document.getElementById("choicesContainer");
const destinationsContainer = document.getElementById("destinationsContainer");
const budgetContainer = document.getElementById("budgetContainer");
const itineraryContainer = document.getElementById("itineraryContainer");
const tripForm = document.getElementById("tripForm");
const planButton = document.getElementById("planButton");
const planSummary = document.getElementById("planSummary");
const exportActions = document.getElementById("exportActions");
const mapFallback = document.getElementById("mapFallback");

const I18N = {
  fr: {
    title:"TravelBot Maroc — Planificateur de voyage", tagline:"Préparez un voyage cohérent à travers les régions et patrimoines du Maroc.", tripTitle:"Votre voyage", origin:"Ville de départ", originPlaceholder:"Ex. Casablanca", regions:"Région(s) souhaitée(s)", regionHelp:"Ctrl/Cmd + clic pour plusieurs régions", duration:"Durée (jours)", travelers:"Nombre de voyageurs", budgetTier:"Budget en MAD", economic:"Économique", comfort:"Confort", premium:"Premium", language:"Langue de réponse", culture:"Culture & Patrimoine", nature:"Nature & Géographie", halal:"Tourisme Halal & Famille", spiritual:"Tourisme Spirituel & Contemplatif", notes:"Notes ou besoins particuliers", notesPlaceholder:"Rythme souhaité, accessibilité, centres d'intérêt…", createPlan:"Créer mon itinéraire", quickStart:"Démarrage rapide", discussion:"Discussion", proposal:"Votre proposition", emptySummary:"Remplissez le formulaire pour construire un itinéraire marocain.", print:"Imprimer / Enregistrer en PDF", json:"Télécharger JSON", text:"Télécharger le résumé texte", mapTitle:"Carte du voyage", mapOffline:"Carte indisponible (connexion ou service cartographique bloqué). Les étapes restent visibles dans l'itinéraire.", destinationsTitle:"Régions & patrimoines", emptyDestinations:"Vos recommandations apparaîtront ici.", bestSeason:"Meilleure saison", halalInfo:"Infos halal à confirmer", spiritualPath:"Piste contemplative", geoparkTitle:"Projet de géoparc", geoparkScope:"Périmètre envisagé", geoparkExperience:"Parcours nature–science–contemplation", source:"Référence du projet", coordinates:"Coordonnées", budgetTitle:"Budget estimé en MAD", emptyBudget:"Estimation selon la durée, le groupe et le niveau choisi.", groupTotal:"Total estimé pour le groupe", dailyAverage:"Moyenne par jour", accommodation:"Hébergement", transport:"Transport interurbain et local", food:"Repas", activities:"Visites et activités", assumptionsTitle:"Hypothèses", itineraryTitle:"Itinéraire géographique", emptyItinerary:"Le programme jour par jour apparaîtra ici.", day:"Jour", morning:"Matin", afternoon:"Après-midi", evening:"Soir", logistics:"Logistique", mapDay:"Jour", quickDest:"Comparer des régions marocaines", quickBudget:"Estimer le budget du voyage", quickItinerary:"Préparer un itinéraire Marrakech–Atlas", quickZerhoun:"Parcours Zerhoun–Oualili : nature, sciences et contemplation", welcome:"Bonjour ! Décrivez votre voyage ou choisissez une suggestion de démarrage rapide.", pending:"Préparation de votre itinéraire…", error:"Impossible de créer le voyage. Vérifiez le serveur et réessayez.", loadError:"Impossible de charger les régions et questions. Vérifiez que le serveur est lancé.", noDestinations:"Aucune recommandation pour ces critères.", noBudget:"Aucune estimation disponible.", noItinerary:"Aucun programme disponible.", userPlan:"Plan {days} jours · {people} voyageur(s)", textSummary:"Résumé de voyage", languageAria:"Langue de réponse", mapAria:"Carte interactive du voyage", dayTitle:"{day} — {area} : {title}", originPrefix:"Depuis {origin}", presetLoaded:"Un voyage signature a prérempli le formulaire. Vérifiez les choix puis lancez la création de l’itinéraire."
  },
  en: {
    title:"TravelBot Maroc — Trip planner", tagline:"Plan a coherent trip across Morocco's regions and heritage.", tripTitle:"Your trip", origin:"Starting city", originPlaceholder:"e.g. Casablanca", regions:"Preferred region(s)", regionHelp:"Use Ctrl/Cmd + click to select multiple regions", duration:"Duration (days)", travelers:"Number of travelers", budgetTier:"Budget in MAD", economic:"Economy", comfort:"Comfort", premium:"Premium", language:"Response language", culture:"Culture & Heritage", nature:"Nature & Geography", halal:"Halal & Family-Friendly Travel", spiritual:"Spiritual & Contemplative Travel", notes:"Notes or special needs", notesPlaceholder:"Preferred pace, accessibility, interests…", createPlan:"Build my itinerary", quickStart:"Quick start", discussion:"Conversation", proposal:"Your trip proposal", emptySummary:"Fill in the form to build a Moroccan itinerary.", print:"Print / Save as PDF", json:"Download JSON", text:"Download text summary", mapTitle:"Trip map", mapOffline:"Map unavailable (connection or map service blocked). Your itinerary steps are still listed below.", destinationsTitle:"Regions & Heritage", emptyDestinations:"Your recommendations will appear here.", bestSeason:"Best season", halalInfo:"Halal details to confirm", spiritualPath:"Contemplative option", geoparkTitle:"Geopark project", geoparkScope:"Proposed scope", geoparkExperience:"Nature–science–contemplation experience", source:"Project reference", coordinates:"Coordinates", budgetTitle:"Estimated budget in MAD", emptyBudget:"Estimate based on trip length, group size, and tier.", groupTotal:"Estimated group total", dailyAverage:"Daily average", accommodation:"Accommodation", transport:"Intercity and local transport", food:"Food", activities:"Visits and activities", assumptionsTitle:"Assumptions", itineraryTitle:"Geographic itinerary", emptyItinerary:"Your day-by-day plan will appear here.", day:"Day", morning:"Morning", afternoon:"Afternoon", evening:"Evening", logistics:"Logistics", mapDay:"Day", quickDest:"Compare Moroccan regions", quickBudget:"Estimate trip budget", quickItinerary:"Plan a Marrakech–Atlas itinerary", quickZerhoun:"Zerhoun–Oualili: nature, science & contemplation", welcome:"Welcome! Describe your trip or choose a quick start.", pending:"Building your itinerary…", error:"Unable to create the trip. Check the server and try again.", loadError:"Unable to load regions and questions. Check that the server is running.", noDestinations:"No recommendations for these criteria.", noBudget:"No estimate available.", noItinerary:"No itinerary available.", userPlan:"{days}-day plan · {people} traveler(s)", textSummary:"Trip summary", languageAria:"Response language", mapAria:"Interactive trip map", dayTitle:"{day} — {area}: {title}", originPrefix:"From {origin}", presetLoaded:"A signature trip has prefilled the form. Review the choices and create the itinerary."
  },
  ar: {
    title:"TravelBot Maroc — مخطط الرحلات", tagline:"خططوا لرحلة متناسقة عبر مناطق المغرب وتراثه.", tripTitle:"رحلتكم", origin:"مدينة الانطلاق", originPlaceholder:"مثال: الدار البيضاء", regions:"المنطقة أو المناطق المفضلة", regionHelp:"استخدموا Ctrl/Cmd مع النقر لاختيار عدة مناطق", duration:"المدة (بالأيام)", travelers:"عدد المسافرين", budgetTier:"الميزانية بالدرهم المغربي", economic:"اقتصادي", comfort:"مريح", premium:"مميز", language:"لغة الإجابة", culture:"الثقافة والتراث", nature:"الطبيعة والجغرافيا", halal:"السياحة الحلال والعائلية", spiritual:"السياحة الروحية والتأملية", notes:"ملاحظات أو احتياجات خاصة", notesPlaceholder:"وتيرة الرحلة، سهولة التنقل، الاهتمامات…", createPlan:"أنشئوا مسار الرحلة", quickStart:"بداية سريعة", discussion:"المحادثة", proposal:"مقترح الرحلة", emptySummary:"املؤوا النموذج لإنشاء مسار سياحي في المغرب.", print:"طباعة / حفظ بصيغة PDF", json:"تنزيل JSON", text:"تنزيل ملخص نصي", mapTitle:"خريطة الرحلة", mapOffline:"الخريطة غير متاحة (الاتصال أو خدمة الخرائط محجوبة). يمكنكم الاطلاع على المحطات في البرنامج أدناه.", destinationsTitle:"المناطق والتراث", emptyDestinations:"ستظهر التوصيات هنا.", bestSeason:"أفضل موسم", halalInfo:"معلومات الحلال تحتاج إلى تأكيد", spiritualPath:"مسار للتأمل", geoparkTitle:"مشروع جيوبارك", geoparkScope:"النطاق المقترح", geoparkExperience:"مسار الطبيعة والعلم والتأمل", source:"مرجع المشروع", coordinates:"الإحداثيات", budgetTitle:"الميزانية التقديرية بالدرهم المغربي", emptyBudget:"يُقدّر المبلغ وفق مدة الرحلة وعدد المسافرين ومستوى الميزانية.", groupTotal:"الإجمالي التقديري للمجموعة", dailyAverage:"المعدل اليومي", accommodation:"الإقامة", transport:"النقل بين المدن وداخلها", food:"الوجبات", activities:"الزيارات والأنشطة", assumptionsTitle:"الافتراضات", itineraryTitle:"المسار الجغرافي", emptyItinerary:"سيظهر البرنامج اليومي هنا.", day:"اليوم", morning:"الصباح", afternoon:"بعد الظهر", evening:"المساء", logistics:"معلومات التنقل", mapDay:"اليوم", quickDest:"مقارنة مناطق المغرب", quickBudget:"تقدير ميزانية الرحلة", quickItinerary:"إعداد مسار مراكش والأطلس", quickZerhoun:"زرهون–وليلي: الطبيعة والعلم والتأمل", welcome:"مرحباً! صفوا رحلتكم أو اختاروا بداية سريعة.", pending:"جارٍ إعداد مسار الرحلة…", error:"تعذر إعداد الرحلة. تحققوا من الخادم ثم حاولوا مجدداً.", loadError:"تعذر تحميل المناطق والأسئلة. تحققوا من تشغيل الخادم.", noDestinations:"لا توجد توصيات لهذه الخيارات.", noBudget:"لا يتوفر تقدير.", noItinerary:"لا يتوفر برنامج.", userPlan:"مسار {days} أيام · {people} مسافر", textSummary:"ملخص الرحلة", languageAria:"لغة الإجابة", mapAria:"خريطة تفاعلية للرحلة", dayTitle:"{day} — {area}: {title}", originPrefix:"من {origin}", presetLoaded:"تم ملء النموذج برحلة مقترحة. راجعوا الاختيارات ثم أنشئوا مسار الرحلة."
  }
};

const RESEARCH_LABELS = {
  fr: { title:"Éclairages et références", status:"Nature de la source", planning:"Application au voyage", limitation:"Limite d’interprétation" },
  en: { title:"Research & design references", status:"Source type", planning:"Travel-planning application", limitation:"Interpretation limit" },
  ar: { title:"إضاءات ومراجع للتخطيط", status:"نوع المصدر", planning:"تطبيق على تخطيط الرحلة", limitation:"حدود التفسير" },
};
const CHALLENGE_LABELS = {
  fr: { missions:"Missions", progress:"Progression", quiz:"Quiz d’observation", correct:"Bonne réponse", retry:"Relisez les missions et réessayez.", badge:"Badge obtenu", done:"Mission accomplie", toggle:"Marquer la mission accomplie", question:"Question", status:"Défi éducatif prototype" },
  en: { missions:"Missions", progress:"Progress", quiz:"Observation quiz", correct:"Correct", retry:"Review the missions and try again.", badge:"Badge earned", done:"Mission completed", toggle:"Mark mission complete", question:"Question", status:"Educational challenge prototype" },
  ar: { missions:"المهام", progress:"التقدم", quiz:"اختبار الملاحظة", correct:"إجابة صحيحة", retry:"راجعوا المهام وحاولوا مرة أخرى.", badge:"تم الحصول على الشارة", done:"مهمة مكتملة", toggle:"تحديد المهمة كمكتملة", question:"سؤال", status:"نموذج تحدٍ تعليمي" },
};

const ARIA_I18N = {
  fr: { plannerAria:"Planificateur de voyage", interestsAria:"Centres d'intérêt", conversationAria:"Conversation", resultsAria:"Résultats du voyage", mapAria:"Carte interactive du voyage" },
  en: { plannerAria:"Trip planner", interestsAria:"Trip interests", conversationAria:"Conversation", resultsAria:"Trip results", mapAria:"Interactive trip map" },
  ar: { plannerAria:"مخطط الرحلة", interestsAria:"اهتمامات الرحلة", conversationAria:"المحادثة", resultsAria:"نتائج الرحلة", mapAria:"خريطة تفاعلية للرحلة" },
};
const HOME_NAV_I18N = {
  fr: { home:"← Retour au site", planner:"Planificateur" },
  en: { home:"← Back to website", planner:"Trip planner" },
  ar: { home:"العودة إلى الموقع ←", planner:"مخطط الرحلة" },
};

const RESOURCE_TEXT = {
  fr: {
    title:"Boîte à outils pour préparer votre voyage",
    intro:"Sources officielles marocaines, transports et plateformes de réservation ou d’inspiration.",
    note:"Liens externes indépendants, sans affiliation annoncée. TravelBot ne reçoit pas leurs disponibilités ou tarifs en direct, ne vérifie pas chaque annonce et ne prend pas de réservation. Vérifiez les conditions auprès du fournisseur.",
    groups:{official:"Information touristique officielle", transport:"Transport au Maroc", local:"Expériences et services au Maroc", world:"Plateformes internationales", tailor:"Circuits et voyages sur mesure"},
    kinds:{official:"Destinations et informations touristiques", transport:"Horaires et billets à vérifier auprès du transporteur", local:"Activités ou services proposés par des plateformes tierces", stays:"Hébergements et séjours", flights:"Comparaison de vols", reviews:"Avis et activités", experiences:"Activités et excursions", tailor:"Circuits organisés ou conçus avec des spécialistes"}
  },
  en: {
    title:"Travel planning resource hub",
    intro:"Morocco’s official tourism sources, transport providers, and booking or inspiration platforms.",
    note:"Independent external links; no affiliation is claimed. TravelBot does not receive their live availability or prices, verify every listing, or take bookings. Confirm terms directly with the provider.",
    groups:{official:"Official destination information", transport:"Transport in Morocco", local:"Morocco experiences and services", world:"International platforms", tailor:"Tours and tailor-made travel"},
    kinds:{official:"Destinations and visitor information", transport:"Check timetables and tickets with the provider", local:"Activities or services on third-party platforms", stays:"Accommodation and stays", flights:"Flight comparison", reviews:"Reviews and activities", experiences:"Activities and excursions", tailor:"Organized tours or trips designed with specialists"}
  },
  ar: {
    title:"دليل أدوات تخطيط السفر",
    intro:"مصادر السياحة الرسمية في المغرب، ومزودو النقل، ومنصات الحجز أو استلهام الأفكار.",
    note:"روابط خارجية مستقلة ولا ندعي وجود شراكة. لا يتلقى TravelBot التوفر أو الأسعار المباشرة، ولا يتحقق من كل إعلان، ولا يجري الحجوزات. يرجى تأكيد الشروط مباشرة مع المزود.",
    groups:{official:"معلومات سياحية رسمية", transport:"النقل في المغرب", local:"تجارب وخدمات في المغرب", world:"منصات دولية", tailor:"جولات ورحلات مصممة حسب الطلب"},
    kinds:{official:"وجهات ومعلومات للزوار", transport:"تحققوا من المواعيد والتذاكر لدى المزود", local:"أنشطة أو خدمات على منصات خارجية", stays:"إقامات وسكن", flights:"مقارنة الرحلات الجوية", reviews:"آراء وأنشطة", experiences:"أنشطة ورحلات قصيرة", tailor:"جولات منظمة أو رحلات مع خبراء"}
  }
};

const TRAVEL_RESOURCES = [
  {group:"official", name:"Visit Morocco", url:"https://www.visitmorocco.com/en/travel", kind:"official"},
  {group:"official", name:"Visit Marrakech", url:"https://visitmarrakech.com/en", kind:"official"},
  {group:"transport", name:"ONCF Voyages", url:"https://www.oncf-voyages.ma/", kind:"transport"},
  {group:"transport", name:"Supratours", url:"https://www.supratours.ma/recherche-horaires", kind:"transport"},
  {group:"transport", name:"CTM", url:"https://ctm.ma/", kind:"transport"},
  {group:"local", name:"Ajili.ma", url:"https://www.ajili.ma/en", kind:"local"},
  {group:"local", name:"Dakaei", url:"https://app.dakaei.ma/en", kind:"local"},
  {group:"local", name:"Destination.ma", url:"https://destination.ma/", kind:"local"},
  {group:"local", name:"MaJourneys", url:"https://majourneys.com/en/about", kind:"local"},
  {group:"local", name:"Noma.ma", url:"https://noma.ma/", kind:"local"},
  {group:"world", name:"Booking.com", url:"https://www.booking.com/", kind:"stays"},
  {group:"world", name:"Airbnb — Experiences", url:"https://www.airbnb.com/morocco/things-to-do", kind:"experiences"},
  {group:"world", name:"Google Flights", url:"https://www.google.com/travel/flights", kind:"flights"},
  {group:"world", name:"Skyscanner", url:"https://www.skyscanner.net/", kind:"flights"},
  {group:"world", name:"Tripadvisor", url:"https://www.tripadvisor.com/Attractions-g293730-Activities-Morocco.html", kind:"reviews"},
  {group:"world", name:"GetYourGuide", url:"https://www.getyourguide.com/morocco-l169040/", kind:"experiences"},
  {group:"world", name:"Viator", url:"https://www.viator.com/en-US/Morocco/d825", kind:"experiences"},
  {group:"tailor", name:"Evaneos", url:"https://www.evaneos.com/", kind:"tailor"},
  {group:"tailor", name:"Intrepid Travel", url:"https://www.intrepidtravel.com/en/morocco", kind:"tailor"},
  {group:"tailor", name:"Responsible Travel", url:"https://www.responsibletravel.com/holidays/morocco", kind:"tailor"},
  {group:"tailor", name:"TourRadar", url:"https://www.tourradar.com/d/morocco", kind:"tailor"}
];

function renderTravelResources() {
  const container = document.getElementById("travelResources");
  if (!container) return;
  container.replaceChildren();
  const labels = RESOURCE_TEXT[language];
  for (const [group, heading] of Object.entries(labels.groups)) {
    const resources = TRAVEL_RESOURCES.filter((resource) => resource.group === group);
    const section = el("section", "travel-resource-group");
    section.appendChild(el("h3", null, heading));
    const grid = el("div", "travel-resource-grid");
    resources.forEach((resource) => {
      const link = el("a", "travel-resource-link");
      link.href = resource.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.append(el("strong", null, resource.name), el("span", null, labels.kinds[resource.kind]));
      grid.appendChild(link);
    });
    section.appendChild(grid);
    container.appendChild(section);
  }
}

let language = "fr";
let busy = false;
let currentPlan = null;
let map = null;
let mapLayers = null;
let tilesFailed = false;
let lastRequest = null;

function t(key, values = {}) {
  let text = I18N[language][key] || I18N.fr[key] || key;
  for (const [name, value] of Object.entries(values)) text = text.replaceAll(`{${name}}`, String(value));
  return text;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function applyLanguage() {
  language = document.getElementById("language").value;
  document.documentElement.lang = language;
  document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  document.title = t("title");
  document.getElementById("homeLink").textContent = HOME_NAV_I18N[language].home;
  document.getElementById("plannerBreadcrumb").textContent = HOME_NAV_I18N[language].planner;
  document.getElementById("language").setAttribute("aria-label", t("languageAria"));
  document.getElementById("travelMap").setAttribute("aria-label", t("mapAria"));
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    const translated = I18N[language][node.dataset.i18n];
    if (translated) node.textContent = translated;
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
    const translated = I18N[language][node.dataset.i18nPlaceholder];
    if (translated) node.placeholder = translated;
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((node) => {
    node.setAttribute("aria-label", ARIA_I18N[language][node.dataset.i18nAria]);
  });
  document.querySelectorAll("[data-resource-i18n]").forEach((node) => {
    node.textContent = RESOURCE_TEXT[language][node.dataset.resourceI18n];
  });
  renderTravelResources();
  const quickKeys = { destinations:"quickDest", budget:"quickBudget", itinerary:"quickItinerary", zerhoun:"quickZerhoun" };
  choicesContainer.querySelectorAll("button[data-question-id]").forEach((button) => {
    button.textContent = t(quickKeys[button.dataset.questionId] || "quickStart");
  });
  if (!currentPlan && !busy && chatMessages.children.length === 1) chatMessages.firstElementChild.textContent = t("welcome");
  if (tilesFailed || window.leafletLoadFailed || window.leafletCssFailed) showMapFallback();
}

function formatMad(amount) {
  const locale = language === "ar" ? "ar-MA" : language === "en" ? "en-MA" : "fr-MA";
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(Number(amount))} MAD`;
}

function appendMessage(text, sender) {
  chatMessages.appendChild(el("div", `msg ${sender}`, text));
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

const challengeProgress = new Map();

function renderHeritageChallenge(challenge) {
  if (!challenge) return null;
  const labels = CHALLENGE_LABELS[language];
  if (!challengeProgress.has(challenge.id)) challengeProgress.set(challenge.id, { completed: new Set(), quizCorrect: false });
  const state = challengeProgress.get(challenge.id);
  const panel = el("section", "challenge-panel");
  panel.appendChild(el("h3", "challenge-heading", challenge.title));
  panel.appendChild(el("p", "challenge-status", `${labels.status}: ${challenge.status_note}`));
  panel.appendChild(el("p", "budget-notes", challenge.introduction));
  panel.appendChild(el("strong", null, labels.missions));

  const missionList = el("ol", "challenge-missions");
  const progressText = el("p", "challenge-progress-text");
  const progress = document.createElement("progress");
  progress.max = challenge.missions.length;
  progress.setAttribute("aria-label", labels.progress);
  const badge = el("p", "challenge-badge", challenge.completion_message);
  badge.hidden = true;
  const updateProgress = () => {
    progress.value = state.completed.size;
    progressText.textContent = `${labels.progress}: ${state.completed.size}/${challenge.missions.length}`;
    badge.hidden = !(state.completed.size === challenge.missions.length && state.quizCorrect);
  };

  challenge.missions.forEach((mission, index) => {
    const item = el("li", "challenge-mission");
    item.appendChild(el("span", "challenge-mission-text", mission));
    const toggle = el("button", "challenge-mission-button", state.completed.has(index) ? labels.done : labels.toggle);
    toggle.type = "button";
    toggle.setAttribute("aria-label", `${labels.toggle} ${index + 1}`);
    toggle.setAttribute("aria-pressed", String(state.completed.has(index)));
    toggle.addEventListener("click", () => {
      if (state.completed.has(index)) state.completed.delete(index);
      else state.completed.add(index);
      toggle.setAttribute("aria-pressed", String(state.completed.has(index)));
      toggle.textContent = state.completed.has(index) ? labels.done : labels.toggle;
      updateProgress();
    });
    item.appendChild(toggle);
    missionList.appendChild(item);
  });
  panel.append(missionList, progressText, progress, el("h4", "challenge-quiz-heading", labels.quiz), el("p", "challenge-question", challenge.quiz.question));

  const feedback = el("p", "challenge-feedback");
  const answers = el("div", "challenge-answers");
  challenge.quiz.options.forEach((option, index) => {
    const answer = el("button", "challenge-answer", option);
    answer.type = "button";
    answer.setAttribute("aria-pressed", String(state.quizCorrect && index === challenge.quiz.correct_answer_index));
    answer.addEventListener("click", () => {
      state.quizCorrect = index === challenge.quiz.correct_answer_index;
      answers.querySelectorAll("button").forEach((button, answerIndex) => button.setAttribute("aria-pressed", String(state.quizCorrect && answerIndex === challenge.quiz.correct_answer_index)));
      feedback.textContent = state.quizCorrect ? `${labels.correct}. ${challenge.quiz.explanation}` : labels.retry;
      updateProgress();
    });
    answers.appendChild(answer);
  });
  panel.append(answers, feedback, badge);
  updateProgress();
  return panel;
}

function popupContent(destination, dayLabel = null) {
  const content = el("div");
  content.dir = language === "ar" ? "rtl" : "ltr";
  content.appendChild(el("strong", null, dayLabel ? `${dayLabel} — ${destination.name}` : destination.name));
  content.appendChild(el("p", null, destination.region));
  const list = el("ul");
  (destination.highlights || []).slice(0, 3).forEach((highlight) => list.appendChild(el("li", null, highlight)));
  content.appendChild(list);
  if (destination.halal_notes) content.appendChild(el("p", null, `${t("halalInfo")}: ${destination.halal_notes}`));
  if (destination.spiritual_notes) content.appendChild(el("p", null, `${t("spiritualPath")}: ${destination.spiritual_notes}`));
  const project = destination.geopark_project;
  if (project) {
    content.appendChild(el("strong", null, `${t("geoparkTitle")}: ${project.name}`));
    content.appendChild(el("p", null, project.status));
    if (project.contemplative_experience) content.appendChild(el("p", null, project.contemplative_experience));
  }
  return content;
}

function showMapFallback() {
  mapFallback.hidden = false;
  mapFallback.textContent = t("mapOffline");
}

function initializeMap() {
  if (map) return true;
  if (window.leafletLoadFailed || typeof window.L === "undefined") {
    showMapFallback();
    return false;
  }
  try {
    map = L.map("travelMap", { scrollWheelZoom: false }).setView([31.8, -6.3], 5);
    mapLayers = L.featureGroup().addTo(map);
    const tiles = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);
    tiles.on("tileerror", () => {
      tilesFailed = true;
      showMapFallback();
    });
    if (window.leafletCssFailed) showMapFallback();
    return true;
  } catch (error) {
    console.error(error);
    showMapFallback();
    return false;
  }
}

function renderMap(data) {
  if (!initializeMap()) return;
  mapLayers.clearLayers();
  const bounds = [];
  const destinations = data.destinations || [];
  destinations.forEach((destination) => {
    if (!Number.isFinite(destination.lat) || !Number.isFinite(destination.lng)) return;
    const point = [destination.lat, destination.lng];
    bounds.push(point);
    L.circleMarker(point, { radius: 8, color: "#0f766e", weight: 2, fillColor: "#5eead4", fillOpacity: 0.9 })
      .bindPopup(popupContent(destination)).addTo(mapLayers);
  });

  const days = (data.itinerary || []).filter((day) => Number.isFinite(day.lat) && Number.isFinite(day.lng));
  const route = days.map((day) => [day.lat, day.lng]);
  if (route.length > 1) L.polyline(route, { color: "#c2410c", weight: 3, opacity: 0.8 }).addTo(mapLayers);
  days.forEach((day) => {
    const point = [day.lat, day.lng];
    bounds.push(point);
    const icon = L.divIcon({ className: "", html: `<div class="map-day-marker">${day.day_number}</div>`, iconSize: [27, 27], iconAnchor: [13, 13] });
    const place = { name: day.city_or_area, region: "", highlights: [day.title, ...(day.morning || []), ...(day.afternoon || []), ...(day.evening || [])], halal_notes: "", spiritual_notes: "" };
    L.marker(point, { icon, title: `${t("mapDay")} ${day.day_number}` }).bindPopup(popupContent(place, `${t("mapDay")} ${day.day_number}`)).addTo(mapLayers);
  });
  mapFallback.hidden = !tilesFailed && !window.leafletCssFailed;
  if (!bounds.length) map.setView([31.8, -6.3], 5);
  else if (bounds.length === 1) map.setView(bounds[0], 9);
  else map.fitBounds(bounds, { padding: [28, 28], maxZoom: 9 });
  window.setTimeout(() => map.invalidateSize(), 0);
}

const DESTINATION_PHOTOS = [
  { match: /moulay idriss|zerhoun/, src: "https://images.unsplash.com/photo-1642030442766-fe42571ca2ff?auto=format&fit=crop&fm=jpg&q=82&w=1000", page: "https://unsplash.com/photos/a-hillside-with-a-village-on-it-Zj8bVNSnhn8", credit: "Mouad Bouallayel · Unsplash" },
  { match: /fes|fès|meknes|meknès/, src: "https://images.unsplash.com/photo-1748214032552-91b090cd3d80?auto=format&fit=crop&fm=jpg&q=82&w=1000", page: "https://unsplash.com/photos/buildings-rise-towards-the-sky-in-a-sunlit-alley-w1enP6Kjzas", credit: "Micah Lindley · Unsplash" },
  { match: /volubilis|oualili/, src: "https://commons.wikimedia.org/wiki/Special:FilePath/Volubilis.jpg?width=900", page: "https://commons.wikimedia.org/wiki/File:Volubilis.jpg", credit: "Radosław Botev · attribution" },
  { match: /chefchaouen|tétouan|tetouan|tanger|tangier|rif/, src: "https://images.unsplash.com/photo-1697549780805-8d271009381f?auto=format&fit=crop&fm=jpg&q=82&w=1000", page: "https://unsplash.com/photos/a-view-of-a-blue-city-with-mountains-in-the-background-KXArNJO0hhg", credit: "Mauro Lima · Unsplash" },
  { match: /dakhla/, src: "https://images.unsplash.com/photo-1772767191982-a6a12d18a219?auto=format&fit=crop&fm=jpg&q=82&w=1000", page: "https://unsplash.com/photos/coastal-landscape-with-green-fields-and-calm-water-h13Dqi4uWWA", credit: "Hicham Eljabali · Unsplash" },
  { match: /oujda|oriental/, src: "https://commons.wikimedia.org/wiki/Special:FilePath/OUJDA_old_medina.jpg?width=900", page: "https://commons.wikimedia.org/wiki/File:OUJDA_old_medina.jpg", credit: "Madev001 · CC BY-SA 4.0" },
  { match: /m.goun|mgoun|azilal|atlas/, src: "https://images.unsplash.com/photo-1685899751075-a0026625a298?auto=format&fit=crop&fm=jpg&q=82&w=1000", page: "https://unsplash.com/photos/a-mountain-covered-in-clouds-with-a-town-in-the-distance-RRSP9JIv1OY", credit: "Ray Mallick · Unsplash" },
  { match: /marrakech/, src: "https://images.unsplash.com/photo-1702211374779-792e3df71b59?auto=format&fit=crop&fm=jpg&q=82&w=1000", page: "https://unsplash.com/photos/a-view-of-a-city-from-the-roof-of-a-building-kQvG19PcFGY", credit: "Piotr Kolawa · Unsplash" },
];

function renderDestinations(destinations) {
  if (!destinations?.length) {
    destinationsContainer.replaceChildren(el("p", "empty", t("noDestinations")));
    return;
  }
  destinationsContainer.replaceChildren(...destinations.map((destination) => {
    const card = el("article", "dest-card");
    const destinationLabel = `${destination.name || ""} ${destination.region || ""}`.toLocaleLowerCase();
    const photo = DESTINATION_PHOTOS.find((item) => item.match.test(destinationLabel));
    if (photo) {
      const figure = el("div", "dest-photo-frame");
      const image = el("img", "dest-photo");
      image.src = photo.src;
      image.alt = destination.name || destination.region || "Moroccan destination";
      image.loading = "lazy";
      image.referrerPolicy = "no-referrer";
      const photoLabel = { fr: "Photo", en: "Photo", ar: "الصورة" }[document.getElementById("language")?.value] || "Photo";
      const credit = el("a", "dest-photo-credit", `${photoLabel} : ${photo.credit}`);
      credit.href = photo.page;
      credit.target = "_blank";
      credit.rel = "noopener noreferrer";
      image.addEventListener("error", () => {
        image.hidden = true;
        credit.hidden = true;
      });
      figure.append(image, credit);
      card.append(figure);
    }
    card.append(el("div", "dest-city", destination.name), el("div", "dest-country", destination.region));
    const badges = el("div", "badges");
    (destination.heritage_tags || []).forEach((tag) => badges.appendChild(el("span", "badge", tag)));
    badges.append(el("span", "badge", t("halalInfo")), el("span", "badge", t("spiritualPath")));
    const highlights = el("ul", "highlights");
    (destination.highlights || []).forEach((item) => highlights.appendChild(el("li", null, item)));
    card.append(badges, highlights,
      el("p", "budget-notes", `${t("bestSeason")}: ${destination.best_season || "—"}`),
      el("p", "budget-notes", destination.halal_notes || ""),
      el("p", "budget-notes", destination.spiritual_notes || ""));
    if (destination.geopark_project) {
      const project = destination.geopark_project;
      const panel = el("section", "geopark-panel");
      panel.appendChild(el("h3", "geopark-heading", `${t("geoparkTitle")}: ${project.name}`));
      panel.appendChild(el("p", "budget-notes", project.status));
      if (project.scope?.length) {
        panel.appendChild(el("strong", null, t("geoparkScope")));
        const scope = el("ul", "highlights");
        project.scope.forEach((item) => scope.appendChild(el("li", null, item)));
        panel.appendChild(scope);
      }
      if (project.contemplative_experience) panel.appendChild(el("p", "budget-notes", `${t("geoparkExperience")}: ${project.contemplative_experience}`));
      if (project.reference_url) {
        const link = el("a", "geopark-source", t("source"));
        link.href = project.reference_url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        panel.appendChild(link);
      }
      card.appendChild(panel);
    }
    if (destination.research_insights?.length) {
      const research = el("section", "research-panel");
      research.appendChild(el("h3", "research-heading", RESEARCH_LABELS[language].title));
      destination.research_insights.forEach((insight) => {
        research.appendChild(el("strong", "research-source", insight.source_title));
        research.appendChild(el("p", "research-status", `${RESEARCH_LABELS[language].status}: ${insight.evidence_status}`));
        research.appendChild(el("p", "budget-notes", `${RESEARCH_LABELS[language].planning}: ${insight.planning_note}`));
        research.appendChild(el("p", "budget-notes", `${RESEARCH_LABELS[language].limitation}: ${insight.limitation}`));
      });
      card.appendChild(research);
    }
    const challenge = renderHeritageChallenge(destination.heritage_challenge);
    if (challenge) card.appendChild(challenge);
    if (Number.isFinite(destination.lat) && Number.isFinite(destination.lng)) {
      card.appendChild(el("p", "budget-notes", `${t("coordinates")}: ${destination.lat.toFixed(4)}, ${destination.lng.toFixed(4)}`));
    }
    return card;
  }));
}

function renderBudget(budget) {
  if (!budget) {
    budgetContainer.replaceChildren(el("p", "empty", t("noBudget")));
    return;
  }
  const table = el("table", "budget-table");
  const body = el("tbody");
  const entries = [[t("accommodation"), budget.breakdown.accommodation], [t("transport"), budget.breakdown.transport], [t("food"), budget.breakdown.food], [t("activities"), budget.breakdown.activities]];
  entries.forEach(([name, value]) => {
    const row = el("tr");
    row.append(el("td", null, name), el("td", null, formatMad(value)));
    body.appendChild(row);
  });
  table.appendChild(body);
  const assumptions = el("div", "budget-notes");
  assumptions.appendChild(el("strong", null, t("assumptionsTitle")));
  budget.assumptions.forEach((note) => assumptions.appendChild(el("p", "budget-notes", note)));
  budgetContainer.replaceChildren(
    el("div", "budget-amount", formatMad(budget.total_estimated_mad)),
    el("p", "budget-notes", `${t("groupTotal")} · ${t("dailyAverage")} ${formatMad(budget.daily_average_mad)}`),
    table, assumptions
  );
}

function renderItinerary(days) {
  if (!days?.length) {
    itineraryContainer.replaceChildren(el("p", "empty", t("noItinerary")));
    return;
  }
  itineraryContainer.replaceChildren(...days.map((day) => {
    const card = el("article", "day-box");
    card.appendChild(el("div", "day-title", t("dayTitle", { day: `${t("day")} ${day.day_number}`, area: day.city_or_area, title: day.title })));
    for (const [key, activities] of [["morning", day.morning], ["afternoon", day.afternoon], ["evening", day.evening]]) {
      if (activities?.length) card.appendChild(el("p", "day-row", `${t(key)}: ${activities.join(" · ")}`));
    }
    if (day.logistics_note) card.appendChild(el("p", "budget-notes", `${t("logistics")}: ${day.logistics_note}`));
    if (Number.isFinite(day.lat) && Number.isFinite(day.lng)) card.appendChild(el("p", "budget-notes", `${t("coordinates")}: ${day.lat.toFixed(4)}, ${day.lng.toFixed(4)}`));
    return card;
  }));
}

function renderPlan(data) {
  currentPlan = data;
  planSummary.replaceChildren(el("p", null, data.summary));
  if (data.next_steps?.length) {
    const list = el("ul", "highlights");
    data.next_steps.forEach((step) => list.appendChild(el("li", null, step)));
    planSummary.appendChild(list);
  }
  renderDestinations(data.destinations);
  renderBudget(data.budget);
  renderItinerary(data.itinerary);
  renderMap(data);
  exportActions.classList.add("visible");
}

function setBusy(value) {
  busy = value;
  planButton.disabled = value;
  document.getElementById("language").disabled = value;
  choicesContainer.querySelectorAll("button").forEach((button) => (button.disabled = value));
}

function formRequest() {
  const form = new FormData(tripForm);
  return {
    origin: form.get("origin") || null,
    preferred_regions: Array.from(document.getElementById("regions").selectedOptions, (option) => option.value),
    duration_days: Number(form.get("duration")), travelers_count: Number(form.get("travelers")),
    budget_level: form.get("budgetLevel"),
    interests: { cultural: form.has("cultural"), natural: form.has("natural"), halal_friendly: form.has("halal_friendly"), spiritual: form.has("spiritual") },
    halal_priority: form.has("halal_friendly"), spiritual_focus: form.has("spiritual"),
    language: form.get("language"), custom_notes: form.get("customNotes") || "",
  };
}

async function submitPlan(payload, userLabel) {
  if (busy) return;
  lastRequest = { ...payload };
  setBusy(true);
  appendMessage(userLabel, "user");
  const pending = el("div", "msg bot", t("pending"));
  chatMessages.appendChild(pending);
  try {
    const result = await requestPlan(payload);
    pending.textContent = result.summary;
    renderPlan(result);
  } catch (error) {
    pending.textContent = t("error");
    console.error(error);
  } finally {
    setBusy(false);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }
}

async function refreshPlanLanguage() {
  if (!lastRequest || busy) return;
  setBusy(true);
  try {
    const result = await requestPlan({ ...lastRequest, language });
    renderPlan(result);
    const botMessages = chatMessages.querySelectorAll(".msg.bot");
    if (botMessages.length) botMessages[botMessages.length - 1].textContent = result.summary;
  } catch (error) {
    console.error(error);
  } finally {
    setBusy(false);
  }
}

let staticPlannerData;

async function loadStaticPlannerData() {
  if (staticPlannerData) return staticPlannerData;
  const [destinationsResponse, programsResponse] = await Promise.all([
    fetch("../data/morocco_destinations.json"),
    fetch("../data/travel_programs.json"),
  ]);
  if (!destinationsResponse.ok || !programsResponse.ok) throw new Error("Planner data is unavailable");
  staticPlannerData = {
    destinations: await destinationsResponse.json(),
    programs: await programsResponse.json(),
  };
  return staticPlannerData;
}

function buildStaticPlan(payload, data) {
  const lang = ["fr", "ar", "en"].includes(payload.language) ? payload.language : "fr";
  const labels = {
    fr: { summary:"Proposition de démonstration TravelBot Maroc. Vérifiez les horaires, accès, transports et tarifs auprès des prestataires avant le départ.", next:"Confirmez les dates, les horaires et les conditions locales avant toute réservation.", assumptions:["Estimation indicative par voyageur, calculée à partir d’un repère de destination.","Vols, dépenses personnelles et activités privées non compris.","Les tarifs réels dépendent des dates, disponibilités et prestataires."], morning:"Découverte du territoire et de ses repères patrimoniaux.", afternoon:"Visite à adapter aux horaires et conditions d’accès.", evening:"Temps libre et repas selon les préférences du groupe.", logistics:"Confirmez les horaires, l’accès et le transport local avant le départ." },
    en: { summary:"TravelBot Maroc demonstration proposal. Confirm opening hours, access, transport, and prices with providers before departure.", next:"Confirm dates, opening times, and local conditions before booking.", assumptions:["Indicative estimate per traveler, based on a destination benchmark.","Flights, personal expenses, and private activities are excluded.","Actual prices depend on dates, availability, and providers."], morning:"Explore the area and its heritage landmarks.", afternoon:"Choose a visit after confirming hours and access.", evening:"Free time and dinner according to the group’s preferences.", logistics:"Confirm opening times, access, and local transport before departure." },
    ar: { summary:"مقترح تجريبي من TravelBot Maroc. يرجى التحقق من أوقات الفتح والولوج والنقل والأسعار مع مقدمي الخدمات قبل الانطلاق.", next:"تحققوا من التواريخ ومواعيد الفتح والظروف المحلية قبل الحجز.", assumptions:["تقدير إرشادي لكل مسافر استناداً إلى مؤشر الوجهة.","لا يشمل الرحلات الجوية والمصاريف الشخصية والأنشطة الخاصة.","تختلف الأسعار الفعلية حسب التواريخ والتوفر ومقدمي الخدمات."], morning:"اكتشاف المجال ومعالمه التراثية.", afternoon:"اختيار زيارة بعد التحقق من المواعيد وشروط الولوج.", evening:"وقت حر وعشاء وفق تفضيلات المجموعة.", logistics:"تحققوا من مواعيد الفتح والولوج والنقل المحلي قبل الانطلاق." }
  }[lang];
  const chosen = payload.preferred_regions?.length
    ? data.destinations.filter((item) => payload.preferred_regions.includes(item.region))
    : data.destinations;
  const records = (chosen.length ? chosen : data.destinations).slice(0, 3);
  const destinations = records.map((item) => ({
    name:item.name, region:item.region, lat:item.coordinates?.lat, lng:item.coordinates?.lng,
    highlights:[...(item.cultural_historical_heritage || []), ...(item.natural_heritage || [])].slice(0, 5),
    heritage_tags:[item.category, ...(item.best_seasons || [])].filter(Boolean),
    halal_notes:item.halal_muslim_friendly?.food || "",
    spiritual_notes:(item.spiritual_contemplative || []).join(" · "),
    best_season:(item.best_seasons || []).join(", "),
  }));
  const days = Math.max(1, Math.min(30, Number(payload.duration_days) || 5));
  const travelers = Math.max(1, Number(payload.travelers_count) || 1);
  const tier = payload.budget_level === "premium" ? "premium" : payload.budget_level === "economic" ? "budget" : "midrange";
  const dailyPerPerson = Math.round(records.reduce((sum, item) => sum + (item.estimated_daily_budget_mad?.[tier] || 700), 0) / records.length);
  const total = dailyPerPerson * days * travelers;
  const itinerary = Array.from({length: days}, (_, index) => {
    const destination = records[index % records.length];
    const program = data.programs.find((item) => item.regions?.includes(destination.region));
    const route = program?.route?.[lang] || [];
    return {
      day_number:index + 1, city_or_area:destination.name, lat:destination.coordinates?.lat, lng:destination.coordinates?.lng,
      title:program?.title?.[lang] || destination.name,
      morning:route.length ? [route[0]] : [labels.morning],
      afternoon:route.length > 1 ? [route[1]] : [labels.afternoon],
      evening:route.length > 2 ? [route[2]] : [labels.evening],
      logistics_note:labels.logistics,
    };
  });
  const names = destinations.map((item) => item.name).join(" · ");
  return {
    summary:`${labels.summary} ${names}`,
    destinations,
    budget:{ currency:"MAD", total_estimated_mad:total, daily_average_mad:Math.round(total / days),
      breakdown:{ accommodation:Math.round(total * .45), transport:Math.round(total * .18), food:Math.round(total * .22), activities:total - Math.round(total * .85) },
      assumptions:labels.assumptions },
    itinerary,
    next_steps:[labels.next],
  };
}

async function requestPlan(payload) {
  try {
    const response = await fetch("/api/plan", {
      method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(payload),
    });
    const body = await response.json().catch(() => ({}));
    if (response.ok) return body;
    if (response.status !== 404 && response.status !== 405) throw new Error(body.detail || `HTTP ${response.status}`);
  } catch (error) {
    if (window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1") console.info("Using the static planner preview.");
    else throw error;
  }
  return buildStaticPlan(payload, await loadStaticPlannerData());
}

const JOURNEY_PRESETS = {
  zerhoun: {
    days: 2, region: "Fès-Meknès", interests: { cultural: true, natural: true, halal_friendly: false, spiritual: true },
    notes: {
      fr: "Parcours Zerhoun–Oualili : observer relief et eau, découvrir Volubilis et le patrimoine de Moulay Idriss, puis prévoir un temps de contemplation facultatif. Projet de géoparc en développement, sans label ni sentier officiel revendiqué.",
      en: "Zerhoun–Volubilis route: observe landforms and water, explore Volubilis and the heritage of Moulay Idriss, then allow optional quiet contemplation. Geopark project in development; no official designation or trail is claimed.",
      ar: "مسار زرهون ووليلي: ملاحظة التضاريس والماء، واكتشاف وليلي وتراث مولاي إدريس، ثم تخصيص وقت اختياري للتأمل. مشروع الجيوبارك قيد التطوير، ولا ندعي اعتماداً أو مساراً رسمياً."
    }
  },
  rif: {
    days: 5, region: "Tanger-Tétouan-Al Hoceïma", interests: { cultural: true, natural: true, halal_friendly: false, spiritual: false },
    notes: {
      fr: "Voyage dans le nord du Maroc reliant Tétouan, Chefchaouen et Tanger. Regrouper les visites par proximité et confirmer les transports, temps de route et horaires.",
      en: "Northern Morocco trip linking Tetouan, Chefchaouen, and Tangier. Group visits geographically and confirm transport, journey times, and opening hours.",
      ar: "رحلة في شمال المغرب تربط تطوان وشفشاون وطنجة. رتبوا الزيارات حسب القرب الجغرافي وتحققوا من النقل ومدد الرحلات ومواعيد الفتح."
    }
  },
  dakhla: {
    days: 4, region: "Dakhla-Oued Ed-Dahab", interests: { cultural: false, natural: true, halal_friendly: true, spiritual: true },
    notes: {
      fr: "Dakhla : paysages de lagune, observation tranquille et activités nautiques uniquement si météo, sécurité et opérateur sont confirmés. Budget de planification en MAD; vols et activités à chiffrer à part.",
      en: "Dakhla: lagoon landscapes, quiet observation, and water activities only if weather, safety, and provider are confirmed. Planning estimate in MAD; price flights and activities separately.",
      ar: "الداخلة: مناظر البحيرة وملاحظة هادئة وأنشطة مائية فقط بعد التحقق من الطقس والسلامة ومقدم الخدمة. تقدير تخطيطي بالدرهم؛ تقدر الرحلات والأنشطة بشكل منفصل."
    }
  },
  oriental: {
    days: 3, region: "Oriental", interests: { cultural: true, natural: true, halal_friendly: false, spiritual: false },
    notes: {
      fr: "Oujda comme base de découverte de la médina et des patrimoines de l’Oriental. Figuig, Tafoughalt et les autres sites éloignés demandent un itinéraire dédié; vérifier distances et transport.",
      en: "Use Oujda as a base to explore the medina and Oriental heritage. Figuig, Tafoughalt, and other distant sites need a dedicated itinerary; check distances and transport.",
      ar: "اعتمدوا وجدة قاعدة لاكتشاف المدينة العتيقة وتراث جهة الشرق. تحتاج فجيج وتافوغالت والمواقع البعيدة الأخرى إلى مسار مستقل؛ تحققوا من المسافات والنقل."
    }
  },
  mgoun: {
    days: 3, region: "Béni Mellal-Khénifra", interests: { cultural: true, natural: true, halal_friendly: false, spiritual: true },
    notes: {
      fr: "Géoparc mondial UNESCO du M’Goun : choisir des géosites accessibles après confirmation locale, découvrir la géologie et les empreintes fossiles avec un guide compétent, puis prévoir une contemplation facultative. Le budget est provisoire et basé sur un repère de destination de montagne.",
      en: "M’Goun UNESCO Global Geopark: choose geosites only after confirming local access, explore geology and fossil footprints with a qualified guide, then allow optional quiet reflection. The budget is provisional and uses a mountain-destination benchmark.",
      ar: "جيوبارك مكون العالمي لليونسكو: اختاروا المواقع الجيولوجية بعد التأكد من الولوج محلياً، واكتشفوا الجيولوجيا وآثار الأقدام المتحجرة مع مرشد مؤهل، ثم أتيحوا وقتاً اختيارياً للتأمل. الميزانية أولية ومستندة إلى مؤشر وجهة جبلية."
    }
  }
};

function applyJourneyPreset(params, programs = []) {
  const preset = JOURNEY_PRESETS[params.get("journey")];
  const program = programs.find((item) => item.id === params.get("journey"));
  if (!preset && program) {
    document.getElementById("duration").value = program.days;
    const regionSelect = document.getElementById("regions");
    for (const option of regionSelect.options) option.selected = program.regions.includes(option.value);
    for (const [name, checked] of Object.entries(program.interests || {})) {
      const input = tripForm.elements.namedItem(name);
      if (input) input.checked = checked;
    }
    const route = program.route?.[language] || program.route?.fr || [];
    document.getElementById("customNotes").value = [
      program.planner_notes?.[language] || program.planner_notes?.fr,
      `${program.title?.[language] || program.title?.fr}: ${route.join(" ")}`,
    ].filter(Boolean).join("\n");
    appendMessage(t("presetLoaded"), "bot");
    return;
  }
  if (!preset) return;
  document.getElementById("duration").value = preset.days;
  const regionSelect = document.getElementById("regions");
  for (const option of regionSelect.options) option.selected = option.value === preset.region;
  for (const [name, checked] of Object.entries(preset.interests)) {
    const input = tripForm.elements.namedItem(name);
    if (input) input.checked = checked;
  }
  document.getElementById("customNotes").value = preset.notes[language] || preset.notes.fr;
  appendMessage(t("presetLoaded"), "bot");
}

function downloadFile(contents, type, filename) {
  const blob = new Blob([contents], { type });
  const url = URL.createObjectURL(blob);
  const link = el("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function textSummary(plan) {
  const lines = [t("textSummary"), "", plan.summary, "", t("destinationsTitle")];
  (plan.destinations || []).forEach((destination) => {
    lines.push(`• ${destination.name} — ${destination.region}`);
    (destination.highlights || []).forEach((item) => lines.push(`  - ${item}`));
    if (destination.halal_notes) lines.push(`  ${t("halalInfo")}: ${destination.halal_notes}`);
    if (destination.spiritual_notes) lines.push(`  ${t("spiritualPath")}: ${destination.spiritual_notes}`);
    if (destination.geopark_project) {
      const project = destination.geopark_project;
      lines.push(`  ${t("geoparkTitle")}: ${project.name}`, `  ${project.status}`);
      (project.scope || []).forEach((item) => lines.push(`  - ${item}`));
      if (project.contemplative_experience) lines.push(`  ${t("geoparkExperience")}: ${project.contemplative_experience}`);
      if (project.reference_url) lines.push(`  ${t("source")}: ${project.reference_url}`);
    }
    (destination.research_insights || []).forEach((insight) => {
      lines.push(`  ${RESEARCH_LABELS[language].title}: ${insight.source_title}`,
        `  ${RESEARCH_LABELS[language].status}: ${insight.evidence_status}`,
        `  ${RESEARCH_LABELS[language].planning}: ${insight.planning_note}`,
        `  ${RESEARCH_LABELS[language].limitation}: ${insight.limitation}`);
    });
    if (destination.heritage_challenge) {
      const challenge = destination.heritage_challenge;
      const state = challengeProgress.get(challenge.id);
      lines.push(`  ${challenge.title}`, `  ${challenge.status_note}`, `  ${CHALLENGE_LABELS[language].missions}:`);
      challenge.missions.forEach((mission, index) => lines.push(`  ${state?.completed.has(index) ? "[x]" : "[ ]"} ${mission}`));
      lines.push(`  ${CHALLENGE_LABELS[language].quiz}: ${challenge.quiz.question}`);
      if (state?.quizCorrect) lines.push(`  ${CHALLENGE_LABELS[language].badge}: ${challenge.completion_message}`);
    }
  });
  if (plan.budget) {
    lines.push("", t("budgetTitle"), `${t("groupTotal")}: ${formatMad(plan.budget.total_estimated_mad)}`);
    lines.push(`${t("accommodation")}: ${formatMad(plan.budget.breakdown.accommodation)}`,
      `${t("transport")}: ${formatMad(plan.budget.breakdown.transport)}`,
      `${t("food")}: ${formatMad(plan.budget.breakdown.food)}`,
      `${t("activities")}: ${formatMad(plan.budget.breakdown.activities)}`);
    plan.budget.assumptions.forEach((note) => lines.push(`• ${note}`));
  }
  lines.push("", t("itineraryTitle"));
  (plan.itinerary || []).forEach((day) => {
    lines.push(`${t("day")} ${day.day_number} — ${day.city_or_area}: ${day.title}`);
    for (const [key, activities] of [["morning", day.morning], ["afternoon", day.afternoon], ["evening", day.evening]]) {
      if (activities?.length) lines.push(`${t(key)}: ${activities.join("; ")}`);
    }
    if (day.logistics_note) lines.push(`${t("logistics")}: ${day.logistics_note}`);
  });
  return lines.join("\n");
}

tripForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const request = formRequest();
  submitPlan(request, t("userPlan", { days: request.duration_days, people: request.travelers_count }));
});

document.getElementById("language").addEventListener("change", () => {
  applyLanguage();
  refreshPlanLanguage();
});
document.getElementById("printButton").addEventListener("click", () => window.print());
document.getElementById("jsonButton").addEventListener("click", () => {
  if (currentPlan) downloadFile(JSON.stringify(currentPlan, null, 2), "application/json;charset=utf-8", "travelbot-maroc-itinerary.json");
});
document.getElementById("textButton").addEventListener("click", () => {
  if (currentPlan) downloadFile(`\uFEFF${textSummary(currentPlan)}`, "text/plain;charset=utf-8", "travelbot-maroc-itinerary.txt");
});

async function init() {
  const params = new URLSearchParams(window.location.search);
  const requestedLanguage = params.get("lang");
  if (["fr", "ar", "en"].includes(requestedLanguage)) document.getElementById("language").value = requestedLanguage;
  applyLanguage();
  appendMessage(t("welcome"), "bot");
  initializeMap();
  try {
    const data = await loadStaticPlannerData();
    const questions = ["destinations", "budget", "itinerary", "zerhoun"].map((id) => ({id}));
    const regions = [...new Set(data.destinations.map((item) => item.region))].sort();
    const programs = data.programs;
    const regionSelect = document.getElementById("regions");
    regions.forEach((region) => {
      const option = el("option", null, region);
      option.value = region;
      regionSelect.appendChild(option);
    });
    applyJourneyPreset(params, programs);
    const quickLabels = { destinations:"quickDest", budget:"quickBudget", itinerary:"quickItinerary", zerhoun:"quickZerhoun" };
    questions.forEach((question) => {
      const button = el("button", "quick-btn", t(quickLabels[question.id] || "quickStart"));
      button.dataset.questionId = question.id;
      button.type = "button";
      const preset = question.id === "zerhoun"
        ? { duration_days:2, preferred_regions:["Fès-Meknès"], interests:{cultural:true,natural:true,halal_friendly:false,spiritual:true}, spiritual_focus:true, custom_notes:"Projet Zerhoun–Oualili : observation de la nature et de la géologie, patrimoine de Volubilis et Moulay Idriss, contemplation facultative. Projet en développement, sans prétendre à un label UNESCO ni à un sentier officiel." }
        : question.id === "itinerary"
        ? { preferred_regions:["Marrakech-Safi"], interests:{cultural:true,natural:true,halal_friendly:false,spiritual:false}, custom_notes:"Marrakech and the High Atlas" }
        : question.id === "budget"
          ? { preferred_regions:[], interests:{cultural:true,natural:true,halal_friendly:false,spiritual:false}, custom_notes:"Compare destinations and estimate trip costs" }
          : { preferred_regions:[], interests:{cultural:true,natural:true,halal_friendly:true,spiritual:true}, custom_notes:"Compare Moroccan regions and heritage" };
      button.addEventListener("click", () => submitPlan({ duration_days:5, travelers_count:2, budget_level:"moderate", ...preset, language }, button.textContent));
      choicesContainer.appendChild(button);
    });
  } catch (error) {
    appendMessage(t("loadError"), "bot");
    console.error(error);
  }
}

init();
