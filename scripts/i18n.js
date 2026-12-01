/**
 * Multilingual dictionaries and DOM translation engine for Carver Pathways Evaluations.
 * Supports: English (en), Français (fr), Kreyòl Ayisyen (ht), Español (es).
 */

export const SUPPORTED_LANGUAGES = Object.freeze([
  { code: "en", short: "EN", name: "English", nativeName: "English" },
  { code: "fr", short: "FR", name: "French", nativeName: "Français" },
  { code: "ht", short: "HT", name: "Haitian Creole", nativeName: "Kreyòl Ayisyen" },
  { code: "es", short: "ES", name: "Spanish", nativeName: "Español" },
]);

export const I18N_DICTIONARIES = {
  en: {
    meta: {
      title: "Carver Pathways Evaluations | Immigration Psychological Evaluations (Fairfield, CT & Virtual)",
      description:
        "Trauma-informed, clinically rigorous psychological evaluations for Extreme Hardship, Asylum, VAWA, U-Visa, and T-Visa immigration cases in Fairfield, CT and virtually.",
    },
    a11y: {
      skipToMain: "Skip to main content",
      openMenu: "Open navigation menu",
      closeMenu: "Close navigation menu",
      selectLanguage: "Select language",
      closeModal: "Close privacy policy",
    },
    brand: {
      name: "Carver Pathways",
      sub: "EVALUATIONS",
    },
    nav: {
      process: "Process",
      evaluations: "Evaluations",
      forAttorneys: "For Attorneys",
      ourTeam: "Our Team",
      faq: "FAQ",
      cta: "Free Consultation",
    },
    hero: {
      eyebrow: "FAIRFIELD, CT · IN-PERSON & VIRTUAL APPOINTMENTS",
      titleStart: "Compassionate psychological evaluations,",
      titleAccent: "built for immigration court.",
      subtitle:
        "Trauma-informed, clinically rigorous immigration evaluations for VAWA, Extreme Hardship, Asylum, U-Visa, and T-Visa cases—in a safe, non-judgmental space.",
      ctaPrimary: "Schedule Free Consultation",
      ctaSecondary: "Attorney Referral",
      trust1: "Free 15-min phone consultation",
      trust2: "Expedited evaluations available",
      trust3: "100% confidential & trauma-informed",
      portraitName: "Micki Carver, LCSW",
      portraitRole: "Founder & Lead Clinical Evaluator",
      floatingBadge: "Virtual & In-Person · English, French & Haitian Creole",
    },
    trustStrip: {
      p1Title: "Licensed Clinicians",
      p1Sub: "LCSW · LMSW · LPC-A",
      p2Title: "TF-CBT & Trauma Certified",
      p2Sub: "Evidence-based trauma care",
      p3Title: "Court-Ready Clinical Reports",
      p3Sub: "Structured for immigration attorneys",
      p4Title: "In-Person & Telehealth",
      p4Sub: "Fairfield, CT & virtual sessions",
      p5Title: "Multilingual Team",
      p5Sub: "English · French · Haitian Creole (Spanish via interpreter)",
    },
    why: {
      eyebrow: "WHY IT MATTERS",
      titleStart: "Immigration cases are human stories.",
      titleAccent: "We help the court hear yours.",
      body: "The legal process often leaves little room to fully explain what a person or family has endured. A thorough psychological evaluation bridges that gap—providing adjudicating officers and immigration judges with a clear, clinically grounded account of your history and its impact.",
      card1Title: "A Safe, Non-Judgmental Space",
      card1Body:
        "Evaluators trained in Trauma-Focused CBT who guide difficult conversations with dignity, cultural humility, and steady care.",
      card2Title: "Clinically Grounded Documentation",
      card2Body:
        "Comprehensive assessments covering personal, family, medical, work, and mental health history using validated clinical methods.",
      card3Title: "Direct Coordination With Your Attorney",
      card3Body:
        "Written reports structured clearly to support your legal team's filing strategy and evidentiary requirements before immigration court.",
    },
    process: {
      eyebrow: "HOW IT WORKS",
      titleStart: "A calm, clear three-step path",
      titleAccent: "from intake to final report.",
      subtitle:
        "Knowing what to expect eases anxiety. Here is how we guide you and your legal team from your very first phone call to report delivery.",
      s1Num: "01 · STEP ONE",
      s1Title: "Free Phone Consultation",
      s1Body:
        "Speak with our team at no cost to understand your case, confirm your session format, review fees and payment plans, and check if an expedited timeline is needed.",
      s2Num: "02 · STEP TWO",
      s2Title: "Clinical Evaluation Session",
      s2Body:
        "Meet privately with your licensed evaluator—in person in Fairfield, CT or virtually—for around 3 hours total, completed in one session or split into 2 sessions of 1 hour and 30 minutes each.",
      s3Num: "03 · STEP THREE",
      s3Title: "Comprehensive Written Report",
      s3Body:
        "We synthesize our clinical findings into a thorough, court-ready evaluation delivered directly to you and your immigration attorney.",
      calloutText:
        "Need an expedited report for an upcoming court deadline? Mention your timeline during your free consultation.",
      calloutBtn: "Check Timeline Availability",
    },
    evaluations: {
      eyebrow: "TYPES OF IMMIGRATION EVALUATIONS",
      titleStart: "Focused clinical evaluations",
      titleAccent: "for five immigration pathways.",
      subtitle:
        "Select a category to see what the clinical assessment documents and how it supports your petition.",
      tabLabel: "Evaluation Categories",
      whatItCovers: "Who completes the evaluation & clinical focus",
      ctaPrefix: "Not sure which evaluation applies to your case?",
      ctaLink: "Book a free consultation →",
      items: {
        "extreme-hardship": {
          title: "Extreme & Exceptional Hardship",
          tag: "Waivers · Qualifying Relatives",
          desc: "Explains the significant physical, mental, or emotional harm a U.S. citizen or lawful permanent resident relative would face if separated from their loved one or forced to relocate.",
          note: "Completed with the qualifying U.S. citizen or lawful permanent resident relative in the United States (I-601, I-601A, or Cancellation of Removal waivers).",
        },
        asylum: {
          title: "Asylum",
          tag: "Persecution & Fear of Return",
          desc: "Documents the lasting psychological impact of oppression, deprivation, or persecution based on race, religion, nationality, political opinion, or membership in a particular social group—supporting a well-founded fear of return.",
          note: "Assesses trauma-related symptoms such as PTSD, anxiety, and depression linked to past persecution and fear of future harm.",
        },
        vawa: {
          title: "VAWA",
          tag: "Violence Against Women Act",
          desc: "Provides a safe, trauma-informed evaluation for survivors of mental, emotional, or physical abuse by a U.S. citizen or resident spouse or family member who are petitioning for independent legal status.",
          note: "Conducted at your pace with trauma-informed pacing, honoring confidentiality and emotional safety throughout.",
        },
        "u-visa": {
          title: "U-Visa",
          tag: "Crime Survivors",
          desc: "Assesses the substantial physical or psychological trauma suffered by victims of qualifying crimes committed within the United States to support their U-Visa petition.",
          note: "Documents clinical symptom severity, functional impact on daily life, and ongoing recovery needs.",
        },
        "t-visa": {
          title: "T-Visa",
          tag: "Trafficking Survivors",
          desc: "Documents the severe psychological trauma experienced by survivors of human trafficking who were forced, coerced, or deceived into labor or exploitation in the United States.",
          note: "Prepared with heightened sensitivity to coercion, safety concerns, and long-term psychological impact.",
        },
      },
    },
    attorneys: {
      eyebrow: "FOR IMMIGRATION ATTORNEYS",
      titleStart: "Court-ready evaluations",
      titleAccent: "your legal team can rely on.",
      subtitle:
        "We partner directly with immigration law firms across Connecticut to deliver thorough, defensible clinical evaluations—in person in Fairfield or via telehealth—on schedule.",
      check1: "Thorough clinical assessments authored by licensed clinicians (LCSW, LMSW, LPC-A).",
      check2: "Trauma-informed, approximately 3-hour interviews (completed in one session or split into 2 sessions of 1 hour and 30 minutes each) that protect client well-being while capturing essential clinical detail.",
      check3: "Expedited turnaround available for urgent hearings and filing deadlines.",
      check4: "Seamless communication directly with your firm from intake to final report delivery.",
      directTitle: "Prefer direct firm-to-clinician outreach?",
      emailBtn: "Refer a Client via Email",
      phoneLabel: "Or call directly: (475) 277-2906",
      cardTitle: "What Attorneys Receive",
      cardSub:
        "Structured clinical deliverables built around your legal filing strategy and hearing calendar.",
      deliverables: {
        reportTitle: "Comprehensive Court-Ready Report Structure",
        reportDesc:
          "Organized psychosocial history, trauma-informed clinical observations, validated assessment findings, and clear clinical conclusions tailored for VAWA, Hardship, Asylum, U-Visa, or T-Visa filings.",
        coordTitle: "Direct Law Firm Coordination",
        coordDesc:
          "Seamless communication with our clinicians from intake confirmation through report delivery—supporting English, French, and Haitian Creole assessments or coordinated interpreters.",
        turnaroundTitle: "Standard & Expedited Turnaround Options",
        turnaroundDesc:
          "Predictable timelines for routine petitions plus prioritized scheduling and expedited report preparation for urgent USCIS or immigration court deadlines, with payment plans available for clients.",
      },
      jumpReferralBtn: "Submit an Attorney Referral",
    },
    team: {
      eyebrow: "MEET OUR EVALUATORS",
      titleStart: "Clinical rigor grounded in",
      titleAccent: "warmth and cultural humility.",
      subtitle:
        "Our practice combines specialized trauma training with lived multilingual and multicultural understanding.",
      mickiName: "Micki Carver, LCSW",
      mickiRole: "Founder & Lead Clinical Evaluator",
      mickiQuote:
        "“Every person walking through an immigration case deserves to have their story documented with clinical precision, dignity, and genuine human care.”",
      mickiBio:
        "Micki leads Carver Pathways Evaluations with extensive clinical experience in trauma assessment, family systems, and court-focused psychological evaluations—partnering closely with immigration attorneys and clients in Fairfield and virtually.",
      mickiEdu1: "MSW, Fordham University",
      mickiEdu2: "BA, Ohio Wesleyan University",
      mickiPill1: "Immigration Evaluations",
      mickiPill2: "TF-CBT",
      mickiPill3: "BPD Assessment & Treatment",
      mickiPill4: "Diversionary Probation Evaluations",
      leylaName: "Leyla Morency, LPC-A",
      leylaBadge: "English · Français · Kreyòl Ayisyen",
      leylaBio:
        "Master's in Counseling and Criminal Justice. As an immigrant from Haiti herself, Leyla brings deep cultural humility and an empathetic lens to every evaluation.",
      nikeyaName: "Nikeya Carter, LMSW",
      nikeyaBadge: "TF-CBT · Maternal & Perinatal Focus",
      nikeyaBio:
        "Experience across private practice and co-occurring disorders centers. Specializes in Trauma-Focused Cognitive Behavioral Therapy with dedicated focus on pregnancy and motherhood.",
    },
    faq: {
      eyebrow: "FREQUENTLY ASKED QUESTIONS",
      titleStart: "Clear answers before",
      titleAccent: "your first step.",
      subtitle:
        "Everything we share during your consultation is confidential and free of pressure.",
      supportTitle: "Still have a question?",
      supportBody:
        "Call us for a free 15-minute phone consultation or send an inquiry online.",
      supportBtn: "Request Free Consultation",
      items: [
        {
          q: "How do I get started and what happens during the free phone consultation?",
          a: "Reach out by phone at (475) 277-2906 or submit the short consultation form below. During your free 15-minute phone call, we listen to your goals, help decide between one 3-hour session or 2 sessions of 1 hour and 30 minutes each, review fees, payment plans, and scheduling options, and confirm whether you need an expedited timeline.",
        },
        {
          q: "Can I complete my psychological evaluation virtually?",
          a: "Yes. You may meet with your evaluator either in person at our Fairfield, Connecticut office or virtually via secure telehealth from the comfort and privacy of your home in Connecticut.",
        },
        {
          q: "How long does the evaluation take, and do you offer expedited reports?",
          a: "Psychological evaluations take around 3 hours in total and can be completed in one session or split into 2 sessions of 1 hour and 30 minutes each, followed by comprehensive report drafting. If you or your attorney have an upcoming hearing or filing deadline, please let us know—we offer expedited turnaround options.",
        },
        {
          q: "Do I need an immigration attorney before contacting Carver Pathways?",
          a: "If you already have an attorney, we coordinate directly with your legal team from intake through final report delivery. If you are still seeking legal counsel or exploring your options, you are still welcome to call us for a free consultation.",
        },
        {
          q: "Is everything I share during the evaluation confidential?",
          a: "Yes. Your privacy is fundamental to our trauma-informed practice. Clinical sessions are strictly confidential, and written reports are shared only with you and the immigration attorney you authorize.",
        },
        {
          q: "What languages does your team offer?",
          a: "Our clinical team conducts evaluations directly in English, French, and Haitian Creole. For Spanish and other languages, we gladly coordinate qualified medical/legal interpretation so you can speak in the language where you feel safest.",
        },
        {
          q: "Do you offer payment plans for psychological evaluations?",
          a: "Yes. We understand that immigration evaluations often come alongside legal and family expenses, so we offer payment plans to help make the process more manageable. During your free 15-minute phone consultation, we clearly walk through fees and available payment plan options before you schedule.",
        },
      ],
    },
    contact: {
      eyebrow: "FREE CONSULTATION & REFERRALS",
      titleStart: "Take the first step",
      titleAccent: "in a safe space.",
      body: "Whether you are seeking an evaluation for yourself or referring a client from your law firm, our team responds promptly—typically within one business day.",
      phoneLabel: "Phone (Click to Call)",
      emailLabel: "Email",
      locationLabel: "Location",
      locationValue: "Riverview Plaza, 501 Kings Hwy E, Fairfield, CT 06825 (In-Person & Virtual)",
      cue1: "Free 15-minute phone consultation before any commitment",
      cue2: "Direct in-person & telehealth availability",
      cue3: "Spanish & additional languages supported via interpreter",
      cue4: "Payment plans available for psychological evaluations",
      toggleClient: "I am seeking an evaluation",
      toggleAttorney: "I am an immigration attorney",
    },
    location: {
      navLabel: "Office Location",
      mapAriaLabel:
        "Google Map showing Carver Pathways Evaluations at Riverview Plaza, 501 Kings Hwy E, Fairfield, CT 06825, USA",
      eyebrow: "OFFICE LOCATION",
      titleStart: "Visit our calm,",
      titleAccent: "Fairfield office.",
      body: "In-person psychological evaluations are held in a quiet, private setting at Riverview Plaza in Fairfield. Secure telehealth appointments are also available for clients located anywhere in Connecticut.",
      addressLabel: "Address",
      appointmentsLabel: "Sessions",
      appointmentsValue: "In-Person by Appointment · Telehealth (CT)",
      directionsBtn: "Open in Google Maps",
      bookBtn: "Schedule Consultation",
      mapInteractBtn: "Tap map to pan & zoom",
      caption: "Riverview Plaza · 501 Kings Hwy E, Fairfield, CT 06825, USA",
    },
    forms: {
      hipaaNotice:
        "Please do not include sensitive clinical details in this form. We will discuss your case privately during your free phone consultation.",
      attorneyHipaaNotice:
        "Use client initials or a brief internal file code only—never include sensitive clinical history in this online referral.",
      client: {
        fullNameLabel: "Full Name *",
        fullNamePlaceholder: "Your full name",
        contactLabel: "Phone or Email *",
        contactPlaceholder: "(555) 123-4567 or you@example.com",
        evalTypeLabel: "Type of Evaluation",
        langLabel: "Preferred Language",
        langOtherLabel: "Specify Language (if Other)",
        langOtherPlaceholder: "e.g., Portuguese, Arabic",
        urgencyLabel: "Timeline / Urgency",
        deadlineLabel: "Court or Filing Deadline (Optional)",
        deadlinePlaceholder: "YYYY-MM-DD or e.g., Mid-June",
        settingLabel: "Appointment Preference",
        noteLabel: "Brief Scheduling Note (Optional)",
        notePlaceholder: "Best times to call or scheduling preferences only",
        submitBtn: "Request Free Phone Consultation",
        submitting: "Sending Request...",
      },
      attorney: {
        nameLabel: "Referring Attorney Name *",
        namePlaceholder: "Attorney full name",
        firmLabel: "Law Firm (Optional)",
        firmPlaceholder: "Firm or organization name",
        emailLabel: "Attorney Email *",
        emailPlaceholder: "attorney@lawfirm.com",
        phoneLabel: "Attorney Phone (Optional)",
        phonePlaceholder: "(555) 123-4567",
        initialsLabel: "Client Initials or File Code *",
        initialsPlaceholder: "e.g., M.R. or #402",
        initialsHint: "Initials or internal file code only to protect client confidentiality.",
        evalTypeLabel: "Evaluation Type",
        langLabel: "Client Language",
        langOtherLabel: "Specify Client Language (if Other)",
        langOtherPlaceholder: "e.g., Portuguese, Arabic",
        settingLabel: "Preferred Setting",
        deadlineLabel: "Court / Filing Deadline (Optional)",
        deadlinePlaceholder: "YYYY-MM-DD or timeframe",
        expeditedLabel: "Expedited turnaround requested",
        noteLabel: "Administrative Scheduling Note (Optional)",
        notePlaceholder: "Non-clinical scheduling or interpreter notes only",
        submitBtn: "Submit Attorney Referral",
        submitting: "Submitting Referral...",
      },
      options: {
        evalExtreme: "Extreme & Exceptional Hardship",
        evalAsylum: "Asylum",
        evalVawa: "VAWA",
        evalUVisa: "U-Visa",
        evalTVisa: "T-Visa",
        evalNotSure: "Not sure yet",
        evalMultiple: "Multiple or Unsure",
        langEn: "English",
        langFr: "French (Français)",
        langHt: "Haitian Creole (Kreyòl Ayisyen)",
        langEs: "Spanish (Español — interpreter coordinated)",
        langOther: "Other (specify)",
        urgStandard: "Standard timeline",
        urgExpedited: "Expedited turnaround needed",
        urgDeadline: "Upcoming court or filing deadline",
        urgFlexible: "Flexible scheduling",
        setEither: "In-person or Virtual",
        setInPerson: "In-person (Fairfield, CT)",
        setVirtual: "Virtual telehealth",
      },
      feedback: {
        clientSuccessTitle: "Consultation request received",
        clientSuccessBody:
          "Thank you. A member of our clinical team will contact you privately within one business day to schedule your free 15-minute phone consultation.",
        attorneySuccessTitle: "Attorney referral received",
        attorneySuccessBody:
          "Thank you. We will reach out to your firm on the same or next business day to coordinate intake and timelines.",
        estimatedResponseLabel: "Estimated response:",
        estimatedResponse: {
          consultation: "Within 1 business day",
          attorney_referral: "Same or next business day for legal referrals",
        },
        offlineNote:
          "The live API server is currently unavailable in this static preview, so your request was saved locally in this browser. Please also send your confirmation via email below so we receive it right away.",
        refLabel: "Reference ID:",
        mailtoFollowUp: "Send via Email Now",
        submitAnother: "Submit another request",
        validationBanner: "Please review the highlighted fields below.",
        errorBannerTitle: "Unable to complete your request",
        networkError: "Unable to send right now. Please try calling (475) 277-2906 or emailing mickicarver@carverpathways.com.",
        errors: {
          validation_failed: "Please review the highlighted fields and try again.",
          invalid_json: "The submitted data could not be processed. Please refresh the page and try again.",
          payload_too_large: "Your submission is too large. Please shorten your notes and try again.",
          request_body_unreadable: "We could not read your request. Please check your connection and try again.",
          not_found: "The submission service could not be reached. Please call (475) 277-2906 or email mickicarver@carverpathways.com.",
          method_not_allowed: "This action is not supported. Please refresh the page and try again.",
          internal_error: "An unexpected server error occurred. Please try again or call (475) 277-2906.",
          request_error: "Unable to complete request right now. Please try again.",
          invalid_payload: "Invalid request payload. Please submit the form again.",
          invalid_full_name: "Please enter your full name (between 2 and 120 characters).",
          contact_required: "Please provide a valid email address or phone number (at least 10 digits).",
          invalid_email: "Please enter a valid email address.",
          invalid_contact_format: "Please enter a valid email address or phone number with at least 10 digits.",
          invalid_evaluation_type: "Please select a valid evaluation type.",
          unsupported_evaluation_type: "Selected evaluation type is not supported.",
          invalid_preferred_language: "Please select a valid preferred language.",
          unsupported_preferred_language: "Selected preferred language is not supported.",
          invalid_language_other: "Preferred language note must be text.",
          language_other_too_long: "Other language description must be 60 characters or fewer.",
          invalid_urgency: "Please select a valid urgency level.",
          unsupported_urgency: "Selected urgency level is not supported.",
          invalid_deadline: "Please enter a valid deadline date or brief timeframe.",
          deadline_too_long: "Deadline must be 40 characters or fewer.",
          invalid_calendar_date: "Please enter a valid calendar date (YYYY-MM-DD).",
          invalid_appointment_preference: "Please select a valid appointment preference.",
          unsupported_appointment_preference: "Selected appointment preference is not supported.",
          invalid_scheduling_note: "Scheduling note must be plain text.",
          scheduling_note_too_long:
            "Scheduling note must be 240 characters or fewer. Please do not enter detailed clinical history in this online form—we will discuss your case privately during your free phone consultation.",
          invalid_attorney_name: "Please enter the referring attorney's name (between 2 and 120 characters).",
          invalid_firm_name: "Law firm name must be text.",
          firm_name_too_long: "Law firm name must be 120 characters or fewer.",
          invalid_attorney_email: "Please enter a valid attorney email address.",
          invalid_attorney_phone: "Attorney phone number must be text.",
          invalid_attorney_phone_format: "Please enter a valid phone number with at least 10 digits.",
          client_initials_required: "Please enter client initials or a brief file identifier (e.g., \"M.R.\" or \"Client #402\").",
          client_initials_too_long: "Client identifier must be 12 characters or fewer (use initials or a file code only to protect client confidentiality).",
          invalid_client_language: "Please select a valid client language.",
          unsupported_client_language: "Selected client language is not supported.",
          invalid_expedited_flag: "Expedited flag must be true or false.",
          invalid_preferred_setting: "Please select a valid preferred setting.",
          unsupported_preferred_setting: "Selected preferred setting is not supported.",
          invalid_referral_note: "Referral note must be plain text.",
          referral_note_too_long:
            "Administrative referral note must be 200 characters or fewer. Please do not include sensitive clinical details online.",
        },
      },
    },
    footer: {
      mission:
        "Trauma-informed, clinically rigorous psychological evaluations for immigration court—serving clients and immigration attorneys in Fairfield, CT and virtually.",
      colLinks: "Quick Links",
      links: {
        why: "Why It Matters",
      },
      colEvals: "Evaluations",
      colContact: "Contact & Location",
      address: "Riverview Plaza, 501 Kings Hwy E, Fairfield, CT 06825",
      hoursNote: "In-Person (Fairfield, CT) & Virtual Telehealth",
      copyright: "© 2026 Carver Pathways Evaluations · Fairfield, CT",
      privacyBtn: "Privacy Policy",
      crisis:
        "If you are experiencing a mental health emergency, please call or text 988 or dial 911.",
    },
    privacyModal: {
      title: "Privacy & Confidentiality Notice",
      p1: "Carver Pathways Evaluations respects your privacy and takes trauma-informed data minimization seriously.",
      li1: "Online forms on this website are intentionally limited to basic contact and scheduling details so no sensitive protected health information (PHI) is transmitted over a general web inquiry.",
      li2: "Clinical history, trauma disclosures, and evaluation documents are discussed exclusively during private, confidential clinical consultations and authorized communications with your immigration attorney.",
      li3: "Written psychological evaluation reports are never shared with third parties without your explicit authorization.",
      p2: "Questions about confidentiality or records? Call Micki Carver, LCSW at (475) 277-2906 or email mickicarver@carverpathways.com.",
    },
  },

  fr: {
    meta: {
      title: "Carver Pathways Evaluations | Évaluations Psychologiques d'Immigration (Fairfield, CT et Virtuel)",
      description:
        "Évaluations psychologiques rigoureuses et sensibles aux traumatismes pour les dossiers d'immigration (Difficulté Extrême, Asile, VAWA, Visa U, Visa T) à Fairfield, CT et en téléconsultation.",
    },
    a11y: {
      skipToMain: "Aller au contenu principal",
      openMenu: "Ouvrir le menu de navigation",
      closeMenu: "Fermer le menu de navigation",
      selectLanguage: "Choisir la langue",
      closeModal: "Fermer la politique de confidentialité",
    },
    brand: {
      name: "Carver Pathways",
      sub: "EVALUATIONS",
    },
    nav: {
      process: "Processus",
      evaluations: "Évaluations",
      forAttorneys: "Avocats",
      ourTeam: "Équipe",
      faq: "FAQ",
      cta: "Consultation Gratuite",
    },
    hero: {
      eyebrow: "FAIRFIELD, CT · EN PERSONNE ET EN LIGNE",
      titleStart: "Des évaluations psychologiques humaines,",
      titleAccent: "conçues pour la cour d'immigration.",
      subtitle:
        "Des évaluations cliniques rigoureuses et sensibles aux traumatismes pour les dossiers VAWA, Difficulté Extrême, Asile, Visa U et Visa T — dans un espace sûr et sans jugement.",
      ctaPrimary: "Planifier une Consultation Gratuite",
      ctaSecondary: "Référence d'Avocat",
      trust1: "Appel gratuit de 15 minutes",
      trust2: "Délais accélérés disponibles",
      trust3: "100 % confidentiel et bienveillant",
      portraitName: "Micki Carver, LCSW",
      portraitRole: "Fondatrice et Évaluatrice Clinique Principale",
      floatingBadge: "En ligne & en personne · Anglais, Français & Créole Haïtien",
    },
    trustStrip: {
      p1Title: "Cliniciennes Agréées",
      p1Sub: "LCSW · LMSW · LPC-A",
      p2Title: "Certifiées TF-CBT et Traumatismes",
      p2Sub: "Approche clinique spécialisée",
      p3Title: "Rapports Prêts pour le Tribunal",
      p3Sub: "Structurés pour les avocats",
      p4Title: "En Personne et Télésanté",
      p4Sub: "Fairfield, CT et consultations virtuelles",
      p5Title: "Équipe Multilingue",
      p5Sub: "Anglais · Français · Créole (Espagnol avec interprète)",
    },
    why: {
      eyebrow: "POURQUOI C'EST ESSENTIEL",
      titleStart: "Les dossiers d'immigration sont des histoires humaines.",
      titleAccent: "Nous aidons le tribunal à entendre la vôtre.",
      body: "La procédure juridique laisse souvent peu de place pour expliquer pleinement ce qu'une personne ou une famille a traversé. Une évaluation psychologique approfondie comble ce fossé en présentant aux juges un compte rendu clinique clair et rigoureux.",
      card1Title: "Un Espace Sûr et Sans Jugement",
      card1Body:
        "Des cliniciennes formées en TCC axée sur le traumatisme (TF-CBT) qui mènent les entretiens difficiles avec dignité et respect culturel.",
      card2Title: "Documentation Clinique Rigoureuse",
      card2Body:
        "Des évaluations complètes couvrant l'histoire personnelle, familiale, médicale, professionnelle et la santé mentale.",
      card3Title: "Coordination Directe Avec Votre Avocat",
      card3Body:
        "Des rapports écrits structurés avec précision pour soutenir la stratégie juridique de votre cabinet devant le tribunal.",
    },
    process: {
      eyebrow: "COMMENT ÇA FONCTIONNE",
      titleStart: "Un parcours clair en trois étapes",
      titleAccent: "de l'appel initial au rapport final.",
      subtitle:
        "Savoir à quoi s'attendre réduit l'anxiété. Voici comment nous accompagnons chaque client et son équipe juridique.",
      s1Num: "01 · ÉTAPE UNE",
      s1Title: "Consultation Téléphonique Gratuite",
      s1Body:
        "Échangez sans frais avec notre équipe pour discuter de votre dossier, confirmer le format de séance, passer en revue les tarifs et plans de paiement, et vérifier les délais.",
      s2Num: "02 · ÉTAPE DEUX",
      s2Title: "Séance d'Évaluation Clinique",
      s2Body:
        "Rencontrez votre clinicienne agréée en toute confidentialité—en personne à Fairfield, CT ou à distance—pour environ 3 heures d'entretien au total, en une seule séance ou réparties en 2 séances de 1 heure et 30 minutes chacune.",
      s3Num: "03 · ÉTAPE TROIS",
      s3Title: "Rapport Écrit Complet",
      s3Body:
        "Nous rédigeons une évaluation clinique détaillée et prête pour la cour, transmise directement à vous et à votre avocat.",
      calloutText:
        "Besoin d'un rapport accéléré pour une audience proche ? Mentionnez votre échéance lors de l'appel gratuit.",
      calloutBtn: "Vérifier la Disponibilité",
    },
    evaluations: {
      eyebrow: "TYPES D'ÉVALUATIONS D'IMMIGRATION",
      titleStart: "Des évaluations cliniques ciblées",
      titleAccent: "pour cinq voies d'immigration.",
      subtitle:
        "Sélectionnez une catégorie pour comprendre ce que l'évaluation documente et comment elle soutient votre dossier.",
      tabLabel: "Catégories d'évaluations",
      whatItCovers: "Personne évaluée et objectif clinique",
      ctaPrefix: "Vous ne savez pas quelle évaluation correspond à votre cas ?",
      ctaLink: "Réserver une consultation gratuite →",
      items: {
        "extreme-hardship": {
          title: "Difficulté Extrême et Exceptionnelle",
          tag: "Dérogations · Proches Qualifiés",
          desc: "Explique le préjudice physique, mental ou émotionnel important qu'un proche citoyen américain ou résident permanent subirait en cas de séparation ou de relocalisation.",
          note: "Réalisée avec le membre de la famille citoyen américain ou résident permanent aux États-Unis.",
        },
        asylum: {
          title: "Asile",
          tag: "Persécution et Crainte de Retour",
          desc: "Documente l'impact psychologique durable de l'oppression ou de la persécution fondée sur la race, la religion, la nationalité, les opinions politiques ou l'appartenance à un groupe social.",
          note: "Évalue les symptômes liés aux traumatismes (TSPT, anxiété, dépression) en lien avec la crainte fondée de retour.",
        },
        vawa: {
          title: "VAWA",
          tag: "Violence Against Women Act",
          desc: "Offre une évaluation sûre et sensible aux traumatismes pour les victimes de violences psychologiques, émotionnelles ou physiques commises par un conjoint ou parent citoyen ou résident américain.",
          note: "Menée à votre rythme dans un cadre confidentiel et respectueux de votre sécurité émotionnelle.",
        },
        "u-visa": {
          title: "Visa U",
          tag: "Victimes de Crimes",
          desc: "Évalue le traumatisme physique ou psychologique substantiel subi par les victimes de crimes qualifiés commis aux États-Unis afin de soutenir leur demande de Visa U.",
          note: "Documente la gravité des symptômes cliniques et l'impact sur la vie quotidienne.",
        },
        "t-visa": {
          title: "Visa T",
          tag: "Survivants de Traite",
          desc: "Documente le traumatisme psychologique sévère vécu par les survivants de la traite des personnes contraints ou trompés vers les États-Unis.",
          note: "Préparée avec une attention particulière aux mécanismes de coercition et à la sécurité du survivant.",
        },
      },
    },
    attorneys: {
      eyebrow: "POUR LES AVOCATS EN IMMIGRATION",
      titleStart: "Des évaluations prêtes pour la cour",
      titleAccent: "sur lesquelles votre cabinet peut compter.",
      subtitle:
        "Nous collaborons directement avec les cabinets d'avocats spécialisés en immigration au Connecticut pour fournir des évaluations cliniques rigoureuses dans les délais, en personne à Fairfield ou par téléconsultation.",
      check1: "Évaluations cliniques approfondies rédigées par des cliniciennes agréées (LCSW, LMSW, LPC-A).",
      check2: "Entretiens sensibles aux traumatismes d'environ 3 heures (en une séance ou 2 séances de 1 heure et 30 minutes chacune) qui protègent le bien-être du client tout en recueillant les détails essentiels.",
      check3: "Délais accélérés disponibles pour les audiences urgentes et les échéances de dépôt.",
      check4: "Communication fluide avec votre cabinet, de l'admission jusqu'à la remise du rapport final.",
      directTitle: "Vous préférez un contact direct avec la clinicienne ?",
      emailBtn: "Référer un Client par Courriel",
      phoneLabel: "Ou appelez directement : (475) 277-2906",
      cardTitle: "Ce que les avocats reçoivent",
      cardSub:
        "Des livrables cliniques structurés, alignés sur votre stratégie juridique et votre calendrier d'audience.",
      deliverables: {
        reportTitle: "Structure de rapport complète et prête pour la cour",
        reportDesc:
          "Anamnèse psychosociale structurée, observations cliniques sensibles aux traumatismes, résultats d'outils validés et conclusions cliniques claires pour les dossiers VAWA, Difficulté Extrême, Asile, Visa U ou Visa T.",
        coordTitle: "Coordination directe avec votre cabinet",
        coordDesc:
          "Communication fluide avec nos cliniciennes, de la confirmation d'admission jusqu'à la remise du rapport—en anglais, français et créole haïtien, ou avec interprètes coordonnés.",
        turnaroundTitle: "Délais standards et options accélérées",
        turnaroundDesc:
          "Échéanciers prévisibles pour les requêtes courantes, plus planification prioritaire et préparation accélérée des rapports pour les délais urgents de l'USCIS ou du tribunal d'immigration, avec plans de paiement offerts aux clients.",
      },
      jumpReferralBtn: "Soumettre une Référence d'Avocat",
    },
    team: {
      eyebrow: "NOTRE ÉQUIPE CLINIQUE",
      titleStart: "Rigueur clinique alliée à",
      titleAccent: "la chaleur humaine et l'humilité culturelle.",
      subtitle:
        "Notre pratique unit une formation spécialisée sur le traumatisme à une compréhension multilingue et multiculturelle vécue.",
      mickiName: "Micki Carver, LCSW",
      mickiRole: "Fondatrice et Évaluatrice Clinique Principale",
      mickiQuote:
        "« Chaque personne traversant une procédure d'immigration mérite que son histoire soit documentée avec rigueur clinique, dignité et humanité. »",
      mickiBio:
        "Micki dirige Carver Pathways Evaluations avec une solide expérience en évaluation du traumatisme, systèmes familiaux et expertises pour les tribunaux, en étroite collaboration avec les avocats.",
      mickiEdu1: "MSW, Fordham University",
      mickiEdu2: "BA, Ohio Wesleyan University",
      mickiPill1: "Évaluations d'Immigration",
      mickiPill2: "TF-CBT",
      mickiPill3: "Évaluation & Traitement TPL",
      mickiPill4: "Évaluations de Probation",
      leylaName: "Leyla Morency, LPC-A",
      leylaBadge: "English · Français · Kreyòl Ayisyen",
      leylaBio:
        "Maîtrise en counseling et justice pénale. Étant elle-même immigrante originaire d'Haïti, Leyla apporte une profonde humilité culturelle et une grande empathie à chaque évaluation.",
      nikeyaName: "Nikeya Carter, LMSW",
      nikeyaBadge: "TF-CBT · Santé Maternelle & Périnatale",
      nikeyaBio:
        "Expérience en pratique privée et en troubles concomitants. Spécialisée en thérapie cognitivo-comportementale axée sur le traumatisme, avec une attention dédiée à la grossesse et à la maternité.",
    },
    faq: {
      eyebrow: "FOIRE AUX QUESTIONS",
      titleStart: "Des réponses claires avant",
      titleAccent: "votre premier pas.",
      subtitle: "Tout échange lors de votre consultation est confidentiel et sans engagement.",
      supportTitle: "D'autres questions ?",
      supportBody:
        "Appelez-nous pour une consultation gratuite de 15 minutes ou envoyez votre demande en ligne.",
      supportBtn: "Demander une Consultation Gratuite",
      items: [
        {
          q: "Comment commencer et que se passe-t-il lors de la consultation gratuite ?",
          a: "Appelez-nous au (475) 277-2906 ou envoyez le court formulaire ci-dessous. Lors de cet appel gratuit de 15 minutes, nous écoutons vos objectifs, choisissons ensemble une séance unique de 3 heures ou 2 séances de 1 heure et 30 minutes chacune, et présentons les honoraires, les plans de paiement et les délais.",
        },
        {
          q: "Puis-je effectuer mon évaluation psychologique à distance ?",
          a: "Oui. Vous pouvez rencontrer votre évaluatrice en personne à notre bureau de Fairfield, CT ou en ligne par télésanté sécurisée depuis chez vous au Connecticut.",
        },
        {
          q: "Combien de temps dure l'évaluation et proposez-vous un traitement accéléré ?",
          a: "Les évaluations psychologiques durent environ 3 heures au total et peuvent se faire en une seule séance ou être réparties en 2 séances de 1 heure et 30 minutes chacune, suivies de la rédaction complète du rapport. Si vous ou votre avocat avez une audience ou échéance proche, informez-nous pour une option accélérée.",
        },
        {
          q: "Dois-je déjà avoir un avocat en immigration avant de vous contacter ?",
          a: "Si vous avez déjà un avocat, nous coordonnons directement avec son cabinet. Sinon, vous pouvez tout de même nous appeler pour une consultation gratuite.",
        },
        {
          q: "Tout ce que je partage reste-t-il confidentiel ?",
          a: "Oui. Vos séances cliniques sont strictement confidentielles et le rapport écrit n'est partagé qu'avec vous et l'avocat que vous autorisez.",
        },
        {
          q: "Quelles langues votre équipe parle-t-elle ?",
          a: "Notre équipe réalise directement les évaluations en anglais, en français et en créole haïtien. Pour l'espagnol et d'autres langues, nous coordonnons des interprètes qualifiés.",
        },
        {
          q: "Proposez-vous des plans de paiement pour les évaluations psychologiques ?",
          a: "Oui. Nous savons que les démarches d'immigration s'accompagnent souvent d'importantes dépenses familiales et juridiques ; c'est pourquoi nous proposons des plans de paiement pour faciliter votre parcours. Lors de votre appel gratuit de 15 minutes, nous présentons nos tarifs en toute transparence ainsi que les options de paiement disponibles avant toute prise de rendez-vous.",
        },
      ],
    },
    contact: {
      eyebrow: "CONSULTATION GRATUITE ET RÉFÉRENCES",
      titleStart: "Faites le premier pas",
      titleAccent: "dans un espace sûr.",
      body: "Que vous demandiez une évaluation pour vous-même ou que vous réferiez un client de votre cabinet, notre équipe répond généralement sous un jour ouvrable.",
      phoneLabel: "Téléphone (Cliquer pour appeler)",
      emailLabel: "Courriel",
      locationLabel: "Bureau",
      locationValue: "Riverview Plaza, 501 Kings Hwy E, Fairfield, CT 06825 (En personne et en ligne)",
      cue1: "Appel gratuit de 15 minutes sans engagement",
      cue2: "Rendez-vous en personne ou par télésanté",
      cue3: "Coordination d'interprète disponible pour l'espagnol et d'autres langues",
      cue4: "Plans de paiement disponibles pour les évaluations",
      toggleClient: "Je cherche une évaluation",
      toggleAttorney: "Je suis avocat en immigration",
    },
    location: {
      navLabel: "Adresse du bureau",
      mapAriaLabel:
        "Carte Google Maps indiquant Carver Pathways Evaluations à Riverview Plaza, 501 Kings Hwy E, Fairfield, CT 06825, USA",
      eyebrow: "EMPLACEMENT DU BUREAU",
      titleStart: "Visitez notre bureau calme",
      titleAccent: "à Fairfield.",
      body: "Les évaluations psychologiques en personne ont lieu dans un cadre calme et confidentiel à Riverview Plaza à Fairfield. Des rendez-vous sécurisés par télésanté sont également offerts partout au Connecticut.",
      addressLabel: "Adresse",
      appointmentsLabel: "Séances",
      appointmentsValue: "En personne sur rendez-vous · Télésanté (CT)",
      directionsBtn: "Ouvrir dans Google Maps",
      bookBtn: "Planifier une consultation",
      mapInteractBtn: "Toucher pour explorer la carte",
      caption: "Riverview Plaza · 501 Kings Hwy E, Fairfield, CT 06825, USA",
    },
    forms: {
      hipaaNotice:
        "Veuillez ne pas inclure de détails cliniques sensibles dans ce formulaire. Nous discuterons de votre dossier en privé lors de votre consultation téléphonique gratuite.",
      attorneyHipaaNotice:
        "Utilisez uniquement les initiales du client ou un code dossier interne — n'incluez jamais d'historique clinique sensible ici.",
      client: {
        fullNameLabel: "Nom complet *",
        fullNamePlaceholder: "Votre nom complet",
        contactLabel: "Téléphone ou Courriel *",
        contactPlaceholder: "(555) 123-4567 ou vous@exemple.com",
        evalTypeLabel: "Type d'évaluation",
        langLabel: "Langue préférée",
        langOtherLabel: "Préciser la langue (si Autre)",
        langOtherPlaceholder: "ex. Portugais, Arabe",
        urgencyLabel: "Délai / Urgence",
        deadlineLabel: "Date limite ou audience (Optionnel)",
        deadlinePlaceholder: "AAAA-MM-JJ ou ex. Mi-juin",
        settingLabel: "Modalité souhaitée",
        noteLabel: "Brève note d'horaire (Optionnel)",
        notePlaceholder: "Disponibilités d'appel uniquement",
        submitBtn: "Demander une Consultation Gratuite",
        submitting: "Envoi en cours...",
      },
      attorney: {
        nameLabel: "Nom de l'avocat *",
        namePlaceholder: "Nom complet de l'avocat",
        firmLabel: "Cabinet juridique (Optionnel)",
        firmPlaceholder: "Nom du cabinet",
        emailLabel: "Courriel de l'avocat *",
        emailPlaceholder: "avocat@cabinet.com",
        phoneLabel: "Téléphone de l'avocat (Optionnel)",
        phonePlaceholder: "(555) 123-4567",
        initialsLabel: "Initiales ou code du client *",
        initialsPlaceholder: "ex. M.R. ou #402",
        initialsHint: "Initiales ou code dossier uniquement pour protéger la confidentialité.",
        evalTypeLabel: "Type d'évaluation",
        langLabel: "Langue du client",
        langOtherLabel: "Préciser la langue du client (si Autre)",
        langOtherPlaceholder: "ex. Portugais, Arabe",
        settingLabel: "Modalité souhaitée",
        deadlineLabel: "Échéance de cour (Optionnel)",
        deadlinePlaceholder: "AAAA-MM-JJ ou période",
        expeditedLabel: "Traitement accéléré demandé",
        noteLabel: "Note administrative (Optionnel)",
        notePlaceholder: "Notes d'horaire ou d'interprète uniquement",
        submitBtn: "Envoyer la Référence d'Avocat",
        submitting: "Envoi en cours...",
      },
      options: {
        evalExtreme: "Difficulté Extrême et Exceptionnelle",
        evalAsylum: "Asile",
        evalVawa: "VAWA",
        evalUVisa: "Visa U",
        evalTVisa: "Visa T",
        evalNotSure: "Pas encore certain(e)",
        evalMultiple: "Multiple ou à préciser",
        langEn: "Anglais (English)",
        langFr: "Français",
        langHt: "Créole Haïtien (Kreyòl Ayisyen)",
        langEs: "Espagnol (Español — avec interprète)",
        langOther: "Autre (préciser)",
        urgStandard: "Délai standard",
        urgExpedited: "Traitement accéléré nécessaire",
        urgDeadline: "Audience ou dépôt prochain",
        urgFlexible: "Horaire flexible",
        setEither: "En personne ou en ligne",
        setInPerson: "En personne (Fairfield, CT)",
        setVirtual: "Téléconsultation virtuelle",
      },
      feedback: {
        clientSuccessTitle: "Demande de consultation reçue",
        clientSuccessBody:
          "Merci. Un membre de notre équipe clinique vous contactera en privé sous un jour ouvrable pour votre appel gratuit de 15 minutes.",
        attorneySuccessTitle: "Référence d'avocat reçue",
        attorneySuccessBody:
          "Merci. Nous contacterons votre cabinet le jour même ou le jour ouvrable suivant pour coordonner l'admission.",
        estimatedResponseLabel: "Délai de réponse estimé :",
        estimatedResponse: {
          consultation: "Sous 1 jour ouvrable",
          attorney_referral: "Le jour même ou le jour ouvrable suivant pour les avocats",
        },
        offlineNote:
          "Le serveur en direct étant inaccessible en mode statique, votre demande a été enregistrée localement. Veuillez aussi cliquer ci-dessous pour nous l'envoyer par courriel.",
        refLabel: "Numéro de référence :",
        mailtoFollowUp: "Envoyer par Courriel",
        submitAnother: "Envoyer une autre demande",
        validationBanner: "Veuillez vérifier les champs indiqués ci-dessous.",
        errorBannerTitle: "Impossible de finaliser votre demande",
        networkError: "Envoi impossible actuellement. Appelez le (475) 277-2906 ou écrivez à mickicarver@carverpathways.com.",
        errors: {
          validation_failed: "Veuillez vérifier les champs indiqués et réessayer.",
          invalid_json: "Les données envoyées n'ont pas pu être traitées. Veuillez actualiser la page et réessayer.",
          payload_too_large: "Votre envoi dépasse la taille maximale autorisée. Veuillez raccourcir vos notes et réessayer.",
          request_body_unreadable: "Impossible de lire votre demande. Veuillez vérifier votre connexion et réessayer.",
          not_found: "Le service d'envoi est introuvable. Appelez le (475) 277-2906 ou écrivez à mickicarver@carverpathways.com.",
          method_not_allowed: "Cette action n'est pas prise en charge. Veuillez actualiser la page et réessayer.",
          internal_error: "Une erreur inattendue du serveur s'est produite. Veuillez réessayer ou appeler le (475) 277-2906.",
          request_error: "Impossible de traiter la demande actuellement. Veuillez réessayer.",
          invalid_payload: "Format de demande invalide. Veuillez soumettre le formulaire à nouveau.",
          invalid_full_name: "Veuillez entrer votre nom complet (entre 2 et 120 caractères).",
          contact_required: "Veuillez fournir une adresse courriel valide ou un numéro de téléphone (au moins 10 chiffres).",
          invalid_email: "Veuillez entrer une adresse courriel valide.",
          invalid_contact_format: "Veuillez entrer une adresse courriel valide ou un numéro de téléphone d'au moins 10 chiffres.",
          invalid_evaluation_type: "Veuillez sélectionner un type d'évaluation valide.",
          unsupported_evaluation_type: "Le type d'évaluation sélectionné n'est pas pris en charge.",
          invalid_preferred_language: "Veuillez sélectionner une langue préférée valide.",
          unsupported_preferred_language: "La langue préférée sélectionnée n'est pas prise en charge.",
          invalid_language_other: "La précision sur la langue doit être du texte.",
          language_other_too_long: "La description de l'autre langue doit contenir 60 caractères ou moins.",
          invalid_urgency: "Veuillez sélectionner un niveau d'urgence valide.",
          unsupported_urgency: "Le niveau d'urgence sélectionné n'est pas pris en charge.",
          invalid_deadline: "Veuillez entrer une date limite valide ou une courte période.",
          deadline_too_long: "La date limite doit contenir 40 caractères ou moins.",
          invalid_calendar_date: "Veuillez entrer une date de calendrier valide (AAAA-MM-JJ).",
          invalid_appointment_preference: "Veuillez sélectionner une modalité de rendez-vous valide.",
          unsupported_appointment_preference: "La modalité de rendez-vous sélectionnée n'est pas prise en charge.",
          invalid_scheduling_note: "La note d'horaire doit être du texte simple.",
          scheduling_note_too_long:
            "La note d'horaire doit contenir 240 caractères ou moins. N'indiquez pas d'historique clinique détaillé en ligne — nous en discuterons en privé lors de votre consultation gratuite.",
          invalid_attorney_name: "Veuillez entrer le nom de l'avocat référent (entre 2 et 120 caractères).",
          invalid_firm_name: "Le nom du cabinet doit être du texte.",
          firm_name_too_long: "Le nom du cabinet doit contenir 120 caractères ou moins.",
          invalid_attorney_email: "Veuillez entrer une adresse courriel d'avocat valide.",
          invalid_attorney_phone: "Le numéro de téléphone de l'avocat doit être du texte.",
          invalid_attorney_phone_format: "Veuillez entrer un numéro de téléphone valide d'au moins 10 chiffres.",
          client_initials_required: "Veuillez entrer les initiales du client ou un court code dossier (ex. « M.R. » ou « Dossier #402 »).",
          client_initials_too_long: "L'identifiant du client doit contenir 12 caractères ou moins (utilisez uniquement des initiales ou un code dossier pour préserver la confidentialité).",
          invalid_client_language: "Veuillez sélectionner une langue client valide.",
          unsupported_client_language: "La langue client sélectionnée n'est pas prise en charge.",
          invalid_expedited_flag: "L'option de traitement accéléré doit être activée ou désactivée.",
          invalid_preferred_setting: "Veuillez sélectionner une modalité souhaitée valide.",
          unsupported_preferred_setting: "La modalité souhaitée sélectionnée n'est pas prise en charge.",
          invalid_referral_note: "La note de référence doit être du texte simple.",
          referral_note_too_long:
            "La note administrative doit contenir 200 caractères ou moins. N'incluez aucun détail clinique sensible en ligne.",
        },
      },
    },
    footer: {
      mission:
        "Évaluations psychologiques sensibles aux traumatismes et rigoureuses pour la cour d'immigration — à Fairfield, CT et en ligne.",
      colLinks: "Liens Rapides",
      links: {
        why: "Pourquoi c'est essentiel",
      },
      colEvals: "Évaluations",
      colContact: "Contact et Bureau",
      address: "Riverview Plaza, 501 Kings Hwy E, Fairfield, CT 06825",
      hoursNote: "En personne (Fairfield, CT) & Télésanté",
      copyright: "© 2026 Carver Pathways Evaluations · Fairfield, CT",
      privacyBtn: "Politique de Confidentialité",
      crisis:
        "En cas d'urgence en santé mentale, appelez ou envoyez un SMS au 988, ou composez le 911.",
    },
    privacyModal: {
      title: "Avis de Confidentialité",
      p1: "Carver Pathways Evaluations protège votre vie privée et limite strictement les informations recueillies en ligne.",
      li1: "Les formulaires de ce site demandent uniquement vos coordonnées et préférences d'horaire afin qu'aucune donnée clinique sensible ne transite par un formulaire web.",
      li2: "Votre histoire clinique et vos documents restent strictement confidentiels et sont discutés uniquement lors des consultations cliniques privées.",
      li3: "Les rapports écrits ne sont remis qu'à vous et à l'avocat en immigration que vous autorisez.",
      p2: "Questions sur la confidentialité ? Appelez Micki Carver, LCSW au (475) 277-2906 ou écrivez à mickicarver@carverpathways.com.",
    },
  },

  ht: {
    meta: {
      title: "Carver Pathways Evaluations | Evalyasyon Sikolojik pou Imigrasyon (Fairfield, CT ak Vityèl)",
      description:
        "Evalyasyon sikolojik solid ki respekte chòk pou dosye Extreme Hardship, Azil, VAWA, Viza U ak Viza T nan Fairfield, CT ak anliy.",
    },
    a11y: {
      skipToMain: "Ale dirèkteman nan kontni prensipal la",
      openMenu: "Louvri meni navigasyon an",
      closeMenu: "Fèmen meni navigasyon an",
      selectLanguage: "Chwazi lang ou",
      closeModal: "Fèmen politik konfidansyalite a",
    },
    brand: {
      name: "Carver Pathways",
      sub: "EVALUATIONS",
    },
    nav: {
      process: "Pwosesis",
      evaluations: "Evalyasyon",
      forAttorneys: "Pou Avoka",
      ourTeam: "Ekip Nou",
      faq: "Kesyon",
      cta: "Konsiltasyon Gratis",
    },
    hero: {
      eyebrow: "FAIRFIELD, CT · AN PÈSÒN AK ANLIY",
      titleStart: "Evalyasyon sikolojik ki fèt ak konpasyon,",
      titleAccent: "prepare pou tribinal imigrasyon.",
      subtitle:
        "Evalyasyon imigrasyon ki baze sou syans klinik epi ki konprann chòk pou dosye VAWA, Extreme Hardship, Azil, Viza U ak Viza T — nan yon espas ki an sekirite epi san jijman.",
      ctaPrimary: "Pran Yon Konsiltasyon Gratis",
      ctaSecondary: "Referans Avoka",
      trust1: "Apèl gratis 15 minit",
      trust2: "Evalyasyon rapid disponib",
      trust3: "100% konfidansyèl epi respekte chòk",
      portraitName: "Micki Carver, LCSW",
      portraitRole: "Fondatris ak Evalyatris Klinik Prensipal",
      floatingBadge: "Anliy ak an pèsòn · Anglè, Fransè ak Kreyòl Ayisyen",
    },
    trustStrip: {
      p1Title: "Klinisyèn ki Gen Lisans",
      p1Sub: "LCSW · LMSW · LPC-A",
      p2Title: "Sètifye nan TF-CBT ak Chòk",
      p2Sub: "Swen ki respekte chòk",
      p3Title: "Rapò Prè pou Tribinal",
      p3Sub: "Klè pou avoka imigrasyon",
      p4Title: "An Pèsòn ak Tele-Sante",
      p4Sub: "Fairfield, CT ak sesyon anliy",
      p5Title: "Ekip Plizyè Lang",
      p5Sub: "Anglè · Fransè · Kreyòl Ayisyen (Panyòl avèk entèprèt)",
    },
    why: {
      eyebrow: "POUKISA SA ENPÒTAN",
      titleStart: "Dosye imigrasyon se istwa lavi moun.",
      titleAccent: "Nou ede tribinal la tande istwa pa w la.",
      body: "Pwosesis legal la pa toujou bay ase espas pou eksplike tout sa yon moun oswa yon fanmi andire. Yon bon evalyasyon sikolojik montre ofisye ak jij imigrasyon yo yon pòtrè klè epi pwofesyonèl sou eksperyans ou ak konsekans li yo.",
      card1Title: "Yon Espas ki An Sekirite San Jijman",
      card1Body:
        "Klinisyèn ki fòme nan TF-CBT k ap akonpaye konvèsasyon difisil yo ak diyite, respè kiltirèl ak kalm.",
      card2Title: "Dokimantasyon Klinik ki Solid",
      card2Body:
        "Evalyasyon konplè ki kouvri istwa pèsonèl, familyal, medikal, travay ak sante mantal avèk metòd klinik verifye.",
      card3Title: "Kowòdinasyon Dirèk Ak Avoka Ou",
      card3Body:
        "Rapò ekri ki byen estriktire pou sipòte estrateji legal avoka w la devan tribinal imigrasyon.",
    },
    process: {
      eyebrow: "KIJAN SA MACHE",
      titleStart: "Yon chemen klè an twa etap",
      titleAccent: "depi premye apèl la rive nan rapò final la.",
      subtitle:
        "Lè w konnen sa k pral pase, sa soulaje strès. Men kijan nou travay ak ou menm epi ak avoka w la.",
      s1Num: "01 · PREMYE ETAP",
      s1Title: "Konsiltasyon Telefòn Gratis",
      s1Body:
        "Pale ak ekip nou an gratis pou nou konprann dosye w la, konfime fòma seyans lan, revize frè ak plan peman yo, epi wè si w bezwen yon delè rapid.",
      s2Num: "02 · DEZYÈM ETAP",
      s2Title: "Sesyon Evalyasyon Klinik",
      s2Body:
        "Rankontre an prive avèk evalyatè lisansye w la—an pèsòn nan Fairfield, CT oswa anliy—pou anviwon 3 èdtan antou, ki ka fèt nan yon sèl seyans oswa separe an 2 seyans ki dire 1 èdtan ak 30 minit chak.",
      s3Num: "03 · TWASYÈM ETAP",
      s3Title: "Rapò Ekri Konplè",
      s3Body:
        "Nou rasanble tout rezilta klinik yo nan yon rapò detaye ki prè pou tribinal, epi nou voye l ba ou menm ak avoka w la.",
      calloutText:
        "Ou bezwen yon rapò rapid pou yon dat tribinal k ap pwoche? Di nou sa pandan apèl gratis ou a.",
      calloutBtn: "Verifye Disponibilite Rapid",
    },
    evaluations: {
      eyebrow: "KALITE EVALYASYON IMIGRASYON",
      titleStart: "Evalyasyon klinik presi",
      titleAccent: "pou senk kategori imigrasyon.",
      subtitle:
        "Chwazi yon kategori pou wè sa evalyasyon an dokimante ak kijan li ede dosye w la.",
      tabLabel: "Kategori Evalyasyon",
      whatItCovers: "Kiyès ki fè evalyasyon an ak sa l dokimante",
      ctaPrefix: "Ou pa sèten ki evalyasyon ki koresponn ak ka w la?",
      ctaLink: "Pran yon konsiltasyon gratis →",
      items: {
        "extreme-hardship": {
          title: "Extreme & Exceptional Hardship",
          tag: "Padon Imigrasyon · Fanmi Kalifye",
          desc: "Eksplike gwo soufrans fizik, mantal oswa emosyonèl yon sitwayen ameriken oswa rezidan pèmanan t ap sibi si yo te separe l ak moun li renmen an oswa fòse l kite peyi a.",
          note: "Evalyasyon an fèt avèk fanmi ki sitwayen ameriken oswa rezidan pèmanan Ozetazini.",
        },
        asylum: {
          title: "Azil (Asylum)",
          tag: "Pèsekisyon ak Laperèz pou Retounen",
          desc: "Dokimante gwo konsekans sikolojik opresyon oswa pèsekisyon akòz ras, relijyon, nasyonalite, opinyon politik oswa gwoup sosyal — pou sipòte laperèz fonde pou retounen.",
          note: "Evalye sentòm chòk tankou PTSD, enkyetid ak depresyon ki lye ak pèsekisyon.",
        },
        vawa: {
          title: "VAWA",
          tag: "Lwa Kont Vyolans sou Fanm",
          desc: "Ofri yon evalyasyon an sekirite ki konprann chòk pou moun ki sibi abi mantal, emosyonèl oswa fizik anba men yon mari/madanm oswa fanmi ki sitwayen oswa rezidan ameriken.",
          note: "Sesyon an fèt nan ritm ou menm ak gwo respè pou konfidansyalite ak sekirite w.",
        },
        "u-visa": {
          title: "Viza U (U-Visa)",
          tag: "Viktim Krim",
          desc: "Evalye gwo chòk fizik oswa sikolojik viktim krim grav ki fèt Ozetazini yo te sibi, pou sipòte demann Viza U yo.",
          note: "Dokimante gravite sentòm yo ak jan sa afekte lavi chak jou moun nan.",
        },
        "t-visa": {
          title: "Viza T (T-Visa)",
          tag: "Moun ki Sove anba Trafik Moun",
          desc: "Dokimante gwo chòk sikolojik moun ki te viktim trafik moun, ke yo te fòse, menase oswa twonpe pou vini oswa travay Ozetazini.",
          note: "Prepare ak anpil prekosyon pou fason yo te sèvi ak presyon ak pou sekirite viktim nan.",
        },
      },
    },
    attorneys: {
      eyebrow: "POU AVOKA IMIGRASYON YO",
      titleStart: "Evalyasyon prè pou tribinal",
      titleAccent: "ekip legal ou ka fè konfyans.",
      subtitle:
        "Nou travay dirèkteman ak kabinè avoka imigrasyon nan Connecticut pou livre evalyasyon klinik solid alè, an pèsòn nan Fairfield oswa pa tele-sante.",
      check1: "Evalyasyon klinik pwofon ki ekri pa klinisyèn lisansye (LCSW, LMSW, LPC-A).",
      check2: "Entèvyou ki respekte chòk kliyan an pou anviwon 3 èdtan (nan yon sèl seyans oswa separe an 2 seyans 1 èdtan ak 30 minit chak) ki pwoteje byennèt li pandan y ap ranmase detay klinik esansyèl yo.",
      check3: "Opsyon delè rapid disponib pou odyans ijan ak dat limit tribinal.",
      check4: "Kominikasyon klè dirèkteman ak kabinè w la depi premye kontak rive nan livrezon rapò a.",
      directTitle: "Ou prefere kontakte klinisyèn nan dirèkteman?",
      emailBtn: "Refere yon Kliyan pa Imèl",
      phoneLabel: "Oswa rele dirèkteman: (475) 277-2906",
      cardTitle: "Sa Avoka yo Resevwa",
      cardSub:
        "Dokiman klinik byen òganize ki baze sou estrateji dosye legal ou ak kalandriye odyans ou.",
      deliverables: {
        reportTitle: "Estrikti Rapò Konplè Prè pou Tribinal",
        reportDesc:
          "Istwa sikososyal byen òganize, obsèvasyon klinik ki respekte chòk, rezilta evalyasyon ki valide, ak konklizyon klinik klè pou dosye VAWA, Gwo Difikilte (Hardship), Azil, Viza U oswa Viza T.",
        coordTitle: "Kowòdinasyon Dirèk ak Kabinè Avoka a",
        coordDesc:
          "Kominikasyon fasil ak klinisyèn nou yo depi konfimasyon premye randevou a rive nan livrezon rapò a—an Anglè, Fransè ak Kreyòl Ayisyen oswa avèk entèprèt kowòdone.",
        turnaroundTitle: "Opsyon Delè Nòmal ak Delè Rapid",
        turnaroundDesc:
          "Delè klè pou demann nòmal yo, plis randevou priyoritè ak preparasyon rapò pi vit pou dat limit ijan USCIS oswa tribinal imigrasyon, avèk plan peman ki disponib pou kliyan yo.",
      },
      jumpReferralBtn: "Voye yon Referans Avoka",
    },
    team: {
      eyebrow: "RANKONTRE EKIP NOU AN",
      titleStart: "Ekspètiz klinik ki chita sou",
      titleAccent: "chalè imen ak respè kiltirèl.",
      subtitle:
        "Ekip nou an reyini fòmasyon espesyalize nan chòk ak eksperyans vivan nan plizyè lang ak kilti.",
      mickiName: "Micki Carver, LCSW",
      mickiRole: "Fondatris ak Evalyatris Klinik Prensipal",
      mickiQuote:
        "« Chak moun k ap pase nan yon dosye imigrasyon merite pou istwa l dokimante ak presizyon klinik, diyite ak bon jan swen imen. »",
      mickiBio:
        "Micki dirije Carver Pathways Evaluations ak gwo eksperyans nan evalyasyon chòk, sistèm fanmi ak rapò pou tribinal, an kowòdinasyon sere ak avoka imigrasyon yo.",
      mickiEdu1: "MSW, Fordham University",
      mickiEdu2: "BA, Ohio Wesleyan University",
      mickiPill1: "Evalyasyon Imigrasyon",
      mickiPill2: "TF-CBT",
      mickiPill3: "Evalyasyon & Swen BPD",
      mickiPill4: "Evalyasyon Pwobasyon",
      leylaName: "Leyla Morency, LPC-A",
      leylaBadge: "English · Français · Kreyòl Ayisyen",
      leylaBio:
        "Metriz nan Counseling ak Jistis Kriminèl. Kòm yon imigran ki soti Ayiti li menm, Leyla pote yon gwo konpreyansyon kiltirèl ak anpati nan chak evalyasyon.",
      nikeyaName: "Nikeya Carter, LMSW",
      nikeyaBadge: "TF-CBT · Sante Manman ak Gwosès",
      nikeyaBio:
        "Eksperyans nan pratik prive ak sant swen espesyalize. Li espesyalize nan TF-CBT avèk yon atansyon patikilye pou gwosès ak matènite.",
    },
    faq: {
      eyebrow: "KESYON YO POZE SOUVAN",
      titleStart: "Repons klè anvan",
      titleAccent: "ou fè premye pa a.",
      subtitle: "Tout sa ou pataje pandan konsiltasyon an konfidansyèl epi san presyon.",
      supportTitle: "Ou gen lòt kesyon?",
      supportBody:
        "Rele nou pou yon apèl gratis 15 minit oswa ranpli fòm anliy lan.",
      supportBtn: "Mande Konsiltasyon Gratis",
      items: [
        {
          q: "Kijan pou m kòmanse epi kisa k rive pandan apèl gratis la?",
          a: "Rele nan (475) 277-2906 oswa voye ti fòm ki anba a. Pandan apèl gratis 15 minit la, n ap koute objektif ou, ede w chwazi ant yon sèl seyans 3 èdtan oswa 2 seyans 1 èdtan ak 30 minit chak, revize frè yo, plan peman ak orè yo, epi konfime si w bezwen yon delè rapid.",
        },
        {
          q: "Èske m ka fè evalyasyon sikolojik la anliy?",
          a: "Wi. Ou ka rankontre nou an pèsòn nan biwo Fairfield, CT nou an oswa anliy pa videyo sekirize lakay ou nan Connecticut.",
        },
        {
          q: "Konbyen tan evalyasyon an pran, epi èske gen opsyon rapid?",
          a: "Evalyasyon sikolojik yo pran anviwon 3 èdtan antou; ou ka fè yo nan yon sèl seyans oswa separe yo an 2 seyans ki dire 1 èdtan ak 30 minit chak, epi apre sa nou redije rapò konplè a. Si w gen yon dat limit tribinal oswa dosye k ap pwoche, fè nou konnen—nou ofri opsyon rapid.",
        },
        {
          q: "Èske m dwe gentan gen yon avoka imigrasyon anvan m kontakte nou?",
          a: "Si w gentan gen yon avoka, nou travay dirèkteman avè l. Si w poko gen avoka, ou mèt toujou rele nou pou konsiltasyon gratis la.",
        },
        {
          q: "Èske tout sa m di pandan evalyasyon an rete konfidansyèl?",
          a: "Wi. Sesyon klinik yo konfidansyèl nèt, epi rapò ekri a ale sèlman ba ou menm ak avoka imigrasyon ou otorize a.",
        },
        {
          q: "Ki lang ekip ou a pale?",
          a: "Ekip nou an fè evalyasyon dirèkteman an Anglè, Fransè ak Kreyòl Ayisyen. Pou Panyòl ak lòt lang, nou ka kowòdone yon entèprèt kalifye.",
        },
        {
          q: "Èske nou ofri plan peman pou evalyasyon sikolojik yo?",
          a: "Wi. Nou konprann souvan evalyasyon imigrasyon yo vini an menm tan ak depans avoka ak fanmi, kidonk nou ofri plan peman pou rann pwosesis la pi fasil. Pandan apèl gratis 15 minit la, n ap esplike pri yo klèman ak opsyon plan peman ki disponib yo anvan w pran randevou.",
        },
      ],
    },
    contact: {
      eyebrow: "KONSILTASYON GRATIS AK REFERANS",
      titleStart: "Fè premye pa a",
      titleAccent: "nan yon espas ki an sekirite.",
      body: "Kit w ap chèche yon evalyasyon pou tèt ou oswa w ap refere yon kliyan kòm avoka, nou reponn rapid — anjeneral nan yon jou ouvrab.",
      phoneLabel: "Telefòn (Klike pou rele)",
      emailLabel: "Imèl",
      locationLabel: "Adrès",
      locationValue: "Riverview Plaza, 501 Kings Hwy E, Fairfield, CT 06825 (An pèsòn ak Anliy)",
      cue1: "Apèl gratis 15 minit anvan okenn angajman",
      cue2: "Sesyon an pèsòn oswa pa videyo",
      cue3: "Sipò ak entèprèt pou Panyòl ak lòt lang",
      cue4: "Plan peman disponib pou evalyasyon sikolojik yo",
      toggleClient: "Mwen bezwen yon evalyasyon",
      toggleAttorney: "Mwen se yon avoka imigrasyon",
    },
    location: {
      navLabel: "Adrès biwo a",
      mapAriaLabel:
        "Kat Google Maps ki montre Carver Pathways Evaluations nan Riverview Plaza, 501 Kings Hwy E, Fairfield, CT 06825, USA",
      eyebrow: "KOTE BIWO A YE",
      titleStart: "Vizite biwo kalm nou an",
      titleAccent: "nan Fairfield.",
      body: "Evalyasyon sikolojik an pèsòn yo fèt nan yon espas kalm epi prive nan Riverview Plaza nan Fairfield. Randevou sekirize pa tele-sante disponib tou pou kliyan tout kote nan Connecticut.",
      addressLabel: "Adrès",
      appointmentsLabel: "Sesyon yo",
      appointmentsValue: "An pèsòn sou randevou · Tele-sante (CT)",
      directionsBtn: "Louvri nan Google Maps",
      bookBtn: "Pran yon konsiltasyon",
      mapInteractBtn: "Tape pou eksplore kat la",
      caption: "Riverview Plaza · 501 Kings Hwy E, Fairfield, CT 06825, USA",
    },
    forms: {
      hipaaNotice:
        "Tanpri pa ekri detay klinik sansib nan fòm sa a. N ap pale sou ka w la an prive pandan apèl gratis ou a.",
      attorneyHipaaNotice:
        "Mete inisyal kliyan an oswa yon kòd dosye sèlman — pa janm mete istwa klinik sansib anliy.",
      client: {
        fullNameLabel: "Non Konplè *",
        fullNamePlaceholder: "Non ak siyati w",
        contactLabel: "Telefòn oswa Imèl *",
        contactPlaceholder: "(555) 123-4567 oswa ou@egzanp.com",
        evalTypeLabel: "Kalite Evalyasyon",
        langLabel: "Lang Ou Prefere",
        langOtherLabel: "Ki lòt lang? (si Lòt)",
        langOtherPlaceholder: "egz. Pòtigè, Arab",
        urgencyLabel: "Delè / Ijans",
        deadlineLabel: "Dat Limit Tribinal (Opsyonèl)",
        deadlinePlaceholder: "AAAA-MM-JJ oswa egz. Mwa Jen",
        settingLabel: "Kijan Ou Prefere Rankontre",
        noteLabel: "Ti Nòt pou Orè (Opsyonèl)",
        notePlaceholder: "Ki lè ki pi bon pou nou rele w sèlman",
        submitBtn: "Mande Konsiltasyon Gratis",
        submitting: "N ap voye...",
      },
      attorney: {
        nameLabel: "Non Avoka a *",
        namePlaceholder: "Non konplè avoka a",
        firmLabel: "Kabinè Avoka (Opsyonèl)",
        firmPlaceholder: "Non kabinè a",
        emailLabel: "Imèl Avoka a *",
        emailPlaceholder: "avoka@kabine.com",
        phoneLabel: "Telefòn Avoka (Opsyonèl)",
        phonePlaceholder: "(555) 123-4567",
        initialsLabel: "Inisyal oswa Kòd Kliyan *",
        initialsPlaceholder: "egz. M.R. oswa #402",
        initialsHint: "Inisyal oswa kòd sèlman pou pwoteje konfidansyalite kliyan an.",
        evalTypeLabel: "Kalite Evalyasyon",
        langLabel: "Lang Kliyan an",
        langOtherLabel: "Ki lòt lang kliyan an pale? (si Lòt)",
        langOtherPlaceholder: "egz. Pòtigè, Arab",
        settingLabel: "An Pèsòn oswa Anliy",
        deadlineLabel: "Dat Limit Tribinal (Opsyonèl)",
        deadlinePlaceholder: "AAAA-MM-JJ oswa peryòd",
        expeditedLabel: "Mande tretman rapid (expedited)",
        noteLabel: "Nòt Administratif (Opsyonèl)",
        notePlaceholder: "Nòt orè oswa entèprèt sèlman",
        submitBtn: "Voye Referans Avoka",
        submitting: "N ap voye...",
      },
      options: {
        evalExtreme: "Extreme & Exceptional Hardship",
        evalAsylum: "Azil (Asylum)",
        evalVawa: "VAWA",
        evalUVisa: "Viza U",
        evalTVisa: "Viza T",
        evalNotSure: "Mwen poko sèten",
        evalMultiple: "Plizyè oswa Poko Sèten",
        langEn: "Anglè (English)",
        langFr: "Fransè (Français)",
        langHt: "Kreyòl Ayisyen",
        langEs: "Panyòl (Español — avèk entèprèt)",
        langOther: "Lòt lang (presize)",
        urgStandard: "Delè nòmal",
        urgExpedited: "Bezwen tretman rapid",
        urgDeadline: "Dat tribinal k ap pwoche",
        urgFlexible: "Orè fleksib",
        setEither: "An pèsòn oswa Anliy",
        setInPerson: "An pèsòn (Fairfield, CT)",
        setVirtual: "Tele-sante anliy",
      },
      feedback: {
        clientSuccessTitle: "Nou resevwa demann ou an",
        clientSuccessBody:
          "Mèsi. Yon manm nan ekip klinik nou an ap kontakte w an prive nan yon jou ouvrab pou fikse apèl gratis 15 minit lan.",
        attorneySuccessTitle: "Nou resevwa referans avoka a",
        attorneySuccessBody:
          "Mèsi. N ap kontakte kabinè w la menm jou a oswa jou ouvrab apre a pou kowòdone dosye a.",
        estimatedResponseLabel: "Tan repons estime:",
        estimatedResponse: {
          consultation: "Nan 1 jou ouvrab",
          attorney_referral: "Menm jou a oswa jou ouvrab apre a pou referans avoka",
        },
        offlineNote:
          "Sèvè a pa t disponib nan modèl sa a, donk demann ou an anrejistre lokalman. Tanpri klike anba a pou voye konfimasyon an pa imèl tou.",
        refLabel: "Nimewo Referans:",
        mailtoFollowUp: "Voye pa Imèl Kounye a",
        submitAnother: "Voye yon lòt demann",
        validationBanner: "Tanpri verifye enfòmasyon ki make an wouj yo.",
        errorBannerTitle: "Nou pa t ka voye demann lan",
        networkError: "Nou pa ka voye l kounye a. Rele (475) 277-2906 oswa ekri mickicarver@carverpathways.com.",
        errors: {
          validation_failed: "Tanpri verifye chan ki make yo epi eseye ankò.",
          invalid_json: "Nou pa t ka trete enfòmasyon yo voye a. Tanpri rafrechi paj la epi eseye ankò.",
          payload_too_large: "Demann ou an twò gwo. Tanpri rakousi nòt ou yo epi eseye ankò.",
          request_body_unreadable: "Nou pa t ka li demann ou an. Tanpri verifye koneksyon w lan epi eseye ankò.",
          not_found: "Nou pa t jwenn sèvis anvwa a. Tanpri rele (475) 277-2906 oswa ekri mickicarver@carverpathways.com.",
          method_not_allowed: "Aksyon sa a pa sipòte. Tanpri rafrechi paj la epi eseye ankò.",
          internal_error: "Gen yon erè sèvè ki fèt san atann. Tanpri eseye ankò oswa rele (475) 277-2906.",
          request_error: "Nou pa ka fini demann lan kounye a. Tanpri eseye ankò.",
          invalid_payload: "Fòma demann lan pa valid. Tanpri voye fòm nan ankò.",
          invalid_full_name: "Tanpri antre non konplè w (ant 2 ak 120 karaktè).",
          contact_required: "Tanpri bay yon imèl valid oswa yon nimewo telefòn (omwen 10 chif).",
          invalid_email: "Tanpri antre yon adrès imèl ki valid.",
          invalid_contact_format: "Tanpri antre yon imèl valid oswa yon nimewo telefòn ki gen omwen 10 chif.",
          invalid_evaluation_type: "Tanpri chwazi yon kalite evalyasyon ki valid.",
          unsupported_evaluation_type: "Kalite evalyasyon ou chwazi a pa sipòte.",
          invalid_preferred_language: "Tanpri chwazi yon lang prefere ki valid.",
          unsupported_preferred_language: "Lang prefere ou chwazi a pa sipòte.",
          invalid_language_other: "Nòt sou lòt lang lan dwe ekri an tèks.",
          language_other_too_long: "Deskripsyon lòt lang lan dwe gen 60 karaktè oswa mwens.",
          invalid_urgency: "Tanpri chwazi yon nivo ijans ki valid.",
          unsupported_urgency: "Nivo ijans ou chwazi a pa sipòte.",
          invalid_deadline: "Tanpri antre yon dat limit ki valid oswa yon ti peryòd tan.",
          deadline_too_long: "Dat limit la dwe gen 40 karaktè oswa mwens.",
          invalid_calendar_date: "Tanpri antre yon dat kalandriye ki valid (AAAA-MM-JJ).",
          invalid_appointment_preference: "Tanpri chwazi yon preferans randevou ki valid.",
          unsupported_appointment_preference: "Preferans randevou ou chwazi a pa sipòte.",
          invalid_scheduling_note: "Nòt pou orè a dwe ekri an tèks senp.",
          scheduling_note_too_long:
            "Nòt pou orè a dwe gen 240 karaktè oswa mwens. Tanpri pa mete detay klinik nan fòm anliy sa a — n ap pale sou ka w la an prive pandan apèl gratis ou a.",
          invalid_attorney_name: "Tanpri antre non avoka ki fè referans lan (ant 2 ak 120 karaktè).",
          invalid_firm_name: "Non kabinè avoka a dwe ekri an tèks.",
          firm_name_too_long: "Non kabinè avoka a dwe gen 120 karaktè oswa mwens.",
          invalid_attorney_email: "Tanpri antre yon imèl avoka ki valid.",
          invalid_attorney_phone: "Nimewo telefòn avoka a dwe ekri an tèks.",
          invalid_attorney_phone_format: "Tanpri antre yon nimewo telefòn ki valid ak omwen 10 chif.",
          client_initials_required: "Tanpri antre inisyal kliyan an oswa yon ti kòd dosye (egz. « M.R. » oswa « Dosye #402 »).",
          client_initials_too_long: "Idantifyan kliyan an dwe gen 12 karaktè oswa mwens (sèvi ak inisyal oswa kòd sèlman pou pwoteje konfidansyalite kliyan an).",
          invalid_client_language: "Tanpri chwazi yon lang kliyan ki valid.",
          unsupported_client_language: "Lang kliyan ou chwazi a pa sipòte.",
          invalid_expedited_flag: "Opsyon tretman rapid la dwe vre oswa fo.",
          invalid_preferred_setting: "Tanpri chwazi yon fòma rankont ki valid.",
          unsupported_preferred_setting: "Fòma rankont ou chwazi a pa sipòte.",
          invalid_referral_note: "Nòt referans lan dwe ekri an tèks senp.",
          referral_note_too_long:
            "Nòt administratif la dwe gen 200 karaktè oswa mwens. Tanpri pa mete okenn detay klinik sansib anliy.",
        },
      },
    },
    footer: {
      mission:
        "Evalyasyon sikolojik solid ki respekte chòk pou tribinal imigrasyon — nan Fairfield, CT ak anliy.",
      colLinks: "Lyen Rapid",
      links: {
        why: "Poukisa sa enpòtan",
      },
      colEvals: "Evalyasyon",
      colContact: "Kontak ak Biwo",
      address: "Riverview Plaza, 501 Kings Hwy E, Fairfield, CT 06825",
      hoursNote: "An pèsòn (Fairfield, CT) & Tele-sante",
      copyright: "© 2026 Carver Pathways Evaluations · Fairfield, CT",
      privacyBtn: "Politik Konfidansyalite",
      crisis:
        "Si w nan yon ijans sante mantal, rele oswa voye tèks nan 988, oswa rele 911.",
    },
    privacyModal: {
      title: "Avi sou Konfidansyalite",
      p1: "Carver Pathways Evaluations pwoteje vi prive w epi nou limite enfòmasyon yo mande sou entènèt.",
      li1: "Fòm sa yo mande sèlman enfòmasyon kontak ak orè pou okenn detay klinik sansib pa pase sou entènèt.",
      li2: "Tout istwa klinik ak dokiman yo rete konfidansyèl nèt epi yo pale sou yo sèlman nan sesyon prive.",
      li3: "Rapò ekri yo ale sèlman ba ou menm ak avoka imigrasyon ou bay otorizasyon an.",
      p2: "Kesyon sou konfidansyalite? Rele Micki Carver, LCSW nan (475) 277-2906 oswa ekri mickicarver@carverpathways.com.",
    },
  },

  es: {
    meta: {
      title: "Carver Pathways Evaluations | Evaluaciones Psicológicas de Inmigración (Fairfield, CT y Virtual)",
      description:
        "Evaluaciones psicológicas rigurosas e informadas en trauma para casos de Dificultad Extrema, Asilo, VAWA, Visa U y Visa T en Fairfield, CT y en línea (con coordinación de intérprete en español).",
    },
    a11y: {
      skipToMain: "Saltar al contenido principal",
      openMenu: "Abrir menú de navegación",
      closeMenu: "Cerrar menú de navegación",
      selectLanguage: "Seleccionar idioma",
      closeModal: "Cerrar política de privacidad",
    },
    brand: {
      name: "Carver Pathways",
      sub: "EVALUATIONS",
    },
    nav: {
      process: "Proceso",
      evaluations: "Evaluaciones",
      forAttorneys: "Para Abogados",
      ourTeam: "Equipo",
      faq: "Preguntas",
      cta: "Consulta Gratuita",
    },
    hero: {
      eyebrow: "FAIRFIELD, CT · CITAS PRESENCIALES Y VIRTUALES",
      titleStart: "Evaluaciones psicológicas compasivas,",
      titleAccent: "diseñadas para la corte de inmigración.",
      subtitle:
        "Evaluaciones clínicas rigurosas e informadas en trauma para casos de VAWA, Dificultad Extrema, Asilo, Visa U y Visa T, en un espacio seguro y libre de juicios.",
      ctaPrimary: "Agendar Consulta Gratuita",
      ctaSecondary: "Referencia de Abogado",
      trust1: "Consulta telefónica gratuita de 15 min",
      trust2: "Evaluaciones urgentes disponibles",
      trust3: "100% confidencial y sensible al trauma",
      portraitName: "Micki Carver, LCSW",
      portraitRole: "Fundadora y Evaluadora Clínica Principal",
      floatingBadge: "Virtual y Presencial · Inglés, Francés y Criollo Haitiano (Español con intérprete)",
    },
    trustStrip: {
      p1Title: "Clínicas con Licencia",
      p1Sub: "LCSW · LMSW · LPC-A",
      p2Title: "Certificación TF-CBT y Trauma",
      p2Sub: "Atención informada en trauma",
      p3Title: "Informes Listos para la Corte",
      p3Sub: "Estructurados para abogados",
      p4Title: "Presencial y Telesalud",
      p4Sub: "Fairfield, CT y sesiones virtuales",
      p5Title: "Equipo Multilingüe",
      p5Sub: "Inglés · Francés · Criollo (Español mediante intérprete)",
    },
    why: {
      eyebrow: "POR QUÉ ES IMPORTANTE",
      titleStart: "Los casos de inmigración son historias humanas.",
      titleAccent: "Ayudamos a que la corte escuche la suya.",
      body: "El proceso legal suele dejar poco espacio para explicar todo lo que una persona o familia ha vivido. Una evaluación psicológica minuciosa cierra esa brecha, brindando a los jueces y oficiales de inmigración un informe clínico claro y fundamentado.",
      card1Title: "Un Espacio Seguro y Sin Juicios",
      card1Body:
        "Evaluadoras capacitadas en TF-CBT que guían conversaciones difíciles con dignidad, humildad cultural y cuidado humano.",
      card2Title: "Documentación Clínica Sólida",
      card2Body:
        "Valoraciones integrales que cubren historia personal, familiar, médica, laboral y de salud mental con rigor clínico.",
      card3Title: "Coordinación Directa con Su Abogado",
      card3Body:
        "Informes escritos estructurados con claridad para respaldar la estrategia legal de su equipo ante la corte de inmigración.",
    },
    process: {
      eyebrow: "CÓMO FUNCIONA",
      titleStart: "Un camino claro en tres pasos",
      titleAccent: "desde su llamada hasta el informe final.",
      subtitle:
        "Saber qué esperar reduce la ansiedad. Así acompañamos a cada persona y a su equipo legal de principio a fin.",
      s1Num: "01 · PASO UNO",
      s1Title: "Consulta Telefónica Gratuita",
      s1Body:
        "Hable sin costo con nuestro equipo para revisar su caso, confirmar el formato de sesión, conocer los honorarios y planes de pago, y verificar si requiere entrega acelerada.",
      s2Num: "02 · PASO DOS",
      s2Title: "Sesión de Evaluación Clínica",
      s2Body:
        "Reúnase en privado con su evaluadora licenciada — en persona en Fairfield, CT o virtualmente — durante unas 3 horas en total, en una sola sesión o dividida en 2 sesiones de 1 hora y 30 minutos cada una.",
      s3Num: "03 · PASO TRES",
      s3Title: "Informe Escrito Completo",
      s3Body:
        "Integramos nuestros hallazgos clínicos en una evaluación detallada y lista para la corte, entregada directamente a usted y a su abogado.",
      calloutText:
        "¿Necesita un informe acelerado para una fecha límite en la corte? Indíquelo durante su consulta gratuita.",
      calloutBtn: "Consultar Disponibilidad",
    },
    evaluations: {
      eyebrow: "TIPOS DE EVALUACIONES DE INMIGRACIÓN",
      titleStart: "Evaluaciones clínicas enfocadas",
      titleAccent: "en cinco vías migratorias.",
      subtitle:
        "Seleccione una categoría para conocer qué documenta la evaluación clínica y cómo respalda su petición.",
      tabLabel: "Categorías de Evaluación",
      whatItCovers: "Quién completa la evaluación y enfoque clínico",
      ctaPrefix: "¿No sabe qué evaluación aplica a su caso?",
      ctaLink: "Reservar una consulta gratuita →",
      items: {
        "extreme-hardship": {
          title: "Dificultad Extrema y Excepcional",
          tag: "Perdones (Waivers) · Familiares Calificados",
          desc: "Explica el daño físico, mental o emocional significativo que enfrentaría un familiar ciudadano estadounidense o residente permanente legal si se separara de su ser querido o tuviera que reubicarse.",
          note: "Se realiza con el familiar calificado ciudadano estadounidense o residente permanente en EE. UU.",
        },
        asylum: {
          title: "Asilo",
          tag: "Persecución y Temor de Regreso",
          desc: "Documenta el impacto psicológico duradero de la opresión, privación o persecución por raza, religión, nacionalidad, opinión política o grupo social, respaldando el temor fundado de regreso.",
          note: "Evalúa síntomas de trauma como TEPT, ansiedad y depresión vinculados a la persecución vivida.",
        },
        vawa: {
          title: "VAWA",
          tag: "Ley de Violencia Contra la Mujer",
          desc: "Ofrece una evaluación segura y sensible al trauma para sobrevivientes de abuso mental, emocional o físico por parte de un cónyuge o familiar ciudadano o residente que solicitan estatus independiente.",
          note: "Conducida a su propio ritmo, priorizando la confidencialidad y el bienestar emocional.",
        },
        "u-visa": {
          title: "Visa U",
          tag: "Sobrevivientes de Crímenes",
          desc: "Evalúa el trauma físico o psicológico sustancial sufrido por víctimas de delitos calificados cometidos en Estados Unidos para respaldar su petición de Visa U.",
          note: "Documenta la gravedad clínica de los síntomas y su impacto en la vida diaria.",
        },
        "t-visa": {
          title: "Visa T",
          tag: "Sobrevivientes de Trata de Personas",
          desc: "Documenta el trauma psicológico severo experimentado por sobrevivientes de trata humana que fueron forzados, coaccionados o engañados hacia los Estados Unidos.",
          note: "Elaborada con especial sensibilidad hacia la coerción, la seguridad y la recuperación.",
        },
      },
    },
    attorneys: {
      eyebrow: "PARA ABOGADOS DE INMIGRACIÓN",
      titleStart: "Evaluaciones listas para la corte",
      titleAccent: "en las que su firma puede confiar.",
      subtitle:
        "Colaboramos directamente con firmas de derecho migratorio en Connecticut para entregar evaluaciones clínicas sólidas a tiempo, presencialmente en Fairfield o mediante telesalud.",
      check1: "Evaluaciones clínicas exhaustivas redactadas por profesionales con licencia (LCSW, LMSW, LPC-A).",
      check2: "Entrevistas informadas en trauma de aproximadamente 3 horas (en una sesión o divididas en 2 sesiones de 1 hora y 30 minutos cada una) que protegen el bienestar del cliente y recogen el detalle clínico esencial.",
      check3: "Entrega acelerada disponible para audiencias urgentes y fechas límite de presentación.",
      check4: "Comunicación fluida con su firma desde la admisión hasta la entrega del informe final.",
      directTitle: "¿Prefiere contacto directo con la clínica?",
      emailBtn: "Referir Cliente por Correo",
      phoneLabel: "O llame directamente: (475) 277-2906",
      cardTitle: "Lo que reciben los abogados",
      cardSub:
        "Entregables clínicos estructurados en torno a su estrategia legal y calendario de audiencias.",
      deliverables: {
        reportTitle: "Estructura de informe integral lista para la corte",
        reportDesc:
          "Historia psicosocial organizada, observaciones clínicas informadas en trauma, hallazgos de evaluación validados y conclusiones clínicas claras para casos de VAWA, Dificultad Extrema, Asilo, Visa U o Visa T.",
        coordTitle: "Coordinación directa con su firma legal",
        coordDesc:
          "Comunicación fluida con nuestras profesionales desde la confirmación de ingreso hasta la entrega del informe—con evaluaciones en inglés, francés y criollo haitiano o intérpretes coordinados.",
        turnaroundTitle: "Opciones de entrega estándar y acelerada",
        turnaroundDesc:
          "Plazos predecibles para peticiones de rutina, además de programación prioritaria y preparación acelerada de informes para fechas urgentes de USCIS o corte de inmigración, con planes de pago disponibles para clientes.",
      },
      jumpReferralBtn: "Enviar una Referencia de Abogado",
    },
    team: {
      eyebrow: "CONOZCA A NUESTRAS EVALUADORAS",
      titleStart: "Rigor clínico guiado por",
      titleAccent: "calidez y humildad cultural.",
      subtitle:
        "Nuestro equipo combina formación especializada en trauma con una profunda comprensión multilingüe y multicultural.",
      mickiName: "Micki Carver, LCSW",
      mickiRole: "Fundadora y Evaluadora Clínica Principal",
      mickiQuote:
        "“Cada persona que atraviesa un caso de inmigración merece que su historia sea documentada con precisión clínica, dignidad y verdadero cuidado humano.”",
      mickiBio:
        "Micki dirige Carver Pathways Evaluations con amplia trayectoria en evaluación del trauma, sistemas familiares e informes periciales para corte, colaborando de cerca con abogados de inmigración.",
      mickiEdu1: "MSW, Fordham University",
      mickiEdu2: "BA, Ohio Wesleyan University",
      mickiPill1: "Evaluaciones de Inmigración",
      mickiPill2: "TF-CBT",
      mickiPill3: "Evaluación y Tratamiento TLP",
      mickiPill4: "Evaluaciones de Libertad Condicional",
      leylaName: "Leyla Morency, LPC-A",
      leylaBadge: "English · Français · Kreyòl Ayisyen",
      leylaBio:
        "Maestría en Consejería y Justicia Penal. Como inmigrante originaria de Haití, Leyla aporta profunda humildad cultural y empatía a cada evaluación.",
      nikeyaName: "Nikeya Carter, LMSW",
      nikeyaBadge: "TF-CBT · Enfoque Materno y Perinatal",
      nikeyaBio:
        "Experiencia en práctica privada y centros de trastornos concurrentes. Especializada en Terapia Cognitivo-Conductual Enfocada en Trauma con dedicación al embarazo y la maternidad.",
    },
    faq: {
      eyebrow: "PREGUNTAS FRECUENTES",
      titleStart: "Respuestas claras antes",
      titleAccent: "de dar su primer paso.",
      subtitle: "Todo lo que comparta en su consulta es confidencial y sin presiones.",
      supportTitle: "¿Aún tiene dudas?",
      supportBody:
        "Llámenos para una consulta telefónica gratuita de 15 minutos o envíe su solicitud en línea.",
      supportBtn: "Solicitar Consulta Gratuita",
      items: [
        {
          q: "¿Cómo empiezo y qué ocurre durante la consulta telefónica gratuita?",
          a: "Llámenos al (475) 277-2906 o envíe el breve formulario abajo. En su llamada gratuita de 15 minutos escuchamos sus objetivos, elegimos entre una sesión de 3 horas o 2 sesiones de 1 hora y 30 minutos cada una, revisamos honorarios, planes de pago y horarios, y confirmamos si necesita entrega acelerada.",
        },
        {
          q: "¿Puedo realizar mi evaluación psicológica de manera virtual?",
          a: "Sí. Puede reunirse con su evaluadora en persona en nuestra oficina de Fairfield, CT o virtualmente por telesalud segura desde su hogar en Connecticut.",
        },
        {
          q: "¿Cuánto tiempo toma la evaluación y ofrecen informes urgentes?",
          a: "Las evaluaciones psicológicas toman alrededor de 3 horas en total y pueden realizarse en una sesión o dividirse en 2 sesiones de 1 hora y 30 minutos cada una, seguidas por la redacción completa del informe. Si usted o su abogado tienen una audiencia o fecha límite cercana, ofrecemos opciones de entrega acelerada.",
        },
        {
          q: "¿Necesito tener un abogado de inmigración antes de contactar a Carver Pathways?",
          a: "Si ya cuenta con abogado, coordinamos directamente con su equipo legal. Si aún busca representación, también puede llamarnos para una consulta gratuita.",
        },
        {
          q: "¿Es confidencial todo lo que comparto durante la evaluación?",
          a: "Sí. Sus sesiones clínicas son estrictamente confidenciales y los informes escritos solo se comparten con usted y el abogado que usted autorice.",
        },
        {
          q: "¿Qué idiomas ofrece su equipo y cómo funciona el español?",
          a: "Nuestras clínicas realizan evaluaciones directamente en inglés, francés y criollo haitiano. Para evaluaciones en español y otros idiomas, coordinamos con gusto un intérprete profesional calificado para que usted se exprese con total seguridad.",
        },
        {
          q: "¿Ofrecen planes de pago para las evaluaciones psicológicas?",
          a: "Sí. Sabemos que las evaluaciones de inmigración suelen coincidir con gastos legales y familiares, por lo que ofrecemos planes de pago para facilitar el proceso. Durante su llamada gratuita de 15 minutos, revisaremos los honorarios con total transparencia y las opciones de plan de pago antes de programar su cita.",
        },
      ],
    },
    contact: {
      eyebrow: "CONSULTA GRATUITA Y REFERENCIAS",
      titleStart: "Dé el primer paso",
      titleAccent: "en un espacio seguro.",
      body: "Ya sea que busque una evaluación personal o refiera a un cliente de su firma legal, respondemos con prontitud — normalmente en un día hábil.",
      phoneLabel: "Teléfono (Tocar para llamar)",
      emailLabel: "Correo electrónico",
      locationLabel: "Ubicación",
      locationValue: "Riverview Plaza, 501 Kings Hwy E, Fairfield, CT 06825 (Presencial y Virtual)",
      cue1: "Consulta telefónica gratuita de 15 minutos sin compromiso",
      cue2: "Citas presenciales en Fairfield y por telesalud",
      cue3: "Evaluaciones en español coordinadas con intérprete profesional",
      cue4: "Planes de pago disponibles para evaluaciones psicológicas",
      toggleClient: "Busco una evaluación",
      toggleAttorney: "Soy abogado de inmigración",
    },
    location: {
      navLabel: "Ubicación de la oficina",
      mapAriaLabel:
        "Mapa de Google que muestra Carver Pathways Evaluations en Riverview Plaza, 501 Kings Hwy E, Fairfield, CT 06825, USA",
      eyebrow: "UBICACIÓN DE LA OFICINA",
      titleStart: "Visite nuestra tranquila",
      titleAccent: "oficina en Fairfield.",
      body: "Las evaluaciones psicológicas presenciales se realizan en un entorno tranquilo y privado en Riverview Plaza, Fairfield. También ofrecemos citas seguras por telesalud para clientes en todo Connecticut.",
      addressLabel: "Dirección",
      appointmentsLabel: "Modalidades",
      appointmentsValue: "Presencial con cita previa · Telesalud (CT)",
      directionsBtn: "Abrir en Google Maps",
      bookBtn: "Agendar consulta",
      mapInteractBtn: "Toca el mapa para moverlo",
      caption: "Riverview Plaza · 501 Kings Hwy E, Fairfield, CT 06825, USA",
    },
    forms: {
      hipaaNotice:
        "Por favor, no incluya detalles clínicos sensibles en este formulario. Conversaremos sobre su caso en privado durante su consulta telefónica gratuita.",
      attorneyHipaaNotice:
        "Use únicamente iniciales del cliente o un código interno — nunca incluya historial clínico sensible en este formulario en línea.",
      client: {
        fullNameLabel: "Nombre completo *",
        fullNamePlaceholder: "Su nombre completo",
        contactLabel: "Teléfono o Correo electrónico *",
        contactPlaceholder: "(555) 123-4567 o usted@ejemplo.com",
        evalTypeLabel: "Tipo de evaluación",
        langLabel: "Idioma preferido",
        langOtherLabel: "Especificar idioma (si es Otro)",
        langOtherPlaceholder: "ej., Portugués, Árabe",
        urgencyLabel: "Plazo / Urgencia",
        deadlineLabel: "Fecha límite de corte o trámite (Opcional)",
        deadlinePlaceholder: "AAAA-MM-DD o ej., Mediados de junio",
        settingLabel: "Preferencia de cita",
        noteLabel: "Nota breve de horario (Opcional)",
        notePlaceholder: "Solo mejores horarios para llamarle",
        submitBtn: "Solicitar Consulta Telefónica Gratuita",
        submitting: "Enviando solicitud...",
      },
      attorney: {
        nameLabel: "Nombre del abogado *",
        namePlaceholder: "Nombre completo del abogado",
        firmLabel: "Firma legal (Opcional)",
        firmPlaceholder: "Nombre de la firma",
        emailLabel: "Correo del abogado *",
        emailPlaceholder: "abogado@firma.com",
        phoneLabel: "Teléfono del abogado (Opcional)",
        phonePlaceholder: "(555) 123-4567",
        initialsLabel: "Iniciales o código del cliente *",
        initialsPlaceholder: "ej., M.R. o #402",
        initialsHint: "Solo iniciales o código interno para proteger la confidencialidad.",
        evalTypeLabel: "Tipo de evaluación",
        langLabel: "Idioma del cliente",
        langOtherLabel: "Especificar idioma del cliente (si es Otro)",
        langOtherPlaceholder: "ej., Portugués, Árabe",
        settingLabel: "Modalidad preferida",
        deadlineLabel: "Fecha límite de corte (Opcional)",
        deadlinePlaceholder: "AAAA-MM-DD o plazo",
        expeditedLabel: "Solicitar entrega acelerada",
        noteLabel: "Nota administrativa (Opcional)",
        notePlaceholder: "Solo notas de agenda o coordinación de intérprete",
        submitBtn: "Enviar Referencia de Abogado",
        submitting: "Enviando referencia...",
      },
      options: {
        evalExtreme: "Dificultad Extrema y Excepcional",
        evalAsylum: "Asilo",
        evalVawa: "VAWA",
        evalUVisa: "Visa U",
        evalTVisa: "Visa T",
        evalNotSure: "Aún no estoy seguro(a)",
        evalMultiple: "Múltiple o por definir",
        langEn: "Inglés (English)",
        langFr: "Francés (Français)",
        langHt: "Criollo Haitiano (Kreyòl Ayisyen)",
        langEs: "Español (coordinado con intérprete)",
        langOther: "Otro (especificar)",
        urgStandard: "Plazo estándar",
        urgExpedited: "Se necesita entrega acelerada",
        urgDeadline: "Próxima fecha límite o audiencia",
        urgFlexible: "Horario flexible",
        setEither: "Presencial o Virtual",
        setInPerson: "Presencial (Fairfield, CT)",
        setVirtual: "Telesalud virtual",
      },
      feedback: {
        clientSuccessTitle: "Solicitud de consulta recibida",
        clientSuccessBody:
          "Gracias. Un miembro de nuestro equipo clínico se comunicará en privado dentro de un día hábil para coordinar su consulta gratuita de 15 minutos.",
        attorneySuccessTitle: "Referencia de abogado recibida",
        attorneySuccessBody:
          "Gracias. Nos comunicaremos con su firma el mismo día o al siguiente día hábil para coordinar la admisión.",
        estimatedResponseLabel: "Tiempo estimado de respuesta:",
        estimatedResponse: {
          consultation: "Dentro de 1 día hábil",
          attorney_referral: "El mismo día o el siguiente día hábil para referencias legales",
        },
        offlineNote:
          "El servidor en vivo no está disponible en esta vista estática, por lo que su solicitud se guardó localmente. Por favor envíe también su confirmación por correo abajo.",
        refLabel: "Número de referencia:",
        mailtoFollowUp: "Enviar por Correo Ahora",
        submitAnother: "Enviar otra solicitud",
        validationBanner: "Por favor revise los campos resaltados abajo.",
        errorBannerTitle: "No se pudo completar su solicitud",
        networkError: "No se pudo enviar en este momento. Llame al (475) 277-2906 o escriba a mickicarver@carverpathways.com.",
        errors: {
          validation_failed: "Por favor revise los campos resaltados e intente nuevamente.",
          invalid_json: "No se pudieron procesar los datos enviados. Recargue la página e intente nuevamente.",
          payload_too_large: "Su envío supera el tamaño permitido. Reduzca sus notas e intente nuevamente.",
          request_body_unreadable: "No pudimos leer su solicitud. Verifique su conexión e intente nuevamente.",
          not_found: "No se encontró el servicio de envío. Llame al (475) 277-2906 o escriba a mickicarver@carverpathways.com.",
          method_not_allowed: "Esta acción no es compatible. Recargue la página e intente nuevamente.",
          internal_error: "Ocurrió un error inesperado en el servidor. Intente nuevamente o llame al (475) 277-2906.",
          request_error: "No se pudo completar la solicitud en este momento. Intente nuevamente.",
          invalid_payload: "Formato de solicitud inválido. Por favor envíe el formulario nuevamente.",
          invalid_full_name: "Por favor ingrese su nombre completo (entre 2 y 120 caracteres).",
          contact_required: "Por favor proporcione un correo electrónico válido o un número de teléfono (al menos 10 dígitos).",
          invalid_email: "Por favor ingrese una dirección de correo electrónico válida.",
          invalid_contact_format: "Por favor ingrese un correo electrónico válido o un número de teléfono de al menos 10 dígitos.",
          invalid_evaluation_type: "Por favor seleccione un tipo de evaluación válido.",
          unsupported_evaluation_type: "El tipo de evaluación seleccionado no es compatible.",
          invalid_preferred_language: "Por favor seleccione un idioma preferido válido.",
          unsupported_preferred_language: "El idioma preferido seleccionado no es compatible.",
          invalid_language_other: "La nota del idioma debe ser texto.",
          language_other_too_long: "La descripción de otro idioma debe tener 60 caracteres o menos.",
          invalid_urgency: "Por favor seleccione un nivel de urgencia válido.",
          unsupported_urgency: "El nivel de urgencia seleccionado no es compatible.",
          invalid_deadline: "Por favor ingrese una fecha límite válida o un plazo breve.",
          deadline_too_long: "La fecha límite debe tener 40 caracteres o menos.",
          invalid_calendar_date: "Por favor ingrese una fecha de calendario válida (AAAA-MM-DD).",
          invalid_appointment_preference: "Por favor seleccione una preferencia de cita válida.",
          unsupported_appointment_preference: "La preferencia de cita seleccionada no es compatible.",
          invalid_scheduling_note: "La nota de horario debe ser texto simple.",
          scheduling_note_too_long:
            "La nota de horario debe tener 240 caracteres o menos. Por favor no incluya historial clínico detallado en este formulario en línea — conversaremos sobre su caso en privado durante su consulta telefónica gratuita.",
          invalid_attorney_name: "Por favor ingrese el nombre del abogado que refiere (entre 2 y 120 caracteres).",
          invalid_firm_name: "El nombre de la firma legal debe ser texto.",
          firm_name_too_long: "El nombre de la firma legal debe tener 120 caracteres o menos.",
          invalid_attorney_email: "Por favor ingrese un correo electrónico válido del abogado.",
          invalid_attorney_phone: "El teléfono del abogado debe ser texto.",
          invalid_attorney_phone_format: "Por favor ingrese un número de teléfono válido con al menos 10 dígitos.",
          client_initials_required: "Por favor ingrese las iniciales del cliente o un código de expediente breve (ej., «M.R.» o «Cliente #402»).",
          client_initials_too_long: "El identificador del cliente debe tener 12 caracteres o menos (use solo iniciales o un código interno para proteger la confidencialidad).",
          invalid_client_language: "Por favor seleccione un idioma del cliente válido.",
          unsupported_client_language: "El idioma del cliente seleccionado no es compatible.",
          invalid_expedited_flag: "La opción de entrega acelerada debe ser verdadera o falsa.",
          invalid_preferred_setting: "Por favor seleccione una modalidad preferida válida.",
          unsupported_preferred_setting: "La modalidad preferida seleccionada no es compatible.",
          invalid_referral_note: "La nota de referencia debe ser texto simple.",
          referral_note_too_long:
            "La nota administrativa debe tener 200 caracteres o menos. Por favor no incluya detalles clínicos sensibles en línea.",
        },
      },
    },
    footer: {
      mission:
        "Evaluaciones psicológicas rigurosas e informadas en trauma para corte de inmigración — en Fairfield, CT y virtualmente.",
      colLinks: "Enlaces Rápidos",
      links: {
        why: "Por qué importa",
      },
      colEvals: "Evaluaciones",
      colContact: "Contacto y Ubicación",
      address: "Riverview Plaza, 501 Kings Hwy E, Fairfield, CT 06825",
      hoursNote: "Presencial (Fairfield, CT) y Telesalud",
      copyright: "© 2026 Carver Pathways Evaluations · Fairfield, CT",
      privacyBtn: "Política de Privacidad",
      crisis:
        "Si está experimentando una emergencia de salud mental, llame o envíe un texto al 988 o marque el 911.",
    },
    privacyModal: {
      title: "Aviso de Privacidad y Confidencialidad",
      p1: "Carver Pathways Evaluations respeta su privacidad y limita estrictamente los datos recopilados en línea.",
      li1: "Los formularios de este sitio solicitan únicamente datos básicos de contacto y agenda para evitar transmitir información clínica sensible por internet.",
      li2: "Su historial clínico y testimonios se tratan exclusivamente en consultas clínicas privadas y confidenciales.",
      li3: "Los informes psicológicos escritos solo se entregan a usted y al abogado de inmigración que usted autorice.",
      p2: "¿Preguntas sobre privacidad? Llame a Micki Carver, LCSW al (475) 277-2906 o escriba a mickicarver@carverpathways.com.",
    },
  },
};

let currentLang = "en";

/**
 * Returns the currently active UI language code.
 */
export function getCurrentLanguage() {
  return currentLang;
}

/**
 * Resolves a dot-separated translation key against the active language dictionary,
 * falling back cleanly to English if a key is missing.
 */
export function getTranslation(lang, keyPath) {
  const dict = I18N_DICTIONARIES[lang] || I18N_DICTIONARIES.en;
  const fallback = I18N_DICTIONARIES.en;

  const lookup = (source) =>
    keyPath.split(".").reduce((acc, part) => {
      if (acc && Object.prototype.hasOwnProperty.call(acc, part)) {
        return acc[part];
      }
      return undefined;
    }, source);

  const value = lookup(dict);
  return value !== undefined ? value : lookup(fallback);
}

/**
 * Applies translations across the document for all [data-i18n], [data-i18n-placeholder],
 * and [data-i18n-aria-label] attributes, and updates <html lang> and page metadata.
 */
export function applyTranslations(lang) {
  const resolvedLang = I18N_DICTIONARIES[lang] ? lang : "en";
  currentLang = resolvedLang;
  document.documentElement.lang = resolvedLang;

  const title = getTranslation(resolvedLang, "meta.title");
  if (typeof title === "string") {
    document.title = title;
  }
  const metaDesc = document.querySelector('meta[name="description"]');
  const desc = getTranslation(resolvedLang, "meta.description");
  if (metaDesc && typeof desc === "string") {
    metaDesc.setAttribute("content", desc);
  }

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    const text = getTranslation(resolvedLang, key);
    if (typeof text === "string") {
      el.textContent = text;
    }
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    const text = getTranslation(resolvedLang, key);
    if (typeof text === "string") {
      el.setAttribute("placeholder", text);
    }
  });

  document.querySelectorAll("[data-i18n-aria-label]").forEach((el) => {
    const key = el.getAttribute("data-i18n-aria-label");
    const text = getTranslation(resolvedLang, key);
    if (typeof text === "string") {
      el.setAttribute("aria-label", text);
    }
  });

  return resolvedLang;
}
