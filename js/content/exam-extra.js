import {c1Extra} from './exam-c1.js';
export const examExtra={
  "en": {
    "B1": [
      [
        "Mondatátalakítás: I started working here in 2020 and I still work here. I have ___ here since 2020. (work, folyamatos perfect)",
        [
          "been working"
        ],
        "Present Perfect Continuous: have been + -ing."
      ],
      [
        "Javítsd csak a hibás igealakot: She had went home before I arrived. (went → ?)",
        [
          "gone"
        ],
        "Had + harmadik igealak."
      ],
      [
        "Szövegkiegészítés: I was cooking when the doorbell rang. I ___ already prepared the salad before my guests arrived. (have, Past Perfect)",
        [
          "had"
        ],
        "A korábbi múltbeli eseményhez Past Perfect."
      ],
      [
        "Szövegkiegészítés: I was cooking when the doorbell rang. The table had already been ___. (set)",
        [
          "set"
        ],
        "Past Perfect passzív: had been + participle."
      ]
    ],
    "B2": [
      [
        "Mondatátalakítás: They believe she left yesterday. She is believed ___ left yesterday. (korábbi esemény, két szó)",
        [
          "to have"
        ],
        "Perfect infinitive: to have + participle."
      ],
      [
        "Javítsd a hibás igealakot: You should have went earlier. (went → ?)",
        [
          "gone"
        ],
        "Modal perfect: should have + participle."
      ],
      [
        "Szövegkiegészítés: The proposal had been rejected. Never ___ we expected such a result before the meeting. (have, Past Perfect)",
        [
          "had"
        ],
        "Tagadó határozó után inverzió: had we expected."
      ],
      [
        "Szövegkiegészítés: The proposal had been rejected. Despite ___ disappointed, we prepared a revised version. (be)",
        [
          "being"
        ],
        "Despite + -ing."
      ]
    ]
  },
  "de": {
    "B1": [
      [
        "Mondatátalakítás: Die Firma repariert das Auto. Das Auto wird ___. (reparieren)",
        [
          "repariert"
        ],
        "Vorgangspassiv: werden + Partizip II."
      ],
      [
        "Javítsd a hibás névelőt: Ich helfe den Mann. (den → ?)",
        [
          "dem"
        ],
        "Helfen + Dativ."
      ],
      [
        "Szövegkiegészítés: Als ich ankam, ___ meine Kollegin schon gegangen. (sein, Präteritum)",
        [
          "war"
        ],
        "Plusquamperfekt, gehen + sein."
      ],
      [
        "Szövegkiegészítés: Als ich ankam, war meine Kollegin schon gegangen. Ich wartete auf den Kollegen, ___ mir helfen sollte. (vonatkozó névmás)",
        [
          "der"
        ],
        "Hímnemű vonatkozó névmás alanyesetben."
      ]
    ],
    "B2": [
      [
        "Mondatátalakítás: Er sagt: Ich habe keine Zeit. Er sagt, er ___ keine Zeit. (Konjunktiv I)",
        [
          "habe"
        ],
        "Konjunktiv I: er habe."
      ],
      [
        "Javítsd a hibás igealakot: Der Brief ist geschrieben geworden. (geworden → ?, Vorgangspassiv Perfekt)",
        [
          "worden"
        ],
        "A Vorgangspassiv Perfekt alakja worden."
      ],
      [
        "Szövegkiegészítés: Obwohl ich früher hätte gehen können, blieb ich im Büro. Ich hätte die Arbeit morgen fortsetzen ___. (können)",
        [
          "können"
        ],
        "Kettős infinitivus a Konjunktiv II múltban."
      ],
      [
        "Szövegkiegészítés: Obwohl ich früher hätte gehen können, blieb ich im Büro. Je länger ich blieb, desto müder ___ ich. (werden, Präteritum)",
        [
          "wurde"
        ],
        "Je … desto, főmondati V2."
      ]
    ]
  }
};

for(const lang of ['en','de'])examExtra[lang].C1=c1Extra[lang];
