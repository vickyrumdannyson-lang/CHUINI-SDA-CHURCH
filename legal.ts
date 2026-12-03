// Imetengenezwa kutoka kurasa za Faragha na Masharti (index.html / terms.html). Inasomeka ndani ya app bila mtandao.
export type LegalBlock = ['p', string] | ['li', string] | ['row', string, string] | ['contact'];
export type LegalDoc = { title: string; updated: string; intro?: string[]; sections: { h: string; b: LegalBlock[] }[] };
export const LEGAL: Record<'privacy' | 'terms', Record<'sw' | 'en', LegalDoc>> = {
 "privacy": {
  "sw": {
   "title": "Sera ya Faragha",
   "updated": "Programu ya Chuini SDA Church (Zanzibar) · Imesasishwa: 30 Novemba 2026",
   "sections": [
    {
     "h": "1. Taarifa tunazokusanya",
     "b": [
      [
       "row",
       "Akaunti",
       "Jina kamili, barua pepe, nenosiri (linahifadhiwa kwa njia ya usimbaji, hatuwezi kulisoma)."
      ],
      [
       "row",
       "Wasifu (hiari)",
       "Namba ya simu, jinsia, mwaka wa kuzaliwa, mahali unapoishi, hali ya ndoa, hali ya shule/kazi na kazi yako, aina ya ushirika (mshiriki wa Chuini, wa Shule ya Sabato, au mgeni), na picha ya wasifu."
      ],
      [
       "row",
       "Maombi na ushuhuda",
       "Maandishi unayotuma, jina (hiari), na kama ni ombi la wazi au la siri."
      ],
      [
       "row",
       "Mazungumzo",
       "Ujumbe unaotuma na kupokea kwenye kipengele cha mazungumzo na viongozi wa idara, pamoja na muda wa kutuma."
      ],
      [
       "row",
       "Taarifa za sadaka",
       "Aina na kiasi cha sadaka (zaka, sadaka, majengo n.k.), akaunti uliyotumia, namba ya muamala, tarehe na hali (inasubiri, imethibitishwa, imekataliwa). Programu haihamishi pesa; unalipa kwa benki au simu nje ya programu, kisha unarekodi hapa."
      ],
      [
       "row",
       "Arifa",
       "Kitambulisho cha simu kinachotumika kutuma arifa (notification token) na historia ya arifa zako ndani ya programu."
      ],
      [
       "row",
       "Ripoti za hitilafu",
       "App ikiharibika, inaweza kutuma ujumbe wa kiufundi wa kosa, toleo la app, aina ya simu na kitambulisho cha akaunti (ikiwa umeingia). Hakuna maudhui yako ya kibinafsi yanayotumwa kwa makusudi."
      ],
      [
       "row",
       "Kwenye simu yako tu",
       "Lugha, mwonekano, ukubwa wa herufi na picha ya mandhari uliyochagua. Hizi hazitumwi kwa seva."
      ],
      [
       "p",
       "Hatukusanyi mahali halisi unapotembea (GPS), orodha ya mawasiliano yako, wala hatuuzi taarifa zako kwa yeyote."
      ]
     ]
    },
    {
     "h": "2. Kwa nini tunazikusanya",
     "b": [
      [
       "li",
       "Kukuwezesha kuingia na kutumia programu."
      ],
      [
       "li",
       "Kusaidia viongozi wa kanisa kuwahudumia na kuwasimamia washiriki kichungaji."
      ],
      [
       "li",
       "Kupokea na kuthibitisha taarifa za sadaka, na kutunza kumbukumbu za fedha za kanisa."
      ],
      [
       "li",
       "Kukutumia matangazo na arifa muhimu za kanisa."
      ]
     ]
    },
    {
     "h": "3. Nani anaona nini",
     "b": [
      [
       "li",
       "Wewe: unaona taarifa zako zote."
      ],
      [
       "li",
       "Viongozi wa kanisa (kiongozi wa idara, msimamizi, msimamizi mkuu): wanaona wasifu wa washiriki na maombi ya siri. Viongozi walioteuliwa kwa idara fulani na wasimamizi wanaona mazungumzo kati yako na idara hiyo; watumiaji wengine hawayaoni."
      ],
      [
       "li",
       "Muhazini na wasimamizi: wanaona taarifa za sadaka. Washiriki wengine hawaoni sadaka yako."
      ],
      [
       "li",
       "Watumiaji wote: wanaona matangazo, ratiba, viongozi wa kanisa na maombi ya wazi yaliyoidhinishwa. Picha ya wasifu na jina vinaweza kuonekana kwa wengine pale programu inapoyaonyesha."
      ]
     ]
    },
    {
     "h": "4. Huduma za wengine tunazotumia",
     "b": [
      [
       "li",
       "Supabase — kuhifadhi akaunti, hifadhidata na mafaili (picha na PDF)."
      ],
      [
       "li",
       "Google Firebase Cloud Messaging — kufikisha arifa kwenye simu yako. Hupokea kitambulisho cha simu na maandishi ya arifa."
      ],
      [
       "li",
       "GitHub — kusambaza faili la programu. Haipokei taarifa zako binafsi."
      ],
      [
       "p",
       "Huduma hizi zinaweza kuhifadhi taarifa nje ya Tanzania. Tunachukua hatua za kawaida za usalama (usimbaji wa mawasiliano, udhibiti wa nani anaona nini kwenye hifadhidata)."
      ]
     ]
    },
    {
     "h": "5. Muda wa kuhifadhi na kufuta",
     "b": [
      [
       "li",
       "Taarifa zako zinahifadhiwa ukiendelea kuwa na akaunti."
      ],
      [
       "li",
       "Unaweza kufuta akaunti yako wakati wowote: Zaidi → Akaunti Yangu → Futa akaunti yangu. Akaunti na wasifu wako vinafutwa."
      ],
      [
       "li",
       "Kumbukumbu za sadaka zinaweza kubaki kwa muda ili kanisa litimize uwajibikaji wa kifedha, na zinaweza kubaki na jina lililorekodiwa wakati wa sadaka."
      ],
      [
       "li",
       "Kwa maombi ya kufuta taarifa zaidi, wasiliana nasi (aya ya 8)."
      ]
     ]
    },
    {
     "h": "6. Haki zako",
     "b": [
      [
       "p",
       "Unaweza kuona na kusahihisha taarifa zako (Akaunti Yangu), kuomba nakala yake, kupinga matumizi fulani, na kuomba kufutwa, kwa mujibu wa Sheria ya Ulinzi wa Taarifa Binafsi ya Tanzania (2022) na sheria nyingine zinazohusika."
      ]
     ]
    },
    {
     "h": "7. Watoto",
     "b": [
      [
       "p",
       "Watoto walio chini ya miaka 18 wanashauriwa kujisajili kwa ufahamu na idhini ya mzazi au mlezi. Watoto walio chini ya miaka 13 hawapaswi kujisajili peke yao. Mzazi au mlezi anaweza kuomba kufutwa kwa taarifa za mtoto wake."
      ]
     ]
    },
    {
     "h": "8. Mawasiliano",
     "b": [
      [
       "p",
       "Kwa maswali au maombi kuhusu taarifa zako:"
      ],
      [
       "contact"
      ]
     ]
    },
    {
     "h": "9. Mabadiliko ya sera hii",
     "b": [
      [
       "p",
       "Tukibadilisha sera hii, tutasasisha tarehe iliyo juu ya ukurasa na, ikiwa mabadiliko ni makubwa, tutakujulisha kupitia programu."
      ]
     ]
    }
   ],
   "intro": [
    "Sera hii inaeleza taarifa gani programu hii inakusanya, kwa nini, nani anaziona, na haki zako. Kwa kujisajili na kutumia programu, unakubali masharti haya. Tunakusanya kidogo iwezekanavyo, na sehemu kubwa ya taarifa za wasifu ni hiari."
   ]
  },
  "en": {
   "title": "Privacy Policy",
   "updated": "Chuini SDA Church app (Zanzibar) · Last updated: 30 November 2026",
   "sections": [
    {
     "h": "1. Information we collect",
     "b": [
      [
       "row",
       "Account",
       "Full name, email, password (stored in hashed form; we cannot read it)."
      ],
      [
       "row",
       "Profile (optional)",
       "Phone number, gender, year of birth, place of residence, marital status, student/work status and occupation, membership type (Chuini member, Sabbath School member, or visitor), and a profile photo."
      ],
      [
       "row",
       "Prayer & testimonies",
       "The text you submit, an optional name, and whether the request is public or private."
      ],
      [
       "row",
       "Chats",
       "Messages you send and receive in the chat with department leaders, and when they were sent."
      ],
      [
       "row",
       "Giving records",
       "Categories and amounts (tithe, offering, building, etc.), the account used, transaction reference, date and status (pending, confirmed, rejected). The app does not move money; you pay through a bank or mobile money outside the app and then record it here."
      ],
      [
       "row",
       "Notifications",
       "A device notification token used to deliver notifications, and your in-app notification history."
      ],
      [
       "row",
       "Error reports",
       "If the app crashes, it may send a technical error message, the app version, phone platform and your account ID (if signed in). No personal content of yours is sent on purpose."
      ],
      [
       "row",
       "On your phone only",
       "Language, appearance, text size and the background picture you choose. These are not sent to our servers."
      ],
      [
       "p",
       "We do not collect your precise location (GPS) or your contacts, and we do not sell your information to anyone."
      ]
     ]
    },
    {
     "h": "2. Why we collect it",
     "b": [
      [
       "li",
       "To let you sign in and use the app."
      ],
      [
       "li",
       "To help church leaders care for and follow up members pastorally."
      ],
      [
       "li",
       "To receive and confirm giving records and keep the church’s financial records."
      ],
      [
       "li",
       "To send you church announcements and important notifications."
      ]
     ]
    },
    {
     "h": "3. Who can see what",
     "b": [
      [
       "li",
       "You: see all of your own information."
      ],
      [
       "li",
       "Church leaders (department leader, administrator, super administrator): can see member profiles and private prayer requests. Leaders assigned to a department and administrators can see the chat between you and that department; other users cannot."
      ],
      [
       "li",
       "Treasurer and administrators: can see giving records. Other members cannot see your giving."
      ],
      [
       "li",
       "All users: see announcements, schedules, church leaders and approved public prayer requests. Your name and profile photo may be shown to others where the app displays them."
      ]
     ]
    },
    {
     "h": "4. Third-party services we use",
     "b": [
      [
       "li",
       "Supabase — stores accounts, the database and files (photos and PDFs)."
      ],
      [
       "li",
       "Google Firebase Cloud Messaging — delivers notifications to your phone. It receives the device token and the notification text."
      ],
      [
       "li",
       "GitHub — distributes the app file. It does not receive your personal information."
      ],
      [
       "p",
       "These services may store data outside Tanzania. We use standard safeguards (encrypted connections and access rules that control who can see what in the database)."
      ]
     ]
    },
    {
     "h": "5. Retention and deletion",
     "b": [
      [
       "li",
       "Your information is kept while you have an account."
      ],
      [
       "li",
       "You can delete your account at any time: More → My Account → Delete my account. Your account and profile are deleted."
      ],
      [
       "li",
       "Giving records may be kept for a time so the church can meet its financial accountability duties, and may retain the name recorded at the time of giving."
      ],
      [
       "li",
       "For further deletion requests, contact us (section 8)."
      ]
     ]
    },
    {
     "h": "6. Your rights",
     "b": [
      [
       "p",
       "You can view and correct your information (My Account), request a copy, object to certain uses, and ask for deletion, in line with Tanzania’s Personal Data Protection Act, 2022 and other applicable laws."
      ]
     ]
    },
    {
     "h": "7. Children",
     "b": [
      [
       "p",
       "Children under 18 are encouraged to register with the knowledge and consent of a parent or guardian. Children under 13 should not register alone. A parent or guardian may ask for a child’s information to be deleted."
      ]
     ]
    },
    {
     "h": "8. Contact",
     "b": [
      [
       "p",
       "For questions or requests about your information:"
      ],
      [
       "contact"
      ]
     ]
    },
    {
     "h": "9. Changes to this policy",
     "b": [
      [
       "p",
       "If we change this policy, we will update the date at the top of this page and, for significant changes, notify you in the app."
      ]
     ]
    }
   ],
   "intro": [
    "This policy explains what information the app collects, why, who can see it, and your rights. By registering and using the app you accept these terms. We collect as little as possible, and most profile details are optional."
   ]
  }
 },
 "terms": {
  "sw": {
   "title": "Masharti ya Matumizi",
   "updated": "Programu ya Chuini SDA Church (Zanzibar) · Imesasishwa: 30 Novemba 2026",
   "sections": [
    {
     "h": "1. Kuhusu huduma",
     "b": [
      [
       "p",
       "Programu hii inatolewa na Kanisa la Chuini SDA, Zanzibar, kwa ajili ya mawasiliano ya kanisa: matangazo, ratiba, masomo, viongozi, maombi, na kurekodi taarifa za sadaka. Huduma ni bure na inatolewa kwa juhudi zetu bora; inaweza kubadilika, kusimama kwa muda, au kukosa upatikanaji bila taarifa."
      ]
     ]
    },
    {
     "h": "2. Akaunti",
     "b": [
      [
       "li",
       "Toa taarifa za kweli na uzitunze zikiwa sahihi."
      ],
      [
       "li",
       "Linda nenosiri lako na simu yako. Kila kinachofanywa kupitia akaunti yako ni jukumu lako."
      ],
      [
       "li",
       "Watoto walio chini ya miaka 18 wajisajili kwa ufahamu na idhini ya mzazi au mlezi; walio chini ya miaka 13 hawapaswi kujisajili peke yao."
      ]
     ]
    },
    {
     "h": "3. Matumizi yanayokubalika",
     "b": [
      [
       "p",
       "Hairuhusiwi kutumia programu kwa udanganyifu, unyanyasaji, matusi, ubaguzi, kuchapisha taarifa za uongo au za watu wengine bila ruhusa, kujaribu kuingia kwenye akaunti za wengine, au kuvuruga huduma. Viongozi wanaweza kuondoa maudhui yasiyofaa na kusimamisha akaunti zinazokiuka masharti haya."
      ],
      [
       "p",
       "Mazungumzo na viongozi wa idara ni kwa mambo ya kanisa na huduma ya kichungaji. Yanaweza kuonekana na viongozi walioteuliwa kwa idara hiyo na wasimamizi. Tumia lugha ya heshima; ujumbe usiofaa unaweza kufutwa na akaunti kusimamishwa."
      ]
     ]
    },
    {
     "h": "4. Maombi, ushuhuda na maudhui yako",
     "b": [
      [
       "p",
       "Ombi au ushuhuda unaotuma kama wazi unaweza kuonyeshwa kwa watumiaji wengine baada ya viongozi kuuidhinisha. Ya siri yanaonekana kwa viongozi tu. Unathibitisha kuwa una haki ya kutuma maudhui unayoweka."
      ]
     ]
    },
    {
     "h": "5. Sadaka",
     "b": [
      [
       "li",
       "Programu haihamishi pesa. Unalipa kupitia benki au huduma ya simu nje ya programu, kisha unarekodi taarifa hapa."
      ],
      [
       "li",
       "Kumbukumbu inakuwa imethibitishwa pale muhazini anapoithibitisha. Muhazini akikataa, wasiliana naye."
      ],
      [
       "li",
       "Hakikisha namba ya akaunti kabla ya kutuma pesa, na uthibitishe na kiongozi wa kanisa ikiwa una shaka. Kanisa halihusiki na pesa zilizotumwa kwa akaunti isiyo sahihi nje ya akaunti rasmi zilizoorodheshwa na kanisa."
      ]
     ]
    },
    {
     "h": "6. Dhima",
     "b": [
      [
       "p",
       "Programu inatolewa «kama ilivyo». Kwa kiwango kinachoruhusiwa na sheria, kanisa na waliohusika kuiunda hawawajibiki kwa hasara isiyo ya moja kwa moja inayotokana na matumizi au kushindwa kutumia programu, ikiwemo kukosa arifa au kuchelewa kwa data."
      ]
     ]
    },
    {
     "h": "7. Kusimamisha au kufuta akaunti",
     "b": [
      [
       "p",
       "Unaweza kufuta akaunti yako wakati wowote kutoka Zaidi → Akaunti Yangu. Kanisa linaweza kusimamisha akaunti inayokiuka masharti haya."
      ]
     ]
    },
    {
     "h": "8. Mabadiliko",
     "b": [
      [
       "p",
       "Tukibadilisha masharti haya, tutasasisha tarehe iliyo juu na, kwa mabadiliko makubwa, tutakujulisha kupitia programu. Kuendelea kutumia programu kunamaanisha unakubali masharti mapya."
      ]
     ]
    },
    {
     "h": "9. Mawasiliano",
     "b": [
      [
       "contact"
      ]
     ]
    }
   ],
   "intro": [
    "Kwa kujisajili au kutumia programu hii, unakubali masharti haya na Sera ya Faragha. Kama hukubali, tafadhali usiitumie."
   ]
  },
  "en": {
   "title": "Terms of Use",
   "updated": "Chuini SDA Church app (Zanzibar) · Last updated: 30 November 2026",
   "sections": [
    {
     "h": "1. About the service",
     "b": [
      [
       "p",
       "This app is provided by Chuini SDA Church, Zanzibar, for church communication: announcements, schedules, lessons, leaders, prayer, and recording giving details. The service is free and provided on a best-effort basis; it may change, pause or be unavailable without notice."
      ]
     ]
    },
    {
     "h": "2. Accounts",
     "b": [
      [
       "li",
       "Provide truthful information and keep it accurate."
      ],
      [
       "li",
       "Protect your password and your phone. Everything done through your account is your responsibility."
      ],
      [
       "li",
       "Children under 18 should register with the knowledge and consent of a parent or guardian; children under 13 should not register alone."
      ]
     ]
    },
    {
     "h": "3. Acceptable use",
     "b": [
      [
       "p",
       "You must not use the app for fraud, harassment, abuse, discrimination, posting false information or other people’s information without permission, trying to access other people’s accounts, or disrupting the service. Leaders may remove inappropriate content and suspend accounts that break these terms."
      ],
      [
       "p",
       "Chats with department leaders are for church matters and pastoral care. They can be seen by the leaders assigned to that department and by administrators. Please be respectful; inappropriate messages may be deleted and accounts suspended."
      ]
     ]
    },
    {
     "h": "4. Prayer, testimonies and your content",
     "b": [
      [
       "p",
       "A request or testimony you send as public may be shown to other users after leaders approve it. Private ones are visible to leaders only. You confirm you have the right to submit the content you post."
      ]
     ]
    },
    {
     "h": "5. Giving",
     "b": [
      [
       "li",
       "The app does not move money. You pay through a bank or mobile money outside the app, then record the details here."
      ],
      [
       "li",
       "A record becomes confirmed when the treasurer confirms it. If the treasurer rejects it, contact them."
      ],
      [
       "li",
       "Check the account number before sending money, and confirm with a church leader if in doubt. The church is not responsible for money sent to an account other than the official accounts listed by the church."
      ]
     ]
    },
    {
     "h": "6. Liability",
     "b": [
      [
       "p",
       "The app is provided “as is”. To the extent permitted by law, the church and those involved in building it are not liable for indirect loss arising from use of, or inability to use, the app, including missed notifications or delayed data."
      ]
     ]
    },
    {
     "h": "7. Suspension or deleting your account",
     "b": [
      [
       "p",
       "You can delete your account at any time from More → My Account. The church may suspend an account that breaks these terms."
      ]
     ]
    },
    {
     "h": "8. Changes",
     "b": [
      [
       "p",
       "If we change these terms we will update the date above and, for significant changes, notify you in the app. Continuing to use the app means you accept the new terms."
      ]
     ]
    },
    {
     "h": "9. Contact",
     "b": [
      [
       "contact"
      ]
     ]
    }
   ],
   "intro": [
    "By registering or using this app you accept these terms and the Privacy Policy. If you do not accept them, please do not use the app."
   ]
  }
 }
};
