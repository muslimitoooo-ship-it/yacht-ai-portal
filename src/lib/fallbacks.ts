import { clientConfig, type CharterAddon, type FleetVessel } from "@/config/clientConfig";
import { formatMoney, formatPriceRange } from "@/lib/pricing";
import type {
  AIQualification,
  GeneratedItinerary,
  LeadScore,
  OccasionType,
  PriceEstimate,
  TimeSlotType,
} from "@/types/charter";

export type SupportedLanguage = "English" | "Arabic" | "French" | "Russian";

export function detectLanguage(text: string): SupportedLanguage {
  const normalized = text.trim();
  if (!normalized) return "English";

  if (/[\u0600-\u06FF]/.test(normalized)) {
    return "Arabic";
  }

  if (/[\u0400-\u04FF]/.test(normalized)) {
    return "Russian";
  }

  const lower = normalized.toLowerCase();
  const frenchMarkers = [
    "bonjour",
    "bonsoir",
    "merci",
    "s'il vous",
    "anniversaire",
    "demande en mariage",
    "bateau",
    "combien",
    "coucher de soleil",
    "événement",
    "entreprise",
    "famille",
    "prix",
    "réserver",
    "je voudrais",
    "nous sommes",
    "soirée",
    "équipement",
    "boissons",
    "tenue",
  ];
  if (
    /[éèêëàâùûçôîïœ]/i.test(normalized) ||
    frenchMarkers.some((marker) => lower.includes(marker))
  ) {
    return "French";
  }

  return "English";
}

function getSlotTimes(timeSlot: TimeSlotType, durationHours: number): [string, string, string, string] {
  const startHour = timeSlot === "Morning" ? 9 : timeSlot === "Sunset" ? 16 : 20;
  const fmt = (h: number, mins = 0) => {
    const wrapped = ((h % 24) + 24) % 24;
    return `${String(wrapped).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
  };

  const mid1 = startHour + Math.max(1, Math.floor(durationHours * 0.35));
  const mid2 = startHour + Math.max(1, Math.floor(durationHours * 0.7));
  const end = startHour + durationHours;

  return [fmt(startHour, 0), fmt(mid1, 15), fmt(mid2, 30), fmt(end, 0)];
}

export function scoreLeadDeterministically(params: {
  vessel: FleetVessel;
  durationHours: number;
  guests: number;
  addons: CharterAddon[];
  estimate: PriceEstimate;
  occasion: OccasionType;
  date: string;
  specialRequests?: string;
}): { score: LeadScore; reasoning: string } {
  let points = 0;
  const reasons: string[] = [];

  if (params.vessel.tier === "Superyacht") {
    points += 35;
    reasons.push("Superyacht vessel selection");
  } else if (params.vessel.tier === "VIP") {
    points += 22;
    reasons.push("VIP tier vessel selection");
  } else {
    points += 10;
  }

  if (params.estimate.exactTotal >= 15000) {
    points += 35;
    reasons.push(`high estimated charter value (${formatMoney(params.estimate.exactTotal)})`);
  } else if (params.estimate.exactTotal >= 7500) {
    points += 20;
    reasons.push(`strong mid-to-upper charter value (${formatMoney(params.estimate.exactTotal)})`);
  } else {
    points += 5;
  }

  if (params.addons.length >= 2) {
    points += 20;
    reasons.push(`${params.addons.length} bespoke high-margin add-ons selected`);
  } else if (params.addons.length === 1) {
    points += 10;
    reasons.push("bespoke experience add-on included");
  }

  if (params.durationHours >= 4) {
    points += 10;
    reasons.push(`${params.durationHours}-hour extended charter`);
  }

  if (params.occasion === "Corporate Event" || params.occasion === "Proposal / Romantic") {
    points += 10;
    reasons.push(`high-intent ${params.occasion.toLowerCase()} booking`);
  }

  const charterDate = new Date(params.date);
  const daysUntil = Math.ceil((charterDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (!Number.isNaN(daysUntil) && daysUntil >= 0 && daysUntil <= 14) {
    points += 15;
    reasons.push(`imminent departure window (${daysUntil} days)`);
  }

  const reqLower = (params.specialRequests || "").toLowerCase();
  if (/discount|cheap|cheapest|just looking|maybe|next year|budget/i.test(reqLower)) {
    points -= 30;
    reasons.push("price-sensitive or early browsing signals");
  } else if (/vip|urgent|surprise|executive|partners|confirm|deposit|tomorrow|weekend/i.test(reqLower)) {
    points += 15;
    reasons.push("explicit booking urgency & personalization details");
  }

  const score: LeadScore = points >= 65 ? "HOT" : points >= 35 ? "WARM" : "COLD";
  const reasoning =
    reasons.length > 0
      ? `Scored ${score} based on ${reasons.slice(0, 3).join(", ")}.`
      : `Scored ${score} based on charter profile and vessel tier.`;

  return { score, reasoning };
}

export function buildFallbackQuoteOutput(params: {
  quoteId: string;
  fullName: string;
  occasion: OccasionType;
  guests: number;
  date: string;
  timeSlot: TimeSlotType;
  durationHours: number;
  vessel: FleetVessel;
  addons: CharterAddon[];
  estimate: PriceEstimate;
  specialRequests?: string;
}): { itinerary: GeneratedItinerary; qualification: AIQualification } {
  const language = detectLanguage(
    `${params.specialRequests || ""} ${params.fullName || ""}`
  );
  const [t1, t2, t3, t4] = getSlotTimes(params.timeSlot, params.durationHours);
  const addonSummary =
    params.addons.length > 0
      ? params.addons.map((a) => a.shortLabel).join(", ")
      : "Signature Hospitality Crew & Amenities";

  const { score, reasoning } = scoreLeadDeterministically({
    vessel: params.vessel,
    durationHours: params.durationHours,
    guests: params.guests,
    addons: params.addons,
    estimate: params.estimate,
    occasion: params.occasion,
    date: params.date,
    specialRequests: params.specialRequests,
  });

  const priceRange = formatPriceRange(params.estimate);

  let itinerary: GeneratedItinerary;
  let suggestedWhatsAppReply: string;

  if (language === "Arabic") {
    itinerary = {
      title: `رحلة يخت خاصة على متن ${params.vessel.name}`,
      subtitle: `تجربة بحرية فاخرة لمدة ${params.durationHours} ساعات لـ ${params.guests} ضيوف — ${clientConfig.location}`,
      language: "Arabic",
      highlights: [
        {
          time: t1,
          title: "استقبال كبار الشخصيات في المرسى",
          description: `ترحيب خاص من طاقم ${clientConfig.companyName} مع مشروبات باردة فاخرة وتجهيز كامل لليخت قبل الإبحار.`,
        },
        {
          time: t2,
          title: "إبحار ساحلي بانورامي نحو المعالم الأيقونية",
          description: `جولة هادئة بمحاذاة أفق المدينة ونخلة جميرا مع الاستمتاع بـ ${addonSummary}.`,
        },
        {
          time: t3,
          title: "لحظة الاحتفال الخاصة والرسو الفاخر",
          description: `وقفة مثالية للاحتفال بمناسبة (${params.occasion}) أمام الإطلالات الخلابة مع خدمة ضيافة متكاملة.`,
        },
        {
          time: t4,
          title: "العودة الهادئة إلى المرسى",
          description: `إبحار ختامي أنيق تحت الأضواء الساحلية والعودة السلسة إلى ${clientConfig.location}.`,
        },
      ],
      conciergeNote:
        "تم إعداد هذا البرنامج خصيصاً لطلبك. تواصل معنا عبر واتساب لتأكيد توفر اليخت فوراً وتثبيت الموعد.",
    };

    suggestedWhatsAppReply = `مرحباً ${params.fullName}، معك مستشار الحجوزات الخاص من ${clientConfig.companyName}. يسعدنا تجهيز عرضك رقم ${params.quoteId} على يخت ${params.vessel.name} بتاريخ ${params.date} لعدد ${params.guests} ضيوف (${priceRange}). اليخت متاح مبدئياً لهذا التوقيت—هل تود أن نثبت لك الحجز الأولي الآن؟`;
  } else if (language === "French") {
    itinerary = {
      title: `Croisière Privée à Bord du ${params.vessel.name}`,
      subtitle: `Expérience sur-mesure de ${params.durationHours}h pour ${params.guests} invités — ${clientConfig.location}`,
      language: "French",
      highlights: [
        {
          time: t1,
          title: "Accueil VIP & Embarquement Privatif",
          description: `Réception personnalisée par l'équipage de ${clientConfig.companyName} avec rafraîchissements glacés et découverte du pont panoramique.`,
        },
        {
          time: t2,
          title: "Navigation Panoramique & Services Sur-Mesure",
          description: `Cap vers les plus beaux panoramas côtiers tout en profitant de vos prestations sélectionnées : ${addonSummary}.`,
        },
        {
          time: t3,
          title: "Mouillage Privilégié & Moment d'Exception",
          description: `Pause dans des eaux calmes dédiée à votre ${params.occasion}, sublimée par un service cinq étoiles à bord.`,
        },
        {
          time: t4,
          title: "Retour Élégant vers la Marina",
          description: `Dernier verre face à la skyline illuminée avant un accostage fluide à ${clientConfig.location}.`,
        },
      ],
      conciergeNote:
        "Votre itinéraire exclusif est prêt. Confirmez la disponibilité prioritaire sur WhatsApp pour bloquer votre créneau.",
    };

    suggestedWhatsAppReply = `Bonjour ${params.fullName}, ici le Directeur Conciergerie de ${clientConfig.companyName}. Nous avons bien reçu votre devis ${params.quoteId} à bord du ${params.vessel.name} pour ${params.guests} invités le ${params.date} (${priceRange}). Souhaitez-vous que je place une option prioritaire sur ce créneau dès maintenant ?`;
  } else if (language === "Russian") {
    itinerary = {
      title: `Приватный круиз на яхте ${params.vessel.name}`,
      subtitle: `Индивидуальный чартер на ${params.durationHours} ч. для ${params.guests} гостей — ${clientConfig.location}`,
      language: "Russian",
      highlights: [
        {
          time: t1,
          title: "VIP-встреча и посадка в марине",
          description: `Персональное приветствие экипажа ${clientConfig.companyName}, охлаждённые напитки и выход в море из ${clientConfig.location}.`,
        },
        {
          time: t2,
          title: "Панорамный маршрут вдоль побережья",
          description: `Живописный круиз с видами на главные достопримечательности и выбранными опциями: ${addonSummary}.`,
        },
        {
          time: t3,
          title: "Кульминация вечера и стоянка в бухте",
          description: `Идеальная локация для вашего события (${params.occasion}) в окружении безупречного сервиса на борту.`,
        },
        {
          time: t4,
          title: "Возвращение в марину под огнями города",
          description: `Атмосферный финальный отрезок маршрута и комфортная швартовка у частного причала.`,
        },
      ],
      conciergeNote:
        "Ваш персональный маршрут готов. Нажмите кнопку WhatsApp, чтобы мгновенно проверить наличие яхты и закрепить дату.",
    };

    suggestedWhatsAppReply = `Здравствуйте, ${params.fullName}! С вами VIP-консьерж ${clientConfig.companyName}. Мы получили ваш запрос ${params.quoteId} на яхту ${params.vessel.name} (${params.date}, ${params.guests} гостей, ${priceRange}). Яхта предварительно свободна на выбранный слот — закрепить для вас приоритетную бронь?`;
  } else {
    const requestTouch = params.specialRequests?.trim()
      ? ` Tailored specifically around your request: "${params.specialRequests.trim()}".`
      : "";

    itinerary = {
      title: `Bespoke ${params.occasion} Aboard ${params.vessel.name}`,
      subtitle: `${params.durationHours}-Hour Private ${params.timeSlot} Charter for ${params.guests} Guests • ${clientConfig.location}`,
      language: "English",
      highlights: [
        {
          time: t1,
          title: "Private Berth VIP Welcome",
          description: `Seamless embarkation at ${clientConfig.location} with chilled refreshments, dedicated captain briefing, and immediate deck service.`,
        },
        {
          time: t2,
          title: "Iconic Coastal Cruise & Curated Experiences",
          description: `Glide past signature skyline landmarks while enjoying ${addonSummary} aboard your ${params.vessel.lengthFt}ft ${params.vessel.tier.toLowerCase()} vessel.${requestTouch}`,
        },
        {
          time: t3,
          title: "Signature Anchor Moment",
          description: `Drop anchor in calm turquoise waters for your centerpiece ${params.occasion.toLowerCase()} celebration, sunset photography, and five-star hospitality.`,
        },
        {
          time: t4,
          title: "Illuminated Return to Marina",
          description: `Unwind on the upper lounge with panoramic waterfront skyline views before smooth priority docking.`,
        },
      ],
      conciergeNote:
        "Your bespoke itinerary and deterministic estimate are locked under this Quote ID. Tap below to confirm live berth availability with our Concierge Desk.",
    };

    suggestedWhatsAppReply = `Hello ${params.fullName}, this is the Private Charter Desk at ${clientConfig.companyName}. Thank you for your inquiry (${params.quoteId}) for ${params.vessel.name} on ${params.date} (${params.guests} guests, ${params.durationHours} hrs, est. ${priceRange}). ${
      params.specialRequests?.trim()
        ? `We noted your special request and our crew would love to coordinate every detail. `
        : ""
    }Would you like me to hold this slot for the next 2 hours while we confirm your final preferences?`;
  }

  const qualification: AIQualification = {
    score,
    estimatedValue: params.estimate.exactTotal,
    aiSummary: `${params.guests}-guest ${params.occasion} on ${params.vessel.name} (${params.durationHours}h ${params.timeSlot}) valued at ${formatMoney(
      params.estimate.exactTotal
    )}${params.addons.length > 0 ? ` with ${params.addons.length} add-on(s)` : ""}.`,
    reasoning,
    suggestedWhatsAppReply,
  };

  return { itinerary, qualification };
}

export function generateFallbackChatReply(userMessage: string): string {
  const language = detectLanguage(userMessage);
  const lower = userMessage.toLowerCase();

  const fleetSummary = clientConfig.fleet
    .map(
      (v) =>
        `• ${v.name} (${v.tier}) — up to ${v.capacity} guests, from ${formatMoney(
          v.hourlyRate
        )}/hr (min ${v.minHours}h)`
    )
    .join("\n");

  const addonsSummary = clientConfig.addons
    .map((a) => `• ${a.name}: ${formatMoney(a.price)}`)
    .join("\n");

  if (language === "Arabic") {
    return `أهلاً بك في ${clientConfig.companyName} في ${clientConfig.location}. ✨\n\nإليك أبرز المعلومات:\n• نقطة الانطلاق: ${clientConfig.marinaAddress}\n• يشمل الحجز: قبطان وطاقم ضيافة محترف، مياه ومشروبات باردة، ثلج، مناشف فاخرة، ونظام صوتي.\n• سعة اليخوت: من 14 حتى 60 ضيفاً.\n\nللحصول على تسعيرة فورية وبرنامج رحلة مخصص خلال 30 ثانية، يمكنك استخدام حاسبة الحجز الفوري في الصفحة أو التواصل معنا مباشرة عبر واتساب!`;
  }

  if (language === "French") {
    return `Bienvenue chez ${clientConfig.companyName} à ${clientConfig.location}. ✨\n\n• Embarquement : ${clientConfig.marinaAddress}\n• Inclus à bord : Capitaine et équipage dédié, boissons fraîches, serviettes de luxe, Wi-Fi et système audio.\n• Notre flotte accueille de 2 à 60 invités (à partir de ${formatMoney(
      clientConfig.fleet[0]?.hourlyRate ?? 1450
    )}/h).\n\nPour obtenir votre estimation instantanée et un itinéraire sur-mesure en 30 secondes, complétez simplement le configurateur de devis juste au-dessus !`;
  }

  if (language === "Russian") {
    return `Добро пожаловать в ${clientConfig.companyName} (${clientConfig.location}). ✨\n\n• Отправление: ${clientConfig.marinaAddress}\n• Включено в чартер: лицензированный капитан и экипаж, охлаждённые напитки, полотенца, аудиосистема и топливо по стандартному маршруту.\n• Вместимость флота: от 2 до 60 гостей (от ${formatMoney(
      clientConfig.fleet[0]?.hourlyRate ?? 1450
    )}/час).\n\nЗаполните калькулятор чартера на странице — за 30 секунд вы получите точный расчёт и персональный маршрут!`;
  }

  // English targeted FAQ answers
  if (/where|depart|location|marina|address|berth|parking/i.test(lower)) {
    return `All charters depart from **${clientConfig.marinaAddress}** (${clientConfig.location}). Complimentary valet guidance is sent upon confirmation, and we also offer a Chauffeured Maybach Marina Transfer add-on. Ready to check pricing for your preferred date? Use the 30-second Quote Builder above!`;
  }

  if (/includ|amenit|towel|fuel|captain|crew|water|wifi/i.test(lower)) {
    return `Every charter with ${clientConfig.companyName} includes:\n${clientConfig.includedAmenities
      .map((item) => `• ${item}`)
      .join("\n")}\n\nYou can also elevate your voyage with Live DJ, Private Chef & BBQ, Jet Skis, or 4K Drone filming in Step 3 of the Quote Builder.`;
  }

  if (/dress|wear|shoe|heel|cloth/i.test(lower)) {
    return `**Dress Code:** ${clientConfig.dressCode}\n\nWe provide plush bath towels on board if you plan to swim. Want to preview your tailored charter quote? Select your guest count and occasion in the builder!`;
  }

  if (/food|drink|alcohol|byob|cater|chef|bbq|halal/i.test(lower)) {
    return `**Food & Beverage Policy:** ${clientConfig.foodAndDrinkPolicy}\n\nOur Private Chef & Live Seafood BBQ add-on (${formatMoney(
      clientConfig.addons.find((a) => a.id === "private-chef-bbq")?.price ?? 2900
    )}) can also be customized for 100% halal, vegan, or gourmet seafood menus. Try adding it in Step 3 of the Quote Builder for an instant estimate!`;
  }

  if (/price|cost|rate|fleet|yacht|capacity|guest|how much|big/i.test(lower)) {
    return `Here is our curated fleet at ${clientConfig.companyName}:\n${fleetSummary}\n\nUse the interactive 4-Step Quote Builder on this page to calculate your exact charter estimate and unlock a bespoke itinerary in 30 seconds.`;
  }

  if (/addon|extra|dj|jet ski|decor|photo|drone|transfer/i.test(lower)) {
    return `Our most requested bespoke enhancements:\n${addonsSummary}\n\nYou can toggle any combination of these in Step 3 of the Quote Builder to see your live total immediately.`;
  }

  if (/cancel|weather|refund|reschedul/i.test(lower)) {
    return `**Cancellation & Weather Policy:** ${clientConfig.cancellationPolicy}\n\nWould you like me to help you pick the ideal yacht for your guest count, or would you like to generate your instant quote now?`;
  }

  return `Welcome to **${clientConfig.companyName}** (${clientConfig.location}). I can instantly answer questions about our fleet (2–60 guests), departure berth, inclusions, food & drink policy, dress code, or VIP add-ons.\n\nFor an exact price range and custom itinerary in 30 seconds, simply select your occasion and guest count in the Instant Quote Builder!`;
}
