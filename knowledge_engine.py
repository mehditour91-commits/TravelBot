import json
from functools import lru_cache
from pathlib import Path

from schemas import (
    BudgetBreakdown,
    BudgetEstimate,
    DestinationRecommendation,
    GeoparkProjectInfo,
    HeritageChallenge,
    ResearchInsight,
    ItineraryDay,
    TravelBotResponse,
    TripRequest,
)

DATA_PATH = Path(__file__).parent / "data" / "morocco_destinations.json"
RESEARCH_PATH = Path(__file__).parent / "data" / "research_lenses.json"
BUDGET_DATA_KEYS = {"economic": "budget", "moderate": "midrange", "premium": "premium"}

LOCALIZED = {
    "en": {
        "categories": {
            "imperial_city": "Historic city", "archaeological": "Archaeology",
            "nature_mountain": "Mountain nature", "coastal": "Coastal heritage",
            "desert_oasis": "Desert and oasis", "spiritual_thermal": "Thermal and spiritual heritage",
        },
        "highlights": {
            "imperial_city": "Historic medinas, architecture, and living crafts",
            "archaeological": "Archaeological remains and layered history",
            "nature_mountain": "Mountain landscapes, forests, and rural heritage",
            "coastal": "Coastal landscapes and maritime heritage",
            "desert_oasis": "Oasis landscapes, earthen architecture, and desert culture",
            "spiritual_thermal": "Thermal heritage and contemplative landscapes",
        },
        "season": {"printemps": "Spring", "automne": "Autumn", "été": "Summer", "hiver": "Winter", "hiver doux": "Mild winter", "début automne": "Early autumn", "fin printemps": "Late spring", "octobre à avril": "October to April"},
        "halal": "Halal food options are common in the area, but confirm ingredients and preparation directly. Check family services and alcohol policies with accommodation providers.",
        "spiritual": "Explore the area's spiritual and contemplative heritage respectfully. Observe local customs and confirm access to places of worship.",
        "morning": "Explore cultural and historical highlights around {name}.",
        "afternoon": "Discover the surrounding landscape at a relaxed pace.",
        "evening": "Take a quiet evening break and follow local customs.",
        "halal_meal": "Confirm halal ingredients and preparation with the restaurant.",
        "road": "Check current rail connections and arrange any required road transfer. Verify road and weather conditions before departure.",
        "origin": "From {origin}, verify the connection and journey time.",
        "summary": "Indicative {duration}-day itinerary for {travelers} traveler(s), focused on {region}. Suggestions use the TravelBot Maroc knowledge base; confirm access, weather, and availability.",
        "assumptions": ["Indicative MAD estimate for {travelers} traveler(s) and {duration} days at the {level} tier.", "Daily destination costs are per-person estimates, not live prices; actual costs vary by season, booking, choices, and transport.", "Indicative split: accommodation 40%, transport 20%, food 25%, visits and activities 15%.", "Flights, personal shopping, and exceptional expenses are excluded."],
        "next": "Share your travel dates, mobility needs, and accommodation preferences to refine the route.",
        "day_title": "Explore {name}", "levels": {"economic": "economy", "moderate": "comfort", "premium": "premium"},
        "geopark_status": "Project under development; not a UNESCO-designated geopark.",
        "geopark_scope": ["Volubilis archaeological site", "Moulay Idriss springs", "Middle Atlas geology"],
        "geopark_experience": "A TravelBot Maroc proposal, not an official geopark programme: observe the relief and landscape, carefully connect geology, water and human settlement, then allow optional quiet contemplation. Separate documented facts from personal reflection and respect sacred places.",
    },
    "ar": {
        "categories": {
            "imperial_city": "مدينة تاريخية", "archaeological": "آثار تاريخية",
            "nature_mountain": "طبيعة وجبال", "coastal": "ساحل وتراث بحري",
            "desert_oasis": "صحراء وواحات", "spiritual_thermal": "تراث روحي وحراري",
        },
        "highlights": {
            "imperial_city": "مدن عتيقة وعمارة تقليدية وحرف حية",
            "archaeological": "مواقع أثرية وطبقات تاريخية متنوعة",
            "nature_mountain": "مناظر جبلية وغابات وتراث ريفي",
            "coastal": "مناظر ساحلية وتراث بحري",
            "desert_oasis": "واحات وعمارة ترابية وثقافة صحراوية",
            "spiritual_thermal": "تراث حراري ومناظر للتأمل والسكينة",
        },
        "season": {"printemps": "الربيع", "automne": "الخريف", "été": "الصيف", "hiver": "الشتاء", "hiver doux": "الشتاء المعتدل", "début automne": "بداية الخريف", "fin printemps": "أواخر الربيع", "octobre à avril": "من أكتوبر إلى أبريل"},
        "halal": "تتوفر عادة خيارات طعام حلال في المنطقة، لكن يُرجى التأكد مباشرة من المكونات وطريقة التحضير. تحققوا من الخدمات العائلية وسياسة الكحول لدى مكان الإقامة.",
        "spiritual": "اكتشفوا التراث الروحي والتأملي باحترام، والتزموا بالعادات المحلية وتحققوا من شروط دخول أماكن العبادة.",
        "morning": "اكتشفوا المعالم الثقافية والتاريخية في {name}.",
        "afternoon": "استمتعوا باكتشاف الطبيعة والمناظر المحيطة بوتيرة هادئة.",
        "evening": "خصصوا المساء للراحة واحترام العادات المحلية.",
        "halal_meal": "يرجى التأكد من مكونات الطعام وطريقة تحضيره مباشرة من المطعم.",
        "road": "تحققوا من اتصالات القطار الحالية ورتبوا النقل البري عند الحاجة. تأكدوا من حالة الطرق والطقس قبل الانطلاق.",
        "origin": "من {origin}: تحققوا من وسيلة الربط ومدة الرحلة.",
        "summary": "مسار إرشادي لمدة {duration} أيام لعدد {travelers} مسافر، يركز على {region}. تستند الاقتراحات إلى قاعدة TravelBot Maroc؛ يرجى التحقق من الوصول والطقس والتوافر.",
        "assumptions": ["تقدير إرشادي بالدرهم المغربي لـ{travelers} مسافر لمدة {duration} أيام وفق المستوى {level}.", "تكاليف الوجهات اليومية تقديرية للفرد وليست أسعاراً مباشرة؛ تختلف التكاليف حسب الموسم والحجز والاختيارات ووسائل النقل.", "توزيع إرشادي: الإقامة 40٪، النقل 20٪، الطعام 25٪، الزيارات والأنشطة 15٪.", "لا يشمل التقدير الطيران والمشتريات الشخصية والنفقات الاستثنائية."],
        "next": "أرسلوا تواريخ السفر واحتياجات التنقل وتفضيلات الإقامة لتحسين المسار.",
        "day_title": "اكتشفوا {name}", "levels": {"economic": "اقتصادي", "moderate": "مريح", "premium": "مميز"},
        "geopark_status": "مشروع قيد التطوير؛ وليس جيوبارك معتمداً من اليونسكو.",
        "geopark_scope": ["الموقع الأثري وليلي", "ينابيع مولاي إدريس", "جيولوجيا الأطلس المتوسط"],
        "geopark_experience": "اقتراح من TravelBot Maroc وليس برنامجاً رسمياً للجيوبارك: ملاحظة التضاريس والمناظر، وربط الجيولوجيا والمياه والاستقرار البشري بحذر، ثم إتاحة وقت اختياري للتأمل. ينبغي التمييز بين المعلومات الموثقة والتأمل الشخصي واحترام قدسية الأماكن.",
    },
}

RESEARCH_ACTIVITIES = {
    "fr": {
        "fes_craft": "Dans la médina de Fès, observer une technique artisanale documentée et, si possible, échanger avec un artisan ou guide local; disponibilité à confirmer.",
        "fes_food": "Relier les produits et plats à leur saison, provenance, préparation et savoir-faire de conservation; vérifier directement lieux et horaires.",
        "chefchaouen": "Dépasser les façades bleues en évoquant les mémoires historiques locales et en replaçant la médina dans son paysage montagneux.",
        "ifrane": "Observer relief, forêt et ciel comme éléments naturels; distinguer description vérifiable et interprétation contemplative facultative.",
        "lixus": "Lire Lixus à l’échelle de la vallée, de l’estuaire et des cours d’eau; consulter les alertes officielles et éviter les zones à risque.",
        "agadir": "Présenter les fortifications et mémoires conflictuelles avec contexte et sobriété; vérifier les conditions d’accès à Agadir Oufella.",
        "fes_prayer_pace": "Si vous le souhaitez, organiser la journée avec des pauses compatibles avec les heures de prière; confirmer les lieux accessibles et les options de repas directement.",
        "thermal_waters": "Halte bien-être autour des eaux thermales à envisager selon ouverture et préférences; confirmer accès, équipements et tarifs. Ce n’est pas un conseil médical.",
        "mgoun": "Au Géoparc M’Goun, choisir un géosite ouvert et confirmé avec un guide local; observer relief et roches avant de proposer une lecture contemplative facultative.",
        "oujda": "À Oujda, découvrir la médina et le patrimoine musical régional; traiter l’Oriental comme un vaste territoire et vérifier séparément les trajets vers les sites éloignés.",
        "dakhla": "À Dakhla, observer la lagune ou pratiquer une activité nautique uniquement avec accès, météo, sécurité et opérateur confirmés. Le bien-être actif est une piste de conception, pas une promesse thérapeutique.",
    },
    "en": {
        "fes_craft": "In Fez's medina, observe a documented craft technique and, where possible, speak with a craftsperson or local guide; confirm availability.",
        "fes_food": "Connect foods and ingredients with season, provenance, preparation, and preservation knowledge; confirm venues and hours directly.",
        "chefchaouen": "Look beyond the blue façades: introduce local historical memory and place the medina in its surrounding mountain landscape.",
        "ifrane": "Observe terrain, forest, and sky as natural features; distinguish verifiable description from optional contemplative interpretation.",
        "lixus": "Read Lixus at valley, estuary, and watercourse scale; check official alerts and avoid hazard areas.",
        "agadir": "Interpret fortifications and contested memories in context and with restraint; verify access to Agadir Oufella before setting out.",
        "fes_prayer_pace": "If requested, pace the day around prayer times; confirm accessible prayer spaces and meal options directly.",
        "thermal_waters": "Consider a thermal-water wellness stop subject to opening and traveler preference; confirm access, facilities, and prices. This is not medical advice.",
        "mgoun": "At M’Goun Geopark, choose an open and confirmed geosite with a local guide; observe landforms and rocks before offering optional contemplative interpretation.",
        "oujda": "Explore Oujda’s medina and regional musical heritage; treat the Oriental as a large territory and plan distant sites as separate journeys.",
        "dakhla": "At Dakhla, observe the lagoon or take part in water sports only after confirming access, weather, safety, and a qualified provider. Active wellbeing is a design idea, not a therapeutic claim.",
    },
    "ar": {
        "fes_craft": "في المدينة العتيقة بفاس، لاحظوا تقنية حرفية موثقة، وتحدثوا مع حرفي أو مرشد محلي إن أمكن؛ يرجى التأكد من توفر ذلك مباشرة.",
        "fes_food": "اربطوا الأطعمة ومكوناتها بموسمها ومصدرها وطرق إعدادها وحفظها؛ تحققوا مباشرة من الأماكن والمواعيد.",
        "chefchaouen": "تجاوزوا واجهات المدينة الزرقاء للتعرف على الذاكرة التاريخية المحلية ووضع المدينة ضمن مشهدها الجبلي المحيط.",
        "ifrane": "لاحظوا التضاريس والغابة والسماء كعناصر طبيعية، وميزوا بين الوصف القابل للتحقق والتأمل الاختياري.",
        "lixus": "اقرؤوا ليكسوس على مستوى الوادي والمصب والمجرى المائي؛ تحققوا من التنبيهات الرسمية وابتعدوا عن مناطق الخطر.",
        "agadir": "فسروا التحصينات والذاكرة المتنازع عليها ضمن سياقها وباتزان؛ تحققوا من شروط زيارة أكادير أوفلا قبل الانطلاق.",
        "fes_prayer_pace": "عند الرغبة، نظموا اليوم مع فترات استراحة تناسب أوقات الصلاة؛ تحققوا مباشرة من أماكن الصلاة المتاحة وخيارات الطعام.",
        "thermal_waters": "يمكن اقتراح محطة استجمام حول المياه الحرارية وفق أوقات الفتح وتفضيلات المسافرين؛ تحققوا من الولوج والتجهيزات والأسعار. هذا ليس نصحاً طبياً.",
        "mgoun": "في جيوبارك مكون، اختاروا موقعاً مفتوحاً ومؤكداً مع مرشد محلي؛ لاحظوا التضاريس والصخور قبل اقتراح تأمل اختياري.",
        "oujda": "اكتشفوا المدينة العتيقة بوجدة والتراث الموسيقي الجهوي؛ وتعاملوا مع جهة الشرق كمجال واسع وخططوا للمواقع البعيدة كرحلات مستقلة.",
        "dakhla": "في الداخلة، راقبوا البحيرة أو مارسوا نشاطاً مائياً بعد التحقق من الولوج والطقس والسلامة ومقدم خدمة مؤهل. العافية النشطة فكرة تصميمية وليست ادعاءً علاجياً.",
    },
}

LIXUS_CHALLENGES = {
    "fr": {
        "id": "lixus-landscape",
        "title": "Lixus en 3 missions : lire le paysage",
        "status_note": "Lixus figure parmi les dix sites de l’AMI Gamification Lab. Ce défi est un prototype TravelBot Maroc, ni application officielle Touraty ni parcours validé par le site.",
        "introduction": "Explorez à votre rythme, uniquement dans les espaces ouverts au public. Ne touchez pas aux vestiges. Ces missions ne géolocalisent pas votre téléphone.",
        "missions": [
            "Depuis un point autorisé, observez une forme de relief et la relation visible entre le site et l’estuaire.",
            "Repérez un vestige sans le dater par intuition; cherchez son identification dans une source fiable ou un panneau du site.",
            "Notez une observation directe, puis formulez séparément une hypothèse sur les liens entre eau, relief et implantation humaine.",
        ],
        "quiz": {
            "question": "Quelle démarche aide à interpréter un paysage patrimonial avec rigueur ?",
            "options": ["Confondre ce que l’on voit et ce que l’on suppose", "Distinguer observation, information sourcée et interprétation", "Déduire une crue actuelle à partir d’un vestige ancien"],
            "correct_answer_index": 1,
            "explanation": "Le manuscrit sur le Loukkos invite à lire le patrimoine à l’échelle de la vallée. Cette démarche distingue les observations et faits documentés des interprétations, et ne remplace pas les alertes officielles.",
        },
        "completion_message": "Badge local obtenu : Lecteur du paysage. Votre progression reste dans cet onglet; aucun compte ni historique de jeu n’est transmis.",
    },
    "en": {
        "id": "lixus-landscape",
        "title": "Lixus in 3 missions: read the landscape",
        "status_note": "Lixus is one of ten sites named in the Gamification Lab call. This is a TravelBot Maroc prototype, not an official Touraty app or a site-approved route.",
        "introduction": "Explore at your own pace and stay in areas open to visitors. Do not touch archaeological remains. These missions do not track your phone location.",
        "missions": [
            "From an authorized viewpoint, observe a landform and the visible relationship between the site and the estuary.",
            "Notice a feature without guessing its date; check a reliable source or site panel for its identification.",
            "Write one direct observation, then separately form a hypothesis about links between water, terrain, and human settlement.",
        ],
        "quiz": {
            "question": "Which approach supports a careful interpretation of a heritage landscape?",
            "options": ["Treat what you see and assume as the same", "Separate observation, sourced information, and interpretation", "Infer a current flood from an old archaeological feature"],
            "correct_answer_index": 1,
            "explanation": "The Loukkos research manuscript encourages reading heritage at valley scale. This separates observation and documented facts from interpretation and does not replace official alerts.",
        },
        "completion_message": "Local badge earned: Landscape Reader. Progress stays in this tab; no account or game history is sent.",
    },
    "ar": {
        "id": "lixus-landscape",
        "title": "ليكسوس في ثلاث مهام: قراءة المشهد الطبيعي",
        "status_note": "ذُكر موقع ليكسوس ضمن المواقع العشرة في دعوة Gamification Lab. هذا نموذج أولي من TravelBot Maroc وليس تطبيقاً رسمياً لـTouraty أو مساراً معتمداً من الموقع.",
        "introduction": "استكشفوا بوتيرتكم وفي الأماكن المفتوحة للزوار فقط. لا تلمسوا الآثار. لا تتعقب هذه المهام موقع الهاتف.",
        "missions": [
            "من نقطة مسموح بها، لاحظوا شكلاً من أشكال التضاريس والعلاقة المرئية بين الموقع ومصب النهر.",
            "لاحظوا أثراً دون تخمين تاريخه؛ تحققوا من تعريفه في مصدر موثوق أو لوحة الموقع.",
            "اكتبوا ملاحظة مباشرة، ثم صوغوا بشكل منفصل فرضية عن العلاقة بين الماء والتضاريس والاستقرار البشري.",
        ],
        "quiz": {
            "question": "ما المنهج الذي يساعد على تفسير المشهد التراثي بدقة؟",
            "options": ["الخلط بين ما نراه وما نفترضه", "التمييز بين الملاحظة والمعلومة الموثقة والتفسير", "استنتاج فيضان حالي من أثر أثري قديم"],
            "correct_answer_index": 1,
            "explanation": "يدعو مخطوط البحث حول وادي اللوكوس إلى قراءة التراث على مستوى الوادي. ويميز هذا المنهج بين الملاحظة والوقائع الموثقة والتفسير، ولا يعوض التنبيهات الرسمية.",
        },
        "completion_message": "حصلتم على الشارة المحلية: قارئ المشهد الطبيعي. تبقى المشاركة في علامة التبويب هذه ولا يُرسل حساب أو سجل لعب.",
    },
}


def _season_text(record: dict, language: str) -> str:
    if language == "fr":
        return ", ".join(record["best_seasons"])
    translations = LOCALIZED[language]["season"]
    return ", ".join(translations.get(season, season) for season in record["best_seasons"])
@lru_cache(maxsize=1)
def load_destinations() -> list[dict]:
    records = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    ids = [record["id"] for record in records]
    if len(ids) != len(set(ids)):
        raise ValueError("Destination IDs must be unique")
    return records


@lru_cache(maxsize=1)
def load_research_lenses() -> list[dict]:
    return json.loads(RESEARCH_PATH.read_text(encoding="utf-8"))


def _research_insights(destination_id: str, language: str) -> list[ResearchInsight]:
    insights = []
    for source in load_research_lenses():
        if destination_id not in source.get("destination_ids", []):
            continue
        insights.append(ResearchInsight(
            source_title=source["source_title"],
            evidence_status=source["evidence_status"][language],
            planning_note=source["planning_note"][language],
            limitation=source["limitation"][language],
        ))
    return insights


def _interest_flags(request: TripRequest) -> dict[str, bool]:
    return {
        "cultural": request.interests.cultural,
        "natural": request.interests.natural,
        "halal_friendly": request.interests.halal_friendly or request.halal_priority,
        "spiritual": request.interests.spiritual or request.spiritual_focus,
    }


def _score(record: dict, request: TripRequest) -> int:
    flags = _interest_flags(request)
    score = 0
    category = record["category"]
    tags = " ".join(record["cultural_historical_heritage"] + record["natural_heritage"]).lower()
    if flags["cultural"] and category in {"imperial_city", "archaeological"}:
        score += 5
    if flags["cultural"] and any(word in tags for word in ("patrimoine", "artisanat", "architecture", "site")):
        score += 2
    if flags["natural"] and category in {"nature_mountain", "coastal", "desert_oasis"}:
        score += 5
    if flags["natural"] and record["natural_heritage"]:
        score += 2
    if flags["halal_friendly"] and record["halal_muslim_friendly"].get("food"):
        score += 2
    if flags["spiritual"] and category == "spiritual_thermal":
        score += 5
    if flags["spiritual"] and record["spiritual_contemplative"]:
        score += 3
    if flags["natural"] and record.get("geopark_project"):
        score += 4
    if flags["natural"] and flags["spiritual"] and record.get("geopark_project"):
        score += 8
    if not any(flags.values()):
        score = 1
    if request.duration_days and record["recommended_duration_days"] <= request.duration_days:
        score += 2
    if request.budget_level:
        daily_price = record["estimated_daily_budget_mad"][BUDGET_DATA_KEYS[request.budget_level]]
        ceiling = {"economic": 400, "moderate": 900, "premium": 2500}[request.budget_level]
        score += 3 if daily_price <= ceiling else -2
    return score


def query_destinations(request: TripRequest, limit: int = 8) -> list[dict]:
    regions = {region.casefold() for region in request.preferred_regions}
    if request.destination_region:
        regions.add(request.destination_region.casefold())
    candidates = [
        record for record in load_destinations()
        if not regions or record["region"].casefold() in regions
    ]
    if not candidates:
        return []

    ranked = sorted(candidates, key=lambda record: (-_score(record, request), record["id"]))
    # Keep a trip geographically cohesive. Region filters are respected; without one,
    # later candidates from the leading region get a preference over distant regions.
    anchor_region = ranked[0]["region"]
    ranked.sort(key=lambda record: (
        -(_score(record, request) + (4 if record["region"] == anchor_region else 0)),
        record["id"],
    ))
    return ranked[:max(1, limit)]


def _recommendation(record: dict, language: str) -> DestinationRecommendation:
    heritage = record["cultural_historical_heritage"]
    nature = record["natural_heritage"]
    halal = record["halal_muslim_friendly"]
    if language == "fr":
        highlights = (heritage[:2] + nature[:2])[:4]
        halal_notes = f"{halal['food']} {halal['lodging']}"
        spiritual_notes = " ".join(record["spiritual_contemplative"][:2])
        tags = [record["category"], *record["best_seasons"][:1]]
    else:
        catalog = LOCALIZED[language]
        highlights = [catalog["highlights"][record["category"]], catalog["categories"][record["category"]]]
        halal_notes = catalog["halal"]
        spiritual_notes = catalog["spiritual"]
        tags = [catalog["categories"][record["category"]], _season_text(record, language)]
    geopark_project = None
    project = record.get("geopark_project")
    if project:
        if language == "fr":
            geopark_project = GeoparkProjectInfo(**project)
        else:
            catalog = LOCALIZED[language]
            geopark_project = GeoparkProjectInfo(
                name=project["name"],
                status=catalog["geopark_status"],
                scope=catalog["geopark_scope"],
                contemplative_experience=catalog["geopark_experience"],
                reference_url=project.get("reference_url"),
            )
    return DestinationRecommendation(
        name=record["name"], region=record["region"],
        lat=record["coordinates"]["lat"], lng=record["coordinates"]["lng"],
        highlights=highlights,
        heritage_tags=tags,
        halal_notes=halal_notes,
        spiritual_notes=spiritual_notes,
        best_season=_season_text(record, language),
        geopark_project=geopark_project,
        research_insights=_research_insights(record["id"], language),
        heritage_challenge=(HeritageChallenge(**LIXUS_CHALLENGES[language]) if record["id"] == "lixus" else None),
    )


def _activities(record: dict, day_index: int, flags: dict[str, bool], language: str) -> tuple[list[str], list[str], list[str]]:
    heritage = record["cultural_historical_heritage"]
    natural = record["natural_heritage"]
    contemplative = record["spiritual_contemplative"]
    project = record.get("geopark_project")
    if language == "fr" and project and flags["natural"] and flags["spiritual"]:
        morning = ["Parcours d'observation proposé: relief du Jbel Zerhoun et paysage de Volubilis; distinguer observations géologiques et interprétations."]
        afternoon = ["Relier les thèmes du projet Zerhoun–Oualili — Volubilis, sources de Moulay Idriss et géologie du Moyen Atlas — sans supposer qu'un circuit balisé existe déjà."]
        evening = ["Temps de contemplation facultatif: silence et réflexion personnelle, dans le respect des lieux de culte et des habitants."]
        halal_meal = "Repas : confirmer les options halal et les ingrédients auprès de l'établissement."
    elif language != "fr" and project and flags["natural"] and flags["spiritual"]:
        catalog = LOCALIZED[language]
        morning = [catalog["geopark_experience"]]
        afternoon = ["Explore the Zerhoun–Oualili project themes: Volubilis, Moulay Idriss springs and Middle Atlas geology; do not imply that an official marked route already exists." if language == "en" else "اكتشفوا محاور مشروع زرهون–وليلي: وليلي وينابيع مولاي إدريس وجيولوجيا الأطلس المتوسط، دون الإيحاء بوجود مسار رسمي محدد حالياً."]
        evening = [catalog["spiritual"]]
        halal_meal = catalog["halal_meal"]
    elif language == "fr":
        culture_text = heritage[min(day_index, len(heritage) - 1)] if heritage else f"Découverte de {record['name']}"
        nature_text = natural[min(day_index, len(natural) - 1)] if natural else f"Promenade autour de {record['name']}"
        morning, afternoon = [culture_text], [nature_text]
        evening = [contemplative[day_index % len(contemplative)]] if contemplative else ["Temps libre et dîner selon vos préférences"]
        halal_meal = "Repas : confirmer les options halal et les ingrédients auprès de l'établissement."
    else:
        catalog = LOCALIZED[language]
        morning = [catalog["morning"].format(name=record["name"])]
        afternoon = [catalog["afternoon"]]
        evening = [catalog["spiritual"] if flags["spiritual"] else catalog["evening"]]
        halal_meal = catalog["halal_meal"]
    if flags["halal_friendly"]:
        evening.append(halal_meal)
    if day_index == 0:
        activity_key = {
            "fes-medina": ("fes_craft", "fes_food"),
            "chefchaouen": ("chefchaouen",),
            "ifrane-middle-atlas": ("ifrane",),
            "lixus": ("lixus",),
            "agadir-anti-atlas": ("agadir",),
            "mgoun-geopark": ("mgoun",),
            "oujda": ("oujda",),
            "dakhla-lagoon": ("dakhla",),
        }.get(record["id"], ())
        for index, key in enumerate(activity_key):
            target = morning if index == 0 else afternoon
            target.append(RESEARCH_ACTIVITIES[language][key])
        if record["id"] == "fes-medina" and flags["halal_friendly"]:
            evening.append(RESEARCH_ACTIVITIES[language]["fes_prayer_pace"])
        if record["id"] in {"moulay-yacoub", "sidi-harazem"}:
            afternoon.append(RESEARCH_ACTIVITIES[language]["thermal_waters"])
    return morning, afternoon, evening


def _localized_connectivity(record: dict, origin: str | None, language: str) -> str:
    connectivity = record["connectivity"]
    airport = connectivity["airport"].split(",")[0].replace("Aéroport ", "")
    has_rail = not connectivity["oncf"].startswith("Pas de")
    if language == "en":
        rail = "ONCF rail access is listed" if has_rail else "No ONCF station is listed; plan a road transfer"
        note = f"{rail} for this area. Nearest airport reference: {airport}. Confirm current connections, road conditions, and weather."
        if origin:
            note = f"From {origin}, verify the connection and journey time. {note}"
        return note
    if language == "ar":
        rail = "تتوفر محطة على شبكة ONCF وفق البيانات" if has_rail else "لا توجد محطة ONCF في الوجهة وفق البيانات؛ يلزم النقل البري"
        note = f"{rail}. المطار المرجعي الأقرب: {airport}. تحققوا من وسائل الربط الحالية وحالة الطرق والطقس."
        if origin:
            note = f"من {origin}: تحققوا من وسيلة الربط ومدة الرحلة. {note}"
        return note
    note = connectivity["road"]
    if not has_rail:
        note = f"Accès routier nécessaire. {note}"
    if origin:
        note = f"Depuis {origin}: vérifiez la correspondance et le temps de trajet. {note}"
    return note


def _plan_records(records: list[dict], duration: int) -> list[dict]:
    # Allocate adjacent days to the recommended stay length of each selected area.
    itinerary_records: list[dict] = []
    for record in records:
        days = min(record["recommended_duration_days"], duration - len(itinerary_records))
        itinerary_records.extend([record] * max(days, 0))
        if len(itinerary_records) >= duration:
            break
    while len(itinerary_records) < duration:
        itinerary_records.append(records[len(itinerary_records) % len(records)])
    return itinerary_records


def build_trip_plan(request: TripRequest) -> TravelBotResponse:
    records = query_destinations(request, limit=8)
    if not records:
        records = query_destinations(TripRequest(budget_level=request.budget_level), limit=8)

    duration = request.duration_days
    itinerary_records = _plan_records(records, duration)
    flags = _interest_flags(request)
    itinerary = []
    seen_itinerary_destinations: set[str] = set()
    for number, record in enumerate(itinerary_records, start=1):
        day_index = 0 if record["id"] not in seen_itinerary_destinations else number - 1
        seen_itinerary_destinations.add(record["id"])
        morning, afternoon, evening = _activities(record, day_index, flags, request.language)
        note = _localized_connectivity(record, request.origin, request.language)
        itinerary.append(ItineraryDay(
            day_number=number, city_or_area=record["name"],
            lat=record["coordinates"]["lat"], lng=record["coordinates"]["lng"],
            title=(f"Découverte de {record['name']}" if request.language == "fr" else LOCALIZED[request.language]["day_title"].format(name=record["name"])), morning=morning, afternoon=afternoon,
            evening=evening, logistics_note=note,
        ))

    level = request.budget_level
    budget_key = BUDGET_DATA_KEYS[level]
    daily_cost = round(sum(record["estimated_daily_budget_mad"][budget_key] for record in records[:min(len(records), duration)]) / min(len(records), duration))
    group_total = daily_cost * duration * request.travelers_count
    breakdown = BudgetBreakdown(
        accommodation=round(group_total * 0.40),
        transport=round(group_total * 0.20),
        food=round(group_total * 0.25),
        activities=group_total - round(group_total * 0.40) - round(group_total * 0.20) - round(group_total * 0.25),
    )
    destination_recommendations = [_recommendation(record, request.language) for record in records[:min(5, max(3, duration))]]

    summaries = {
        "fr": f"Itinéraire indicatif de {duration} jours pour {request.travelers_count} voyageur(s), centré sur {records[0]['region']}. Les suggestions s'appuient sur la base territoriale TravelBot Maroc; confirmez accès, météo et disponibilités.",
        "en": LOCALIZED["en"]["summary"].format(duration=duration, travelers=request.travelers_count, region=records[0]["region"]),
        "ar": LOCALIZED["ar"]["summary"].format(duration=duration, travelers=request.travelers_count, region=records[0]["region"]),
    }
    if any(record.get("geopark_project") for record in records) and flags["natural"] and flags["spiritual"]:
        summaries["fr"] += " Une étape met en avant le projet de géoparc Zerhoun–Oualili comme parcours d'observation et de contemplation proposé, sans le présenter comme un label acquis."
        summaries["en"] += " One stop presents the Zerhoun–Oualili geopark project as a suggested observation and contemplation experience, not as an awarded designation."
        summaries["ar"] += " تتضمن الرحلة محطة تقترح مشروع زرهون–وليلي كتجربة للملاحظة والتأمل، دون تقديمه كاعتماد رسمي حاصل."
    if request.language == "fr":
        assumptions = [
            f"Ordre de grandeur en MAD pour {request.travelers_count} personne(s) et {duration} jours, basé sur le niveau {level}.",
            "Les coûts quotidiens de la base sont indicatifs par personne; les tarifs réels varient selon saison, réservation, choix et transport.",
            "Ventilation indicative: hébergement 40 %, transport 20 %, repas 25 %, visites/activités 15 %.",
            "Vols, achats personnels et dépenses exceptionnelles exclus.",
        ]
    else:
        assumptions = [item.format(travelers=request.travelers_count, duration=duration, level=LOCALIZED[request.language]["levels"][level]) for item in LOCALIZED[request.language]["assumptions"]]
    for record in records:
        budget_note = record.get("budget_estimation_note", {}).get(request.language)
        if budget_note and budget_note not in assumptions:
            assumptions.append(budget_note)
    return TravelBotResponse(
        summary=summaries[request.language], destinations=destination_recommendations,
        budget=BudgetEstimate(
            total_estimated_mad=group_total,
            daily_average_mad=round(group_total / duration),
            breakdown=breakdown,
            assumptions=assumptions,
        ),
        itinerary=itinerary,
        next_steps=["Précisez les dates, contraintes de mobilité et préférences d'hébergement pour affiner le parcours."] if request.language == "fr" else [LOCALIZED[request.language]["next"]],
    )


def knowledge_context(request: TripRequest) -> str:
    records = [dict(record) for record in query_destinations(request, limit=8)]
    for record in records:
        record["research_insights"] = [
            insight.model_dump() for insight in _research_insights(record["id"], request.language)
        ]
        if record["id"] == "lixus":
            record["heritage_challenge"] = LIXUS_CHALLENGES[request.language]
    return json.dumps(records, ensure_ascii=False, indent=2)
